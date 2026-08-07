require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const iipRoutes = require('./routes/iip');
const plansRoutes = require('./routes/plans');
const pdfRoutes = require('./routes/pdf');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// Rate limiting — ป้องกัน API Key หมด
const limiter = rateLimit({
  windowMs: 60 * 1000,    // 1 นาที
  max: 30,                 // 30 requests/นาที (ตาม Groq free tier)
  message: { error: 'Too many requests, please try again after 1 minute' }
});
app.use('/api/iip/generate', limiter);

// ── Routes ──────────────────────────────────────────────────
app.use('/api/iip', iipRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/pdf', pdfRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

// ── Error Handler ────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`✅ IIP Backend running on port ${PORT}`);
});

module.exports = app;
