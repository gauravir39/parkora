import express from 'express';
import crypto from 'crypto';
import { query, queryOne, execute } from '../database/db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Helper to access Socket.IO from req.app
const getIo = (req) => req.app.get('io');

/**
 * Helper to check overlapping bookings for a given parking space
 */
async function checkOverlap(spaceId, startTime, endTime, excludeBookingId = null) {
  let sql = `
    SELECT id, booking_ref, start_time, end_time, status 
    FROM bookings 
    WHERE parking_space_id = ? 
      AND status IN ('approved', 'confirmed')
      AND (
        (start_time <= ? AND end_time > ?) OR
        (start_time < ? AND end_time >= ?) OR
        (start_time >= ? AND end_time <= ?)
      )
  `;
  const params = [spaceId, startTime, startTime, endTime, endTime, startTime, endTime];
  if (excludeBookingId) {
    sql += ` AND id != ?`;
    params.push(excludeBookingId);
  }
  const conflicts = await query(sql, params);
  return conflicts.length > 0;
}

/**
 * Calculate total price based on duration type & value
 */
function calculatePrice(rates, durationType, durationValue) {
  const value = parseInt(durationValue, 10) || 1;
  switch (durationType) {
    case 'daily':
      return value * rates.daily_rate;
    case 'weekly':
      return value * rates.weekly_rate;
    case 'monthly':
      return value * rates.monthly_rate;
    case 'hourly':
    default:
      return value * rates.hourly_rate;
  }
}

/**
 * POST /api/bookings
 * Submit a booking request (Car Owner)
 */
router.post('/', authenticateToken, requireRole('car_owner', 'admin'), async (req, res) => {
  try {
    const {
      parking_space_id,
      car_reg_number,
      car_model,
      driving_license_ref,
      start_time,
      end_time,
      duration_type = 'hourly',
      duration_value = 1,
      additional_instructions
    } = req.body;

    if (!parking_space_id || !car_reg_number || !car_model || !driving_license_ref || !start_time || !end_time) {
      return res.status(400).json({ success: false, message: 'All booking fields are required.' });
    }

    // Verify space exists and is active
    const space = await queryOne(
      'SELECT id, owner_id, title, locality, is_active FROM parking_spaces WHERE id = ?',
      [parking_space_id]
    );

    if (!space || !space.is_active) {
      return res.status(404).json({ success: false, message: 'Parking space is currently inactive or unavailable.' });
    }

    // Prevent owner from booking own space
    if (space.owner_id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot book your own parking space.' });
    }

    // Check overlap with approved or confirmed bookings
    const hasOverlap = await checkOverlap(parking_space_id, start_time, end_time);
    if (hasOverlap) {
      return res.status(409).json({
        success: false,
        message: 'This parking spot is already reserved for the selected timeframe. Please pick another time or space.'
      });
    }

    // Fetch space rates
    const rates = await queryOne(
      'SELECT hourly_rate, daily_rate, weekly_rate, monthly_rate FROM parking_rates WHERE parking_space_id = ?',
      [parking_space_id]
    );

    if (!rates) {
      return res.status(400).json({ success: false, message: 'Parking rates not found for this space.' });
    }

    const totalAmount = calculatePrice(rates, duration_type, duration_value);
    const bookingRef = `PRK-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const result = await execute(
      `INSERT INTO bookings 
       (booking_ref, parking_space_id, car_owner_id, car_reg_number, car_model, driving_license_ref, start_time, end_time, duration_type, duration_value, total_amount, status, additional_instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        bookingRef,
        parking_space_id,
        req.user.id,
        car_reg_number.trim().toUpperCase(),
        car_model.trim(),
        driving_license_ref.trim().toUpperCase(),
        start_time,
        end_time,
        duration_type,
        duration_value,
        totalAmount,
        additional_instructions || ''
      ]
    );

    const bookingId = result.insertId;

    // Create Notification for the Space Owner
    const notifMsg = `${req.user.full_name} submitted a booking request for "${space.title}" (${duration_value} ${duration_type}).`;
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'booking_request', 'New Booking Request', ?, '/dashboard/owner')`,
      [space.owner_id, notifMsg]
    );

    // Emit real-time Socket.IO event to owner room
    const io = getIo(req);
    if (io) {
      io.to(`user_${space.owner_id}`).emit('notification', {
        type: 'booking_request',
        title: 'New Booking Request',
        message: notifMsg,
        bookingId,
        bookingRef
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Booking request submitted. Awaiting apartment owner approval.',
      bookingId,
      bookingRef,
      totalAmount
    });
  } catch (err) {
    console.error('Error creating booking:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit booking request.' });
  }
});

/**
 * GET /api/bookings/my
 * Get bookings made by the authenticated car owner
 */
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `
      SELECT 
        b.*, 
        s.title as space_title, 
        s.address as space_address, 
        s.locality as space_locality, 
        s.city as space_city,
        s.space_type,
        s.image_urls,
        u.full_name as owner_name,
        u.phone as owner_phone,
        t.transaction_ref,
        t.payment_method
      FROM bookings b
      JOIN parking_spaces s ON b.parking_space_id = s.id
      JOIN users u ON s.owner_id = u.id
      LEFT JOIN transactions t ON b.id = t.booking_id
      WHERE b.car_owner_id = ?
    `;
    const params = [req.user.id];

    if (status && status !== 'all') {
      sql += ` AND b.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY b.id DESC`;

    const bookings = await query(sql, params);
    return res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    console.error('Error fetching car owner bookings:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch bookings.' });
  }
});

/**
 * GET /api/bookings/owner
 * Get bookings for spaces owned by authenticated space owner
 */
router.get('/owner', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `
      SELECT 
        b.*, 
        s.title as space_title, 
        s.locality as space_locality,
        s.address as space_address,
        u.full_name as car_owner_name,
        u.email as car_owner_email,
        u.phone as car_owner_phone,
        t.transaction_ref,
        t.payment_status
      FROM bookings b
      JOIN parking_spaces s ON b.parking_space_id = s.id
      JOIN users u ON b.car_owner_id = u.id
      LEFT JOIN transactions t ON b.id = t.booking_id
      WHERE s.owner_id = ?
    `;
    const params = [req.user.id];

    if (status && status !== 'all') {
      sql += ` AND b.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY b.id DESC`;

    const requests = await query(sql, params);
    return res.json({ success: true, count: requests.length, data: requests });
  } catch (err) {
    console.error('Error fetching owner bookings:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch owner bookings.' });
  }
});

/**
 * GET /api/bookings/:id
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT 
        b.*, 
        s.title as space_title, 
        s.address as space_address, 
        s.locality as space_locality, 
        s.city as space_city,
        s.latitude,
        s.longitude,
        s.space_type,
        s.image_urls,
        s.facilities,
        owner.full_name as owner_name,
        owner.phone as owner_phone,
        owner.email as owner_email,
        driver.full_name as car_owner_name,
        driver.phone as car_owner_phone,
        t.transaction_ref,
        t.payment_status,
        t.payment_method,
        t.payment_details,
        t.created_at as payment_time
      FROM bookings b
      JOIN parking_spaces s ON b.parking_space_id = s.id
      JOIN users owner ON s.owner_id = owner.id
      JOIN users driver ON b.car_owner_id = driver.id
      LEFT JOIN transactions t ON b.id = t.booking_id
      WHERE b.id = ?
    `;
    const booking = await queryOne(sql, [id]);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Authorization check
    if (booking.car_owner_id !== req.user.id && booking.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this booking.' });
    }

    return res.json({ success: true, data: booking });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve booking.' });
  }
});

/**
 * PATCH /api/bookings/:id/approve
 * Space Owner approves booking request
 */
router.patch('/:id/approve', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await queryOne(
      `SELECT b.*, s.owner_id, s.title as space_title 
       FROM bookings b 
       JOIN parking_spaces s ON b.parking_space_id = s.id 
       WHERE b.id = ?`,
      [id]
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Cannot approve a booking that is currently '${booking.status}'.` });
    }

    // Re-validate overlap before approving
    const hasOverlap = await checkOverlap(booking.parking_space_id, booking.start_time, booking.end_time, booking.id);
    if (hasOverlap) {
      return res.status(409).json({
        success: false,
        message: 'A conflicting booking has already been confirmed for this time slot.'
      });
    }

    await execute("UPDATE bookings SET status = 'approved', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [id]);

    // Send notification to car owner
    const msg = `Your booking for "${booking.space_title}" has been approved! Proceed to Demo Payment to reserve your spot.`;
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'booking_approved', 'Booking Approved!', ?, ?)`,
      [booking.car_owner_id, msg, `/checkout/${id}`]
    );

    const io = getIo(req);
    if (io) {
      io.to(`user_${booking.car_owner_id}`).emit('notification', {
        type: 'booking_approved',
        title: 'Booking Approved!',
        message: msg,
        bookingId: id,
        link: `/checkout/${id}`
      });
    }

    return res.json({ success: true, message: 'Booking approved successfully.' });
  } catch (err) {
    console.error('Approve error:', err);
    return res.status(500).json({ success: false, message: 'Failed to approve booking.' });
  }
});

/**
 * PATCH /api/bookings/:id/reject
 * Space Owner rejects booking request
 */
router.patch('/:id/reject', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { reason = 'Space unavailable for the requested schedule' } = req.body;

    const booking = await queryOne(
      `SELECT b.*, s.owner_id, s.title as space_title 
       FROM bookings b 
       JOIN parking_spaces s ON b.parking_space_id = s.id 
       WHERE b.id = ?`,
      [id]
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    await execute(
      "UPDATE bookings SET status = 'rejected', rejection_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [reason, id]
    );

    // Notify car owner
    const msg = `Your booking for "${booking.space_title}" was declined: ${reason}`;
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'booking_rejected', 'Booking Declined', ?, '/dashboard/car-owner')`,
      [booking.car_owner_id, msg]
    );

    const io = getIo(req);
    if (io) {
      io.to(`user_${booking.car_owner_id}`).emit('notification', {
        type: 'booking_rejected',
        title: 'Booking Declined',
        message: msg,
        bookingId: id
      });
    }

    return res.json({ success: true, message: 'Booking rejected.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to reject booking.' });
  }
});

export default router;
