import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { api } from '../services/api';
import SpotlightCard from '../components/SpotlightCard';
import { useCountUp } from '../hooks/useCountUp';
import {
  Building,
  PlusCircle,
  Check,
  X,
  IndianRupee,
  Calendar,
  Bell,
  Clock,
  Car,
  ShieldCheck,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Trash2
} from 'lucide-react';

export default function OwnerDashboardPage() {
  const { user, isAuthenticated, isSpaceOwner, loading: authLoading } = useAuth();
  const { latestNotification } = useSocket();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [spaces, setSpaces] = useState([]);
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tab: 'requests' | 'spaces' | 'notifications'
  const [activeTab, setActiveTab] = useState('requests');
  const [actionLoading, setActionLoading] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [rejectModalBooking, setRejectModalBooking] = useState(null);
  const [rejectReason, setRejectReason] = useState('Slot reserved for family visitor');

  const animatedTotalSpaces = useCountUp(stats?.totalSpaces || 0);
  const animatedAvailableSpaces = useCountUp(stats?.availableSpaces || 0);
  const animatedOccupiedSpaces = useCountUp(stats?.occupiedSpaces || 0);
  const animatedPendingRequests = useCountUp(stats?.pendingRequests || 0);
  const animatedActiveBookings = useCountUp(stats?.activeBookings || 0);
  const animatedEarnings = useCountUp(Math.round(stats?.demoEarnings || 0));

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login?redirect=dashboard/owner');
    }
  }, [authLoading, isAuthenticated, navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, spacesRes, requestsRes, notifsRes] = await Promise.all([
        api.getOwnerStats(),
        api.getMySpaces(),
        api.getOwnerBookings(),
        api.getNotifications()
      ]);
      setStats(statsRes.data || null);
      setSpaces(spacesRes.data || []);
      setRequests(requestsRes.data || []);
      setNotifications(notifsRes.data || []);
    } catch (err) {
      console.error('Failed to load owner dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isSpaceOwner) {
      loadDashboardData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, isSpaceOwner, authLoading]);

  // Real-time update when socket notification arrives
  useEffect(() => {
    if (latestNotification && isAuthenticated && isSpaceOwner) {
      loadDashboardData();
    }
  }, [latestNotification, isAuthenticated, isSpaceOwner]);

  // Approve Booking Request
  const handleApprove = async (bookingId) => {
    try {
      setErrorMessage('');
      setActionLoading(bookingId);
      await api.approveBooking(bookingId);
      setStatusMessage('Booking request approved. Car owner has been notified to complete demo payment.');
      await loadDashboardData();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to approve booking.');
    } finally {
      setActionLoading(null);
    }
  };

  // Open Reject Modal
  const handleOpenReject = (booking) => {
    setRejectReason('Slot reserved for family visitor');
    setRejectModalBooking(booking);
  };

  // Confirm Reject Booking Request
  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalBooking) return;

    try {
      setErrorMessage('');
      setActionLoading(rejectModalBooking.id);
      await api.rejectBooking(rejectModalBooking.id, rejectReason.trim() || 'Declined by host');
      setStatusMessage('Booking request declined.');
      setRejectModalBooking(null);
      await loadDashboardData();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to decline booking.');
    } finally {
      setActionLoading(null);
    }
  };

  // Toggle Space Availability
  const handleToggleSpace = async (spaceId) => {
    try {
      setErrorMessage('');
      await api.toggleSpace(spaceId);
      await loadDashboardData();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to toggle availability.');
    }
  };

  // Mark all notifications read
  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      await loadDashboardData();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to mark notifications as read.');
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const pastBookings = requests.filter((r) => r.status !== 'pending');

  if (!authLoading && isAuthenticated && !isSpaceOwner) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 px-6">
        <div className="max-w-lg mx-auto p-8 rounded-3xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-center shadow-xl">
          <ShieldCheck className="w-10 h-10 text-[#D97706] dark:text-[#FACC15] mx-auto mb-3" />
          <h1 className="font-heading text-2xl font-bold text-[#111113] dark:text-white">Apartment Owner Portal</h1>
          <p className="mt-2 text-sm text-[#57534E] dark:text-zinc-400 font-sans">
            Signed in as a Car Owner ({user?.email}). Use the Car Owner Portal for your bookings.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard/car-owner"
              className="btn-sweep px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#27272A] transition-colors"
            >
              Go to Car Owner Dashboard
            </Link>
            <Link
              to="/find-parking"
              className="px-5 py-2.5 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#FEF3C7] dark:hover:bg-[#FACC15]/20 transition-colors"
            >
              Find Parking
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-[#111113] dark:text-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header Strip */}
        <div className="p-8 rounded-3xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-md shadow-[0_8px_30px_rgba(17,17,19,0.04)]">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
              <span className="text-xs font-nav text-[#B45309] dark:text-[#FACC15] uppercase tracking-widest font-semibold">
                APARTMENT OWNER PORTAL
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#111113] dark:text-white tracking-tight mt-1">
              Host Console — {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-[#57534E] dark:text-zinc-400 font-sans">
              Manage bays, review driver requests, and track earnings.
            </p>
          </div>

          <Link
            to="/list-space"
            className="btn-sweep inline-flex items-center space-x-2 px-6 py-3.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] hover:bg-[#27272A] font-btn font-semibold text-sm transition-all shadow-md self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 text-[#FACC15]" />
            <span>List Another Space</span>
          </Link>
        </div>

        {statusMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
            <span>{statusMessage}</span>
            <button type="button" aria-label="Dismiss status message" onClick={() => setStatusMessage('')} className="text-emerald-700 dark:text-emerald-300 hover:text-black dark:hover:text-white p-1">✕</button>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <span>{errorMessage}</span>
            <button type="button" aria-label="Dismiss error message" onClick={() => setErrorMessage('')} className="text-rose-700 hover:text-black p-1">✕</button>
          </div>
        )}

        {/* Real-time Socket Activity Alert */}
        {latestNotification && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 text-[#111113] dark:text-white text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
              <span><strong>Live Update:</strong> {latestNotification.message}</span>
            </div>
          </div>
        )}

        {/* 6 Key Stats with Count-Up & Spotlight Hover */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Total Spaces</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#111113] dark:text-white mt-1">
              {animatedTotalSpaces}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Available Spaces</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
              {animatedAvailableSpaces}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Occupied</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#57534E] dark:text-zinc-400 mt-1">
              {animatedOccupiedSpaces}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Pending Requests</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-amber-600 mt-1">
              {animatedPendingRequests}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Active Bookings</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#B45309] dark:text-[#FACC15] mt-1">
              {animatedActiveBookings}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Demo Earnings</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#B45309] dark:text-[#FACC15] mt-1">
              ₹{animatedEarnings}
            </p>
          </SpotlightCard>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-2 border-b border-[#E7E5E0] dark:border-white/[0.08] pb-4 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 rounded-full text-xs font-btn font-semibold transition-all flex items-center space-x-2 ${activeTab === 'requests'
              ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] shadow-sm'
              : 'bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
              }`}
          >
            <span>Booking Requests</span>
            {pendingRequests.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#111113] text-[10px] font-bold flex items-center justify-center">
                {pendingRequests.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('spaces')}
            className={`px-4 py-2 rounded-full text-xs font-btn font-semibold transition-all ${activeTab === 'spaces'
              ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] shadow-sm'
              : 'bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
              }`}
          >
            My Listed Spaces ({spaces.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2 rounded-full text-xs font-btn font-semibold transition-all ${activeTab === 'notifications'
              ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] shadow-sm'
              : 'bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
              }`}
          >
            Notifications ({notifications.length})
          </button>
        </div>

        {/* TAB 1: BOOKING REQUESTS */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            {/* Pending Requests Requiring Owner Action */}
            <div>
              <h2 className="text-sm font-mono uppercase text-[#57534E] dark:text-zinc-400 mb-3 flex items-center space-x-2 font-semibold">
                <Clock className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
                <span>Pending Approvals ({pendingRequests.length})</span>
              </h2>

              {pendingRequests.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 text-xs shadow-sm font-sans">
                  No pending requests right now.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map((req) => (
                    <SpotlightCard
                      key={req.id}
                      className="p-6 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm hover:shadow-md"
                    >
                      <div className="relative z-10 space-y-2">
                        <div className="flex items-center space-x-3">
                          <span className="font-mono text-xs font-bold text-[#B45309] dark:text-[#FACC15]">
                            #{req.booking_ref}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-nav bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] border border-[#FDE68A] dark:border-[#FACC15]/30 font-semibold">
                            Action Required
                          </span>
                        </div>

                        <h3 className="font-section text-lg font-bold text-[#111113] dark:text-white">
                          {req.space_title}
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 text-xs text-[#57534E] dark:text-zinc-400">
                          <div>
                            <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Car Owner</span>
                            <span className="font-medium text-[#111113] dark:text-white">{req.car_owner_name}</span>
                            <span className="block text-[11px] text-[#57534E] dark:text-zinc-400">{req.car_owner_phone}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Vehicle</span>
                            <span className="font-medium text-[#111113] dark:text-white">{req.car_model}</span>
                            <span className="block text-[11px] font-mono text-[#57534E] dark:text-zinc-400">{req.car_reg_number}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Licence Ref</span>
                            <span className="font-mono text-[#57534E] dark:text-zinc-400">{req.driving_license_ref}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Duration</span>
                            <span className="font-medium text-[#111113] dark:text-white">{req.duration_value} {req.duration_type}</span>
                            <span className="block text-[11px] text-[#57534E] dark:text-zinc-400">
                              {new Date(req.start_time).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {req.additional_instructions && (
                          <div className="mt-2 p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-xs text-[#57534E] dark:text-zinc-400">
                            Note from driver: &quot;{req.additional_instructions}&quot;
                          </div>
                        )}
                      </div>

                      {/* Action Approvals */}
                      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3">
                        <div className="text-right mr-3">
                          <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Calculated Rent</span>
                          <span className="font-mono text-2xl font-bold text-[#111113] dark:text-white">
                            ₹{parseFloat(req.total_amount).toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleOpenReject(req)}
                            disabled={actionLoading === req.id}
                            className="px-4 py-2.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-btn font-semibold text-xs transition-all flex items-center space-x-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApprove(req.id)}
                            disabled={actionLoading === req.id}
                            className="btn-sweep px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 hover:bg-[#27272A] text-[#FACC15] font-btn font-semibold text-xs transition-all flex items-center space-x-1.5 shadow-md"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{actionLoading === req.id ? 'Approving...' : 'Approve Spot'}</span>
                          </button>
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              )}
            </div>

            {/* Past Bookings & History */}
            <div className="pt-8 border-t border-[#E7E5E0] dark:border-white/[0.08]">
              <h2 className="text-sm font-mono uppercase text-[#57534E] dark:text-zinc-400 mb-3 font-semibold">
                Historical Reservations ({pastBookings.length})
              </h2>
              {pastBookings.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 text-xs shadow-sm font-sans">
                  No previous reservations recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {pastBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] flex items-center justify-between text-xs shadow-sm"
                    >
                      <div>
                        <span className="font-mono text-[#57534E] dark:text-zinc-400 mr-2">#{b.booking_ref}</span>
                        <span className="text-[#111113] dark:text-white font-semibold mr-2">{b.car_owner_name}</span>
                        <span className="text-[#57534E] dark:text-zinc-400">({b.car_model})</span>
                        <span className="block text-[#57534E] dark:text-zinc-400 mt-0.5">{b.space_title}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-[#111113] dark:text-white block">₹{parseFloat(b.total_amount).toFixed(2)}</span>
                        <span className="font-mono uppercase text-[10px] text-[#B45309] dark:text-[#FACC15] font-semibold">{b.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MY LISTED SPACES */}
        {activeTab === 'spaces' && (
          <div className="space-y-4">
            {spaces.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] shadow-sm">
                <Building className="w-10 h-10 text-[#D97706]/80 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-[#111113] dark:text-white text-base">No parking spaces listed</h3>
                <p className="mt-1 text-xs text-[#57534E] dark:text-zinc-400 font-sans">List your residential bay to start earning.</p>
                <Link
                  to="/list-space"
                  className="btn-sweep mt-4 inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#27272A]"
                >
                  List Your Space
                </Link>
              </div>
            ) : (
              spaces.map((sp) => (
                <SpotlightCard
                  key={sp.id}
                  className="p-6 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm"
                >
                  <div className="relative z-10 space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-nav uppercase px-2.5 py-0.5 rounded-full bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] border border-[#FDE68A] dark:border-[#FACC15]/30 font-semibold">
                        {sp.space_type}
                      </span>
                      <span className={`text-xs font-mono font-semibold ${sp.is_active ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {sp.is_active ? '● Listed & Active' : '○ Paused'}
                      </span>
                    </div>
                    <h3 className="font-section text-lg font-bold text-[#111113] dark:text-white">{sp.title}</h3>
                    <p className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">{sp.address}, {sp.locality}, {sp.city}</p>

                    <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#57534E] dark:text-zinc-400 font-mono">
                      <span>Hourly: ₹{sp.hourly_rate}</span>
                      <span>Daily: ₹{sp.daily_rate}</span>
                      <span>Weekly: ₹{sp.weekly_rate}</span>
                      <span>Monthly: ₹{sp.monthly_rate}</span>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center space-x-3">
                    <button
                      type="button"
                      onClick={() => handleToggleSpace(sp.id)}
                      className={`px-4 py-2 rounded-full text-xs font-btn font-semibold border transition-all ${sp.is_active
                        ? 'border-[#E7E5E0] dark:border-white/[0.08] bg-[#FAF9F5] dark:bg-[#09090B] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#F3EFE6]'
                        : 'border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] hover:bg-[#FEF3C7] dark:hover:bg-[#FACC15]/20'
                        }`}
                    >
                      {sp.is_active ? 'Pause Listing' : 'Activate Listing'}
                    </button>
                  </div>
                </SpotlightCard>
              ))
            )}
          </div>
        )}

        {/* TAB 3: NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-3">
            {notifications.length > 0 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="px-4 py-1.5 rounded-full bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 text-xs font-btn font-semibold text-[#B45309] dark:text-[#FACC15] hover:bg-[#FEF3C7] dark:hover:bg-[#FACC15]/20 transition-colors"
                >
                  Mark all as read
                </button>
              </div>
            )}
            {notifications.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 text-xs shadow-sm font-sans">
                No notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border flex items-start justify-between shadow-sm ${
                    n.is_read
                      ? 'bg-white/95 dark:bg-[#121216] border-[#E7E5E0] dark:border-white/[0.08]'
                      : 'bg-[#FFFBEB] dark:bg-[#FACC15]/10 border-[#FDE68A] dark:border-[#FACC15]/30'
                  }`}
                >
                  <div>
                    <h4 className="font-section font-semibold text-[#111113] dark:text-white text-sm">{n.title}</h4>
                    <p className="text-xs text-[#57534E] dark:text-zinc-400 mt-0.5 font-sans">{n.message}</p>
                    <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 mt-1 block">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>
                  {!n.is_read && (
                    <span className="px-2 py-0.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] text-[10px] font-mono font-semibold">
                      NEW
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Decline Booking Reason Modal */}
      {rejectModalBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111113]/50 backdrop-blur-sm"
          onClick={() => setRejectModalBooking(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="modal-spring w-full max-w-md bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] rounded-3xl p-6 shadow-2xl"
          >
            <h3 id="reject-modal-title" className="font-heading text-lg font-bold text-[#111113] dark:text-white">Decline Booking Request</h3>
            <p className="mt-1 text-xs text-[#57534E] dark:text-zinc-400 font-sans">
              Declining #{rejectModalBooking.booking_ref} for {rejectModalBooking.car_owner_name}.
            </p>
            <form onSubmit={handleConfirmReject} className="mt-4 space-y-4">
              <div>
                <label htmlFor="reject-reason-textarea" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                  Reason for declining
                </label>
                <textarea
                  id="reject-reason-textarea"
                  name="rejection_reason"
                  rows="3"
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none resize-none font-sans"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModalBooking(null)}
                  className="px-4 py-2 rounded-full border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FAF9F5] text-xs font-btn font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === rejectModalBooking.id}
                  className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-btn font-semibold disabled:opacity-50"
                >
                  {actionLoading === rejectModalBooking.id ? 'Declining...' : 'Confirm Decline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
