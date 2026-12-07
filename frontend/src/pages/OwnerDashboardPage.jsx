import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { api } from '../services/api';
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
  const { user, isAuthenticated, loading: authLoading } = useAuth();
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
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  // Real-time update when socket notification arrives
  useEffect(() => {
    if (latestNotification) {
      loadDashboardData();
    }
  }, [latestNotification]);

  // Approve Booking Request
  const handleApprove = async (bookingId) => {
    try {
      setActionLoading(bookingId);
      await api.approveBooking(bookingId);
      setStatusMessage('Booking request approved. Car owner has been notified to complete demo payment.');
      await loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to approve booking.');
    } finally {
      setActionLoading(null);
    }
  };

  // Reject Booking Request
  const handleReject = async (bookingId) => {
    const reason = window.prompt('Please provide a reason for declining this request:', 'Slot reserved for family visitor');
    if (reason === null) return;

    try {
      setActionLoading(bookingId);
      await api.rejectBooking(bookingId, reason);
      setStatusMessage('Booking request declined.');
      await loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to decline booking.');
    } finally {
      setActionLoading(null);
    }
  };

  // Toggle Space Availability
  const handleToggleSpace = async (spaceId) => {
    try {
      await api.toggleSpace(spaceId);
      await loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to toggle availability.');
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const pastBookings = requests.filter((r) => r.status !== 'pending');

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-black">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header Strip */}
        <div className="p-8 rounded-3xl bg-white/95 border border-amber-300 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-md shadow-sm">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-amber-900 uppercase tracking-widest font-semibold">
                APARTMENT OWNER PORTAL
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-black tracking-tight mt-1">
              Host Console — {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Manage residential parking bays, evaluate driver booking requests, and track demo earnings.
            </p>
          </div>

          <Link
            to="/list-space"
            className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-semibold text-sm transition-all shadow-md self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            <span>List Another Space</span>
          </Link>
        </div>

        {statusMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage('')} className="text-emerald-700 hover:text-black">✕</button>
          </div>
        )}

        {/* Real-time Socket Activity Alert */}
        {latestNotification && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-100 border border-amber-300 text-black text-xs flex items-center justify-between animate-pulse">
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-amber-800" />
              <span><strong>Live Socket Update:</strong> {latestNotification.message}</span>
            </div>
          </div>
        )}

        {/* 6 Key Stats Required by Prompt Section 13 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[10px] font-mono text-stone-500 uppercase">Total Spaces</span>
            <p className="font-heading text-2xl font-bold text-black mt-1">
              {stats?.totalSpaces || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[10px] font-mono text-stone-500 uppercase">Available Spaces</span>
            <p className="font-heading text-2xl font-bold text-emerald-700 mt-1">
              {stats?.availableSpaces || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[10px] font-mono text-stone-500 uppercase">Occupied</span>
            <p className="font-heading text-2xl font-bold text-stone-800 mt-1">
              {stats?.occupiedSpaces || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[10px] font-mono text-stone-500 uppercase">Pending Requests</span>
            <p className="font-heading text-2xl font-bold text-amber-700 mt-1">
              {stats?.pendingRequests || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[10px] font-mono text-stone-500 uppercase">Active Bookings</span>
            <p className="font-heading text-2xl font-bold text-blue-700 mt-1">
              {stats?.activeBookings || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[10px] font-mono text-stone-500 uppercase">Demo Earnings</span>
            <p className="font-heading text-2xl font-bold text-black mt-1">
              ₹{(stats?.demoEarnings || 0).toFixed(0)}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 border-b border-amber-200 pb-4 mb-6">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 ${activeTab === 'requests'
              ? 'bg-black text-white shadow-sm'
              : 'bg-amber-50/60 border border-stone-200 text-stone-700 hover:text-black'
              }`}
          >
            <span>Booking Requests</span>
            {pendingRequests.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-amber-500 text-black text-[10px] font-bold flex items-center justify-center">
                {pendingRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('spaces')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${activeTab === 'spaces'
              ? 'bg-black text-white shadow-sm'
              : 'bg-amber-50/60 border border-stone-200 text-stone-700 hover:text-black'
              }`}
          >
            My Listed Spaces ({spaces.length})
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${activeTab === 'notifications'
              ? 'bg-black text-white shadow-sm'
              : 'bg-amber-50/60 border border-stone-200 text-stone-700 hover:text-black'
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
              <h2 className="text-sm font-mono uppercase text-stone-600 mb-3 flex items-center space-x-2 font-medium">
                <Clock className="w-4 h-4 text-amber-700" />
                <span>Pending Driver Approvals ({pendingRequests.length})</span>
              </h2>

              {pendingRequests.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white/90 border border-amber-200 text-stone-600 text-xs shadow-sm">
                  No pending booking requests right now. New requests will appear here with instant live socket notification.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-6 rounded-2xl bg-white/95 border border-amber-300 hover:border-amber-400 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <span className="font-mono text-xs font-bold text-amber-800">
                            #{req.booking_ref}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-100 text-amber-800 border border-amber-300 font-bold">
                            Action Required
                          </span>
                        </div>

                        <h3 className="font-heading text-lg font-bold text-black">
                          {req.space_title}
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 text-xs text-stone-700">
                          <div>
                            <span className="text-[10px] font-mono text-stone-500 uppercase block">Car Owner</span>
                            <span className="font-medium text-black">{req.car_owner_name}</span>
                            <span className="block text-[11px] text-stone-500">{req.car_owner_phone}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-mono text-stone-500 uppercase block">Vehicle</span>
                            <span className="font-medium text-black">{req.car_model}</span>
                            <span className="block text-[11px] font-mono text-stone-500">{req.car_reg_number}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-mono text-stone-500 uppercase block">Licence Ref</span>
                            <span className="font-mono text-stone-600">{req.driving_license_ref}</span>
                          </div>

                          <div>
                            <span className="text-[10px] font-mono text-stone-500 uppercase block">Duration</span>
                            <span className="font-medium text-black">{req.duration_value} {req.duration_type}</span>
                            <span className="block text-[11px] text-stone-500">
                              {new Date(req.start_time).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {req.additional_instructions && (
                          <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-stone-700">
                            Note from driver: "{req.additional_instructions}"
                          </div>
                        )}
                      </div>

                      {/* Action Approvals */}
                      <div className="flex flex-col sm:flex-row items-center gap-3">
                        <div className="text-right mr-3">
                          <span className="text-[10px] font-mono text-stone-500 uppercase block">Calculated Rent</span>
                          <span className="font-heading text-2xl font-bold text-black">
                            ₹{parseFloat(req.total_amount).toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleReject(req.id)}
                            disabled={actionLoading === req.id}
                            className="px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 font-heading font-semibold text-xs transition-all flex items-center space-x-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                          <button
                            onClick={() => handleApprove(req.id)}
                            disabled={actionLoading === req.id}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-heading font-bold text-xs transition-all flex items-center space-x-1.5 shadow-md"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{actionLoading === req.id ? 'Approving...' : 'Approve Spot'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Past Bookings & History */}
            <div className="pt-8 border-t border-amber-200">
              <h2 className="text-sm font-mono uppercase text-stone-600 mb-3 font-medium">
                Historical Reservations ({pastBookings.length})
              </h2>
              {pastBookings.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-white/90 border border-amber-200 text-stone-600 text-xs shadow-sm">
                  No previous reservations recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {pastBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-white/95 border border-amber-200 flex items-center justify-between text-xs shadow-sm"
                    >
                      <div>
                        <span className="font-mono text-stone-500 mr-2">#{b.booking_ref}</span>
                        <span className="text-black font-semibold mr-2">{b.car_owner_name}</span>
                        <span className="text-stone-500">({b.car_model})</span>
                        <span className="block text-stone-600 mt-0.5">{b.space_title}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-black block">₹{parseFloat(b.total_amount).toFixed(2)}</span>
                        <span className="font-mono uppercase text-[10px] text-stone-500">{b.status}</span>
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
              <div className="p-12 text-center rounded-2xl bg-white/90 border border-amber-200 shadow-sm">
                <Building className="w-10 h-10 text-stone-400 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-black text-base">No parking spaces listed</h3>
                <p className="mt-1 text-xs text-stone-600">List your unused residential spot and start earning passive income.</p>
                <Link
                  to="/list-space"
                  className="mt-4 inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-black text-white font-bold text-xs hover:bg-stone-800"
                >
                  List Your Space
                </Link>
              </div>
            ) : (
              spaces.map((sp) => (
                <div
                  key={sp.id}
                  className="p-6 rounded-2xl bg-white/95 border border-amber-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 font-medium">
                        {sp.space_type}
                      </span>
                      <span className={`text-xs font-mono font-medium ${sp.is_active ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {sp.is_active ? '● Listed & Active' : '○ Paused'}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-black">{sp.title}</h3>
                    <p className="text-xs text-stone-600">{sp.address}, {sp.locality}, {sp.city}</p>

                    <div className="flex flex-wrap gap-4 pt-2 text-xs text-stone-700 font-mono">
                      <span>Hourly: ₹{sp.hourly_rate}</span>
                      <span>Daily: ₹{sp.daily_rate}</span>
                      <span>Weekly: ₹{sp.weekly_rate}</span>
                      <span>Monthly: ₹{sp.monthly_rate}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => handleToggleSpace(sp.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${sp.is_active
                        ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                        : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                    >
                      {sp.is_active ? 'Pause Listing' : 'Activate Listing'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white/90 border border-amber-200 text-stone-600 text-xs shadow-sm">
                No notifications logged yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-xl bg-white/95 border border-amber-200 flex items-start justify-between shadow-sm"
                >
                  <div>
                    <h4 className="font-heading font-semibold text-black text-sm">{n.title}</h4>
                    <p className="text-xs text-stone-600 mt-0.5">{n.message}</p>
                    <span className="text-[10px] font-mono text-stone-400 mt-1 block">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
