import express from 'express';
import crypto from 'crypto';
import { query, queryOne, execute } from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const getIo = (req) => req.app.get('io');

/**
 * POST /api/payments/checkout
 * Simulate payment for an approved booking
 */
router.post('/checkout', authenticateToken, async (req, res) => {
  try {
    const {
      booking_id,
      payment_method, // 'demo_upi' | 'demo_card' | 'demo_netbanking'
      simulate_failure = false,
      payment_details = {}
    } = req.body;

    if (!booking_id || !payment_method) {
      return res.status(400).json({ success: false, message: 'Booking ID and payment method are required.' });
    }

    const booking = await queryOne(
      `SELECT b.*, s.title as space_title, s.owner_id 
       FROM bookings b 
       JOIN parking_spaces s ON b.parking_space_id = s.id 
       WHERE b.id = ?`,
      [booking_id]
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.car_owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to pay for this booking.' });
    }

    if (booking.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: `Payment can only be completed for 'approved' bookings. Current status is '${booking.status}'.`
      });
    }

    // Check simulated failure test scenario
    if (simulate_failure) {
      const failTxnRef = `TXN-PRK-FAIL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await execute(
        `INSERT INTO transactions (transaction_ref, booking_id, user_id, amount, payment_method, payment_status, payment_details)
         VALUES (?, ?, ?, ?, ?, 'failed', ?)`,
        [failTxnRef, booking_id, req.user.id, booking.total_amount, payment_method, JSON.stringify(payment_details)]
      );

      return res.status(400).json({
        success: false,
        simulated_failure: true,
        message: 'Simulated payment transaction declined or cancelled by bank.',
        transaction_ref: failTxnRef
      });
    }

    // Success path
    const txnRef = `TXN-PRK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const cleanDetails = {
      ...payment_details,
      gateway: 'Parkora Simulated Gateway (Sandbox)',
      timestamp: new Date().toISOString()
    };

    // Record transaction
    await execute(
      `INSERT INTO transactions (transaction_ref, booking_id, user_id, amount, payment_method, payment_status, payment_details)
       VALUES (?, ?, ?, ?, ?, 'success', ?)`,
      [txnRef, booking_id, req.user.id, booking.total_amount, payment_method, JSON.stringify(cleanDetails)]
    );

    // Update booking status to 'confirmed'
    await execute(
      "UPDATE bookings SET status = 'confirmed', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [booking_id]
    );

    // Create notifications for Car Owner and Space Owner
    const carOwnerMsg = `Payment of ₹${booking.total_amount} received! Booking #${booking.booking_ref} is confirmed.`;
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'payment_success', 'Booking Confirmed!', ?, ?)`,
      [req.user.id, carOwnerMsg, `/receipt/${txnRef}`]
    );

    const ownerMsg = `Payment confirmed for "${booking.space_title}" by ${req.user.full_name}. Slot is reserved.`;
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'payment_received', 'Payment Confirmed', ?, '/dashboard/owner')`,
      [booking.owner_id, ownerMsg]
    );

    // Emit live socket alerts
    const io = getIo(req);
    if (io) {
      io.to(`user_${booking.owner_id}`).emit('notification', {
        type: 'payment_received',
        title: 'Payment Confirmed',
        message: ownerMsg,
        bookingId: booking_id
      });
    }

    return res.json({
      success: true,
      message: 'Demo payment completed successfully. Spot confirmed!',
      transaction_ref: txnRef,
      booking_ref: booking.booking_ref,
      amount: booking.total_amount
    });
  } catch (err) {
    console.error('Checkout error:', err);
    return res.status(500).json({ success: false, message: 'Payment processing error.' });
  }
});

/**
 * GET /api/payments/receipt/:txnRef
 * Fetch detailed printable receipt data
 */
router.get('/receipt/:txnRef', async (req, res) => {
  try {
    const { txnRef } = req.params;
    const sql = `
      SELECT 
        t.*, 
        b.booking_ref, 
        b.car_reg_number, 
        b.car_model, 
        b.driving_license_ref, 
        b.start_time, 
        b.end_time, 
        b.duration_type, 
        b.duration_value, 
        b.status as booking_status,
        s.title as space_title, 
        s.address as space_address, 
        s.locality as space_locality, 
        s.city as space_city,
        s.postal_code as space_postal_code,
        s.space_type,
        owner.full_name as owner_name, 
        owner.phone as owner_phone,
        owner.email as owner_email,
        driver.full_name as car_owner_name,
        driver.phone as car_owner_phone,
        driver.email as car_owner_email
      FROM transactions t
      JOIN bookings b ON t.booking_id = b.id
      JOIN parking_spaces s ON b.parking_space_id = s.id
      JOIN users owner ON s.owner_id = owner.id
      JOIN users driver ON t.user_id = driver.id
      WHERE t.transaction_ref = ?
    `;

    const receipt = await queryOne(sql, [txnRef]);
    if (!receipt) {
      return res.status(404).json({ success: false, message: 'Receipt not found.' });
    }

    return res.json({ success: true, data: receipt });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve receipt.' });
  }
});

/**
 * GET /api/payments/history
 */
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const sql = `
      SELECT t.*, b.booking_ref, s.title as space_title, s.locality as space_locality
      FROM transactions t
      JOIN bookings b ON t.booking_id = b.id
      JOIN parking_spaces s ON b.parking_space_id = s.id
      WHERE t.user_id = ?
      ORDER BY t.id DESC
    `;
    const transactions = await query(sql, [req.user.id]);
    return res.json({ success: true, data: transactions });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch transaction history.' });
  }
});

export default router;
