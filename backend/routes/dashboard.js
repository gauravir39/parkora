import express from 'express';
import { query, queryOne } from '../database/db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/dashboard/owner-stats
 * Key performance metrics for Apartment Space Owners
 */
router.get('/owner-stats', authenticateToken, requireRole('space_owner', 'admin'), async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Total Spaces
    const totalSpacesRow = await queryOne(
      'SELECT COUNT(*) as total FROM parking_spaces WHERE owner_id = ?',
      [ownerId]
    );

    // Available Spaces
    const availableSpacesRow = await queryOne(
      'SELECT COUNT(*) as available FROM parking_spaces WHERE owner_id = ? AND is_active = 1',
      [ownerId]
    );

    // Pending Requests
    const pendingRequestsRow = await queryOne(
      `SELECT COUNT(*) as pending 
       FROM bookings b 
       JOIN parking_spaces s ON b.parking_space_id = s.id 
       WHERE s.owner_id = ? AND b.status = 'pending'`,
      [ownerId]
    );

    // Active/Confirmed Bookings
    const activeBookingsRow = await queryOne(
      `SELECT COUNT(*) as active 
       FROM bookings b 
       JOIN parking_spaces s ON b.parking_space_id = s.id 
       WHERE s.owner_id = ? AND b.status IN ('confirmed', 'approved')`,
      [ownerId]
    );

    // Demo Earnings from confirmed transactions
    const earningsRow = await queryOne(
      `SELECT COALESCE(SUM(t.amount), 0) as earnings 
       FROM transactions t 
       JOIN bookings b ON t.booking_id = b.id 
       JOIN parking_spaces s ON b.parking_space_id = s.id 
       WHERE s.owner_id = ? AND t.payment_status = 'success'`,
      [ownerId]
    );

    const totalSpaces = totalSpacesRow ? totalSpacesRow.total : 0;
    const availableSpaces = availableSpacesRow ? availableSpacesRow.available : 0;
    const pendingRequests = pendingRequestsRow ? pendingRequestsRow.pending : 0;
    const activeBookings = activeBookingsRow ? activeBookingsRow.active : 0;
    const occupiedSpaces = Math.min(activeBookings, totalSpaces);
    const demoEarnings = earningsRow ? parseFloat(earningsRow.earnings) : 0.0;

    return res.json({
      success: true,
      data: {
        totalSpaces,
        availableSpaces,
        occupiedSpaces,
        pendingRequests,
        activeBookings,
        demoEarnings
      }
    });
  } catch (err) {
    console.error('Owner stats error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve owner stats.' });
  }
});

/**
 * GET /api/dashboard/car-owner-stats
 */
router.get('/car-owner-stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await queryOne(
      `SELECT 
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as active_count,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_count,
        COUNT(*) as total_count
       FROM bookings 
       WHERE car_owner_id = ?`,
      [userId]
    );

    const totalSpentRow = await queryOne(
      `SELECT COALESCE(SUM(amount), 0) as total_spent 
       FROM transactions 
       WHERE user_id = ? AND payment_status = 'success'`,
      [userId]
    );

    return res.json({
      success: true,
      data: {
        pendingCount: stats?.pending_count || 0,
        approvedCount: stats?.approved_count || 0,
        activeCount: stats?.active_count || 0,
        completedCount: stats?.completed_count || 0,
        rejectedCount: stats?.rejected_count || 0,
        totalCount: stats?.total_count || 0,
        totalSpent: parseFloat(totalSpentRow?.total_spent || 0)
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve driver stats.' });
  }
});

export default router;
