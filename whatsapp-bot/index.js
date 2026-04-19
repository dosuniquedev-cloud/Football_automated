const express = require('express');
const cors = require('cors');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize whatsapp-web.js client with LocalAuth for session persistence
// This allows you to scan once and stay logged in.
const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: './.wwebjs_auth'
    }),
    puppeteer: {
        headless: true, // Run in background
        args: [
            '--no-sandbox', 
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ]
    }
});

let isReady = false;
let qrCodeValue = null;

client.on('qr', (qr) => {
    qrCodeValue = qr;
    console.log('\n[WHATSAPP BOT] NEW QR CODE DETECTED:');
    qrcode.generate(qr, { small: true });
    console.log('SCAN ABOVE WITH WHATSAPP TO AUTHENTICATE FOR FREE BROADCASTS.\n');
});

client.on('ready', () => {
    console.log('\n[WHATSAPP BOT] STATUS: OPERATIONAL / PREMIUM DECK CONNECTED');
    isReady = true;
    qrCodeValue = null;
});

client.on('authenticated', () => {
    console.log('[WHATSAPP BOT] AUTHENTICATION GRANTED');
});

client.on('auth_failure', (msg) => {
    console.error('[WHATSAPP BOT] AUTHENTICATION FAILURE:', msg);
});

client.on('disconnected', (reason) => {
    console.log('[WHATSAPP BOT] DISCONNECTED. REASON:', reason);
    isReady = false;
    // Attempt automatic re-initialization
    client.initialize();
});

client.initialize();

// Health Check / QR Endpoint
app.get('/status', (req, res) => {
    res.json({
        ready: isReady,
        authenticated: !qrCodeValue && isReady,
        requiresScan: !!qrCodeValue,
        description: isReady ? "Operational" : (qrCodeValue ? "Scanning Required" : "Booting...")
    });
});

app.post('/send', async (req, res) => {
    const { message, number } = req.body;
    
    if (!isReady) {
        return res.status(503).json({ 
            success: false, 
            error: "WHATSAPP_SIGNAL_OFFLINE", 
            hint: "Please ensure the QR code has been scanned."
        });
    }

    try {
        // Log outgoing telemetry
        console.log(`[WHATSAPP BOT] OUTGOING_SIGNAL: "${message.substring(0, 30)}..."`);
        
        if (number) {
            const formattedNumber = number.includes('@c.us') ? number : `${number.replace(/[^0-9]/g, '')}@c.us`;
            await client.sendMessage(formattedNumber, message);
            console.log(`[WHATSAPP BOT] DISPATCH_SUCCESS -> ${formattedNumber}`);
        } else {
            console.log("\n[WHATSAPP BOT] BROADCAST_MOCK (No target number provided):\n", message, "\n");
        }
        
        res.json({ success: true, message: "SIGNAL_DISPATCHED" });
    } catch (error) {
        console.error("[WHATSAPP BOT] DISPATCH_ERROR: ", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`\n+---------------------------------------+`);
    console.log(`| WHATSAPP BROADCAST SIGNAL INITIALIZED |`);
    console.log(`| PORT: ${PORT}                            |`);
    console.log(`+---------------------------------------+\n`);
});
