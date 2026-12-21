const express = require('express');
const { get, all, run } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

// Get current user's recent notifications + unread count
router.get('/', async (req, res) => {
  try {
    const notifications = await all(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 30`,
      [req.user.id]
    );
    const unreadRow = await get(
      `SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0`,
      [req.user.id]
    );

    res.json({
      notifications,
      unreadCount: unreadRow ? Number(unreadRow.c) : 0
    });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ error: 'Failed to fetch notifications.' });
  }
});

// Mark all notifications as read
router.patch('/read-all', async (req, res) => {
  try {
    await run(`UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0`, [req.user.id]);
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('Mark all notifications read error:', err);
    res.status(500).json({ error: 'Failed to mark notifications as read.' });
  }
});

// Mark a single notification as read
router.patch('/:id/read', async (req, res) => {
  try {
    const notif = await get(`SELECT id FROM notifications WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id]);
    if (!notif) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    await run(`UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id]);
    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    console.error('Mark notification read error:', err);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
});

// Delete a single notification
router.delete('/:id', async (req, res) => {
  try {
    await run(`DELETE FROM notifications WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id]);
    res.json({ message: 'Notification dismissed.' });
  } catch (err) {
    console.error('Delete notification error:', err);
    res.status(500).json({ error: 'Failed to delete notification.' });
  }
});

// Clear all notifications for the current user
router.delete('/', async (req, res) => {
  try {
    await run(`DELETE FROM notifications WHERE user_id = ?`, [req.user.id]);
    res.json({ message: 'All notifications cleared.' });
  } catch (err) {
    console.error('Clear notifications error:', err);
    res.status(500).json({ error: 'Failed to clear notifications.' });
  }
});

module.exports = router;
