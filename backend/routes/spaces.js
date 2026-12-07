import express from 'express';
import { query, queryOne, execute } from '../database/db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/spaces
 * List all active parking spaces with rates and search filters
 */
router.get('/', async (req, res) => {
  try {
    const { city, locality, space_type, min_price, max_price, duration_type = 'hourly', search } = req.query;

    let sql = `
      SELECT 
        s.*, 
        r.hourly_rate, 
        r.daily_rate, 
        r.weekly_rate, 
        r.monthly_rate,
        r.currency,
        u.full_name as owner_name,
        u.phone as owner_phone
      FROM parking_spaces s
      LEFT JOIN parking_rates r ON s.id = r.parking_space_id
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE s.is_active = 1
    `;
    const params = [];

    if (city) {
      sql += ` AND LOWER(s.city) LIKE ?`;
      params.push(`%${city.toLowerCase().trim()}%`);
    }

    if (locality) {
      sql += ` AND LOWER(s.locality) LIKE ?`;
      params.push(`%${locality.toLowerCase().trim()}%`);
    }

    if (space_type && space_type !== 'all') {
      sql += ` AND s.space_type = ?`;
      params.push(space_type);
    }

    if (search) {
      sql += ` AND (LOWER(s.title) LIKE ? OR LOWER(s.locality) LIKE ? OR LOWER(s.city) LIKE ? OR LOWER(s.address) LIKE ?)`;
      const term = `%${search.toLowerCase().trim()}%`;
      params.push(term, term, term, term);
    }

    if (min_price) {
      const rateCol = duration_type === 'daily' ? 'r.daily_rate' : duration_type === 'monthly' ? 'r.monthly_rate' : 'r.hourly_rate';
      sql += ` AND ${rateCol} >= ?`;
      params.push(parseFloat(min_price));
    }

    if (max_price) {
      const rateCol = duration_type === 'daily' ? 'r.daily_rate' : duration_type === 'monthly' ? 'r.monthly_rate' : 'r.hourly_rate';
      sql += ` AND ${rateCol} <= ?`;
      params.push(parseFloat(max_price));
    }

    sql += ` ORDER BY s.id DESC`;

    const spaces = await query(sql, params);
    return res.json({ success: true, count: spaces.length, data: spaces });
  } catch (err) {
    console.error('Error fetching spaces:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch parking spaces.' });
  }
});

/**
 * GET /api/spaces/my
 * Get spaces owned by the authenticated space owner
 */
router.get('/my', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const sql = `
      SELECT 
        s.*, 
        r.hourly_rate, 
        r.daily_rate, 
        r.weekly_rate, 
        r.monthly_rate,
        r.currency,
        (SELECT COUNT(*) FROM bookings b WHERE b.parking_space_id = s.id AND b.status = 'pending') as pending_count,
        (SELECT COUNT(*) FROM bookings b WHERE b.parking_space_id = s.id AND b.status IN ('approved', 'confirmed')) as active_count
      FROM parking_spaces s
      LEFT JOIN parking_rates r ON s.id = r.parking_space_id
      WHERE s.owner_id = ?
      ORDER BY s.id DESC
    `;
    const spaces = await query(sql, [req.user.id]);
    return res.json({ success: true, count: spaces.length, data: spaces });
  } catch (err) {
    console.error('Error fetching my spaces:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch owner spaces.' });
  }
});

/**
 * GET /api/spaces/:id
 * Get single space details with rates and availability
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT 
        s.*, 
        r.hourly_rate, 
        r.daily_rate, 
        r.weekly_rate, 
        r.monthly_rate,
        r.currency,
        u.full_name as owner_name,
        u.email as owner_email,
        u.phone as owner_phone
      FROM parking_spaces s
      LEFT JOIN parking_rates r ON s.id = r.parking_space_id
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE s.id = ?
    `;
    const space = await queryOne(sql, [id]);
    if (!space) {
      return res.status(404).json({ success: false, message: 'Parking space not found.' });
    }

    const availability = await query(
      'SELECT * FROM parking_availability WHERE parking_space_id = ?',
      [id]
    );

    return res.json({ success: true, data: { ...space, availability } });
  } catch (err) {
    console.error('Error fetching space details:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch space details.' });
  }
});

/**
 * POST /api/spaces
 * Add new parking space (Apartment Owner)
 */
router.post('/', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const {
      title,
      description,
      address,
      locality,
      city,
      postal_code = '560001',
      latitude,
      longitude,
      space_type = 'covered',
      car_size_suitability = 'all',
      facilities = [],
      image_urls = [],
      hourly_rate = 50,
      daily_rate = 350,
      weekly_rate = 2000,
      monthly_rate = 7000,
      permission_declared = true
    } = req.body;

    if (!title || !address || !locality || !city) {
      return res.status(400).json({ success: false, message: 'Title, address, locality, and city are required.' });
    }

    if (!permission_declared) {
      return res.status(400).json({
        success: false,
        message: 'Owner permission declaration is required to list this parking spot.'
      });
    }

    const defaultImages = [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80'
    ];
    const finalImages = Array.isArray(image_urls) && image_urls.length > 0 ? image_urls : defaultImages;

    const latVal = parseFloat(latitude) || 12.9716;
    const lngVal = parseFloat(longitude) || 77.5946;

    const result = await execute(
      `INSERT INTO parking_spaces 
       (owner_id, title, description, address, locality, city, postal_code, latitude, longitude, space_type, car_size_suitability, facilities, is_active, verified, permission_declared, image_urls)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 1, ?)`,
      [
        req.user.id,
        title.trim(),
        description || '',
        address.trim(),
        locality.trim(),
        city.trim(),
        postal_code,
        latVal,
        lngVal,
        space_type,
        car_size_suitability,
        JSON.stringify(facilities),
        JSON.stringify(finalImages)
      ]
    );

    const spaceId = result.insertId;

    // Insert rates
    await execute(
      `INSERT INTO parking_rates (parking_space_id, hourly_rate, daily_rate, weekly_rate, monthly_rate, currency)
       VALUES (?, ?, ?, ?, ?, 'INR')`,
      [spaceId, parseFloat(hourly_rate), parseFloat(daily_rate), parseFloat(weekly_rate), parseFloat(monthly_rate)]
    );

    // Insert default permanent availability
    await execute(
      `INSERT INTO parking_availability (parking_space_id, day_of_week, start_time, end_time, is_blocked)
       VALUES (?, NULL, '00:00:00', '23:59:59', 0)`,
      [spaceId]
    );

    return res.status(201).json({
      success: true,
      message: 'Parking space listed successfully.',
      spaceId
    });
  } catch (err) {
    console.error('Error creating space:', err);
    return res.status(500).json({ success: false, message: 'Failed to create parking space.' });
  }
});

/**
 * PATCH /api/spaces/:id/toggle
 * Toggle active availability status
 */
router.patch('/:id/toggle', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const space = await queryOne('SELECT owner_id, is_active FROM parking_spaces WHERE id = ?', [id]);
    if (!space) {
      return res.status(404).json({ success: false, message: 'Parking space not found.' });
    }
    if (space.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const nextState = space.is_active ? 0 : 1;
    await execute('UPDATE parking_spaces SET is_active = ? WHERE id = ?', [nextState, id]);

    return res.json({ success: true, message: `Parking space marked as ${nextState ? 'available' : 'unavailable'}.`, is_active: nextState });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update space status.' });
  }
});

/**
 * DELETE /api/spaces/:id
 */
router.delete('/:id', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const space = await queryOne('SELECT owner_id FROM parking_spaces WHERE id = ?', [id]);
    if (!space) {
      return res.status(404).json({ success: false, message: 'Space not found.' });
    }
    if (space.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    await execute('DELETE FROM parking_spaces WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Parking space deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete space.' });
  }
});

export default router;
