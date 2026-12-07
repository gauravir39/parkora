import express from 'express';
import { query, execute } from '../database/db.js';

const router = express.Router();

/**
 * POST /api/enquiries
 * Submit contact form enquiry
 */
router.post('/', async (req, res) => {
  try {
    const { category = 'general', name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, subject, and message are required.' });
    }

    const result = await execute(
      `INSERT INTO enquiries (category, name, email, phone, subject, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [category, name.trim(), email.toLowerCase().trim(), phone || '', subject.trim(), message.trim()]
    );

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out to Parkora. Our team will get back to you shortly.',
      enquiryId: result.insertId
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to submit enquiry.' });
  }
});

/**
 * GET /api/enquiries
 */
router.get('/', async (req, res) => {
  try {
    const enquiries = await query('SELECT * FROM enquiries ORDER BY id DESC LIMIT 50');
    return res.json({ success: true, data: enquiries });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch enquiries.' });
  }
});

export default router;
