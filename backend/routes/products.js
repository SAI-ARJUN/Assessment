const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// -------------------------------------------------------
// GET /products
// Fetch all active (non-deleted) products
// -------------------------------------------------------
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM products WHERE deleted_at IS NULL ORDER BY created_at DESC'
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

// -------------------------------------------------------
// GET /products/deleted
// Fetch all soft-deleted products (for admin purposes)
// -------------------------------------------------------
router.get('/deleted', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM products WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC'
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

// -------------------------------------------------------
// GET /products/:id
// Fetch a single product by ID (active only)
// -------------------------------------------------------
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM products WHERE id = ? AND deleted_at IS NULL',
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, data: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

// -------------------------------------------------------
// POST /products
// Add a new product
// Body: { name, description, price, stock }
// -------------------------------------------------------
router.post('/', async (req, res) => {
    const { name, description, price, stock } = req.body;

    // Basic validation
    if (!name || price === undefined) {
        return res.status(400).json({ success: false, message: 'name and price are required' });
    }
    if (isNaN(price) || Number(price) < 0) {
        return res.status(400).json({ success: false, message: 'price must be a non-negative number' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)',
            [name, description || null, Number(price), Number(stock) || 0]
        );
        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: { id: result.insertId, name, description, price: Number(price), stock: Number(stock) || 0 },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

// -------------------------------------------------------
// PUT /products/:id
// Update an existing active product
// Body: { name, description, price, stock } (all optional)
// -------------------------------------------------------
router.put('/:id', async (req, res) => {
    const { name, description, price, stock } = req.body;

    // Build dynamic SET clause for only provided fields
    const fields = [];
    const values = [];

    if (name !== undefined) { fields.push('name = ?'); values.push(name); }
    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (price !== undefined) { fields.push('price = ?'); values.push(Number(price)); }
    if (stock !== undefined) { fields.push('stock = ?'); values.push(Number(stock)); }

    if (fields.length === 0) {
        return res.status(400).json({ success: false, message: 'No fields provided to update' });
    }

    values.push(req.params.id);

    try {
        const [result] = await pool.query(
            `UPDATE products SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
            values
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found or already deleted' });
        }
        res.json({ success: true, message: 'Product updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

// -------------------------------------------------------
// DELETE /products/:id
// Soft delete: set deleted_at = NOW()
// -------------------------------------------------------
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query(
            'UPDATE products SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL',
            [req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found or already deleted' });
        }
        res.json({ success: true, message: 'Product soft-deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

// -------------------------------------------------------
// PUT /products/:id/restore
// Restore a soft-deleted product (set deleted_at = NULL)
// The MySQL trigger will block restores older than 30 days.
// -------------------------------------------------------
router.put('/:id/restore', async (req, res) => {
    try {
        // First check the product exists and is deleted
        const [rows] = await pool.query(
            'SELECT * FROM products WHERE id = ? AND deleted_at IS NOT NULL',
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Deleted product not found' });
        }

        // This UPDATE will fire the trigger — if deleted_at > 30 days, MySQL raises an error
        await pool.query(
            'UPDATE products SET deleted_at = NULL WHERE id = ?',
            [req.params.id]
        );

        res.json({ success: true, message: 'Product restored successfully' });
    } catch (err) {
        console.error(err);
        // MySQL trigger fires SQLSTATE 45000 — surface the message cleanly
        if (err.sqlState === '45000') {
            return res.status(400).json({ success: false, message: err.message });
        }
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

module.exports = router;
