require('dotenv').config();
const express = require('express');
const cors = require('cors');

const productsRouter = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────
app.use('/products', productsRouter);

// ── Health check ────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ success: true, message: 'Products API is running 🚀' });
});

// ── 404 handler ─────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start server ─────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`✅  Server running on http://localhost:${PORT}`);
});
