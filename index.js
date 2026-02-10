const express = require('express');
const axios = require('axios');
const helmet = require('helmet');
const app = express();

// Security Guardrails: Protects headers and limits payload size
app.use(helmet());
app.use(express.json({ limit: '10kb' })); 

const OFFICIAL_EMAIL = "tanuj1147.be23@chitkara.edu.in";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY; // Set this in Render Env Vars

// Math logic with boundary condition checks
const isPrime = (num) => {
    if (!Number.isInteger(num) || num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) if (num % i === 0) return false;
    return true;
};
const getGCD = (a, b) => b === 0 ? Math.abs(a) : getGCD(b, a % b);
const getLCM = (a, b) => (a === 0 || b === 0) ? 0 : Math.abs(a * b) / getGCD(a, b);

// GET /health
app.get('/health', (req, res) => {
    res.status(200).json({ is_success: true, official_email: OFFICIAL_EMAIL });
});

// POST /bfhl - Functional Keys Logic
app.post('/bfhl', async (req, res) => {
    try {
        const keys = Object.keys(req.body);
        
        // Strict structure: Exactly one functional key required
        if (keys.length !== 1) throw new Error("Validation Failed");

        const key = keys[0];
        const val = req.body[key];
        let responseData;

        switch (key) {
            case 'fibonacci':
                if (!Number.isInteger(val) || val < 0 || val > 75) throw new Error();
                let fib = [0, 1];
                for (let i = 2; i <= val; i++) fib.push(fib[i - 1] + fib[i - 2]);
                responseData = val === 0 ? [0] : fib.slice(0, val + 1);
                break;

            case 'prime':
                if (!Array.isArray(val)) throw new Error();
                responseData = val.filter(n => typeof n === 'number' && isPrime(n));
                break;

            case 'lcm':
            case 'hcf':
                if (!Array.isArray(val) || val.length === 0 || val.some(n => !Number.isInteger(n))) throw new Error();
                responseData = val.reduce((acc, curr) => key === 'lcm' ? getLCM(acc, curr) : getGCD(acc, curr));
                break;

            case 'AI':
                if (typeof val !== 'string' || val.trim().length === 0) throw new Error();
                const aiRes = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
                    contents: [{ parts: [{ text: `Answer in exactly one single word: ${val}` }] }]
                });
                // Sanitizes AI response to a single word
                responseData = aiRes.data.candidates[0].content.parts[0].text.trim().split(/\s+/)[0].replace(/[^\w]/g, '');
                break;

            default:
                return res.status(400).json({ is_success: false, official_email: OFFICIAL_EMAIL });
        }

        res.status(200).json({
            is_success: true,
            official_email: OFFICIAL_EMAIL,
            data: responseData
        });

    } catch (err) {
        // Graceful error handling: Returns 400 status for any validation failure
        res.status(400).json({ is_success: false, official_email: OFFICIAL_EMAIL });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server active on port ${PORT}`));