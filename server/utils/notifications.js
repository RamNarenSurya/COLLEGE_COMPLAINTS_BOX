const { get, all, run } = require('../db');

const VALID_TYPES = new Set(['info', 'success', 'warning', 'critical']);

/**
 * Create an in-app notification for a single user (respects user's notif_status setting).
 */
async function createNotification({ userId, complaintId = null, title, message, type = 'info', link = null }) {
  if (!userId || !title || !message) return null;

  try {
    const user = await get(`SELECT id, COALESCE(notif_status, 1) as notif_status FROM users WHERE id = ?`, [userId]);
    if (!user || Number(user.notif_status) === 0) {
      return null;
    }

    const safeType = VALID_TYPES.has(type) ? type : 'info';
    const result = await run(
      `INSERT INTO notifications (user_id, complaint_id, title, message, type, link, is_read)
       VALUES (?, ?, ?, ?, ?, ?, 0)`,
      [userId, complaintId, String(title).trim(), String(message).trim(), safeType, link]
    );

    return result.lastID || null;
  } catch (err) {
    console.error('Notification creation warning:', err.message);
    return null;
  }
}

/**
 * Notify all administrator accounts (respects each admin's notif_status setting).
 */
async function notifyAdmins({ complaintId = null, title, message, type = 'info', link = null }) {
  if (!title || !message) return;

  try {
    const admins = await all(
      `SELECT id FROM users WHERE role = 'admin' AND COALESCE(notif_status, 1) = 1`
    );
    const safeType = VALID_TYPES.has(type) ? type : 'info';

    for (const admin of admins) {
      await run(
        `INSERT INTO notifications (user_id, complaint_id, title, message, type, link, is_read)
         VALUES (?, ?, ?, ?, ?, ?, 0)`,
        [admin.id, complaintId, String(title).trim(), String(message).trim(), safeType, link]
      );
    }
  } catch (err) {
    console.error('Admin notification warning:', err.message);
  }
}

module.exports = {
  createNotification,
  notifyAdmins
};
