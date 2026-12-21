const express = require('express');
const { get } = require('../db');

const router = express.Router();

router.get('/:key', async (req, res) => {
  try {
    const key = String(req.params.key || '').trim();
    if (!key) {
      return res.status(400).json({ error: 'Invalid file key.' });
    }

    const file = await get(
      `SELECT file_name, mime_type, content_base64 FROM stored_files WHERE storage_key = ?`,
      [key]
    );

    if (!file) {
      return res.status(404).json({ error: 'File not found.' });
    }

    const buffer = Buffer.from(file.content_base64, 'base64');
    const safeName = String(file.file_name || 'attachment').replace(/["\r\n]/g, '');

    res.setHeader('Content-Type', file.mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buffer);
  } catch (err) {
    console.error('Serve stored file error:', err);
    res.status(500).json({ error: 'Failed to retrieve file.' });
  }
});

module.exports = router;
