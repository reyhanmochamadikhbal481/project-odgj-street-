const express = require('express');
const pool = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const eventBus = require('../events/eventBus');
const { cacheGet, cacheSet, cacheDel } = require('../config/cache');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Konfigurasi multer untuk upload gambar menu
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'public', 'images', 'menu');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Gunakan nama asli file (bisa diganti sesuai menu_id nanti)
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext)
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-]/g, '');
    cb(null, `${name}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Hanya file gambar (jpg, png, webp, gif) yang diizinkan.'));
  }
});

// GET /api/menu/categories — daftar kategori (admin)
router.get('/categories', authenticate, requireRole('owner', 'manager'), async (_req, res) => {
  try {
    const result = await pool.query(`SELECT id, slug, name, sort_order FROM categories ORDER BY sort_order`);
    res.json(result.rows);
  } catch (err) {
    console.error('[menu/categories] error:', err.message);
    res.status(500).json({ error: 'Gagal memuat kategori.' });
  }
});

// GET /api/menu — semua menu + kategori (dipakai frontend, cache 30 dtk via Redis/memory)
router.get('/', async (_req, res) => {
  try {
    const cached = await cacheGet('menu:all');
    if (cached) return res.json(cached);
    const result = await pool.query(`
      SELECT m.id, m.name, m.description, m.price, m.emoji, m.photo_url,
             m.is_available, m.is_bestseller, m.order_count,
             m.category_id, m.sort_order,
             c.slug AS category, c.name AS category_name
      FROM menu_items m
      JOIN categories c ON c.id = m.category_id
      WHERE m.is_available = TRUE OR TRUE
      ORDER BY c.sort_order, m.sort_order, m.id
    `);
    await cacheSet('menu:all', result.rows, 30);
    res.json(result.rows);
  } catch (err) {
    console.error('[menu] error:', err.message);
    res.status(500).json({ error: 'Gagal memuat menu.' });
  }
});

// GET /api/menu/:id — satu item menu
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, c.name AS category_name
       FROM menu_items m
       JOIN categories c ON c.id = m.category_id
       WHERE m.id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Menu tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Gagal memuat menu.' });
  }
});

// POST /api/menu — tambah menu baru (admin)
router.post('/', authenticate, requireRole('owner', 'manager'), async (req, res) => {
  try {
    const { name, description, category_id, price, emoji, photo_url, sort_order, is_available, is_bestseller } = req.body;
    if (!name || !description || !category_id || !price) {
      return res.status(400).json({ error: 'Nama, deskripsi, kategori, dan harga wajib diisi.' });
    }
    const result = await pool.query(
      `INSERT INTO menu_items (name, description, category_id, price, emoji, photo_url, sort_order, is_available, is_bestseller)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, description, category_id, price, emoji || '☕', photo_url || null, sort_order || 0, is_available !== false, is_bestseller === true]
    );
    eventBus.publish('CatalogUpdated', result.rows[0].id, { action: 'created', item: result.rows[0] });
    await cacheDel('menu*');
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('[menu/create] error:', err.message);
    res.status(500).json({ error: 'Gagal menambah menu.' });
  }
});

// PATCH /api/menu/:id — update menu (admin)
router.patch('/:id', authenticate, requireRole('owner', 'manager'), async (req, res) => {
  try {
    const { name, description, category_id, price, emoji, photo_url, sort_order, is_available, is_bestseller } = req.body;
    const fields = []; const vals = []; let idx = 1;
    if (name !== undefined) { fields.push(`name = $${idx++}`); vals.push(name); }
    if (description !== undefined) { fields.push(`description = $${idx++}`); vals.push(description); }
    if (category_id !== undefined) { fields.push(`category_id = $${idx++}`); vals.push(category_id); }
    if (price !== undefined) { fields.push(`price = $${idx++}`); vals.push(price); }
    if (emoji !== undefined) { fields.push(`emoji = $${idx++}`); vals.push(emoji); }
    if (photo_url !== undefined) { fields.push(`photo_url = $${idx++}`); vals.push(photo_url); }
    if (sort_order !== undefined) { fields.push(`sort_order = $${idx++}`); vals.push(sort_order); }
    if (is_available !== undefined) { fields.push(`is_available = $${idx++}`); vals.push(is_available); }
    if (is_bestseller !== undefined) { fields.push(`is_bestseller = $${idx++}`); vals.push(is_bestseller); }
    if (fields.length === 0) return res.status(400).json({ error: 'Tidak ada data yang diupdate.' });
    vals.push(req.params.id);
    const result = await pool.query(
      `UPDATE menu_items SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      vals
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Menu tidak ditemukan.' });
    eventBus.publish('CatalogUpdated', result.rows[0].id, { action: 'updated', item: result.rows[0] });
    await cacheDel('menu*');
    res.json(result.rows[0]);
  } catch (err) {
    console.error('[menu/update] error:', err.message);
    res.status(500).json({ error: 'Gagal update menu.' });
  }
});

// DELETE /api/menu/:id — hapus menu (admin)
router.delete('/:id', authenticate, requireRole('owner', 'manager'), async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM menu_items WHERE id = $1`, [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Menu tidak ditemukan.' });
    eventBus.publish('CatalogUpdated', req.params.id, { action: 'deleted', id: Number(req.params.id) });
    await cacheDel('menu*');
    res.json({ message: 'Menu dihapus' });
  } catch (err) {
    console.error('[menu/delete] error:', err.message);
    res.status(500).json({ error: 'Gagal hapus menu.' });
  }
});

// POST /api/menu/upload — upload gambar menu (admin)
router.post('/upload', authenticate, requireRole('owner', 'manager'), upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada file yang diupload.' });
    }
    
    const photoUrl = `/images/menu/${req.file.filename}`;
    
    // Jika ada menu_id, langsung update photo_url di database
    if (req.body.menu_id) {
      const result = await pool.query(
        `UPDATE menu_items SET photo_url = $1 WHERE id = $2 RETURNING *`,
        [photoUrl, req.body.menu_id]
      );
      
      if (result.rowCount > 0) {
        eventBus.publish('CatalogUpdated', result.rows[0].id, { action: 'photo_updated', item: result.rows[0] });
        await cacheDel('menu*');
      }
    }
    
    res.json({ 
      message: 'Upload berhasil',
      photo_url: photoUrl,
      filename: req.file.filename
    });
  } catch (err) {
    console.error('[menu/upload] error:', err.message);
    // Hapus file jika upload gagal
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    res.status(500).json({ error: 'Gagal upload gambar.' });
  }
});

// DELETE /api/menu/photo/:filename — hapus gambar menu (admin)
router.delete('/photo/:filename', authenticate, requireRole('owner', 'manager'), async (req, res) => {
  try {
    const filepath = path.join(__dirname, '..', 'public', 'images', 'menu', req.params.filename);
    
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      res.json({ message: 'Gambar dihapus' });
    } else {
      res.status(404).json({ error: 'File tidak ditemukan.' });
    }
  } catch (err) {
    console.error('[menu/delete-photo] error:', err.message);
    res.status(500).json({ error: 'Gagal hapus gambar.' });
  }
});

module.exports = router;