import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { api } from '../services/api';
import SpotlightCard from '../components/SpotlightCard';
import { useCountUp } from '../hooks/useCountUp';
import {
  Car,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CreditCard,
  FileText,
  ArrowRight,
  User,
  ShieldCheck,
  Calendar
} from 'lucide-react';

export default function CarOwnerDashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { latestNotification } = useSocket();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pending' | 'approved' | 'confirmed' | 'completed' | 'history'
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const animatedPending = useCountUp(stats?.pendingCount || 0);
  const animatedApproved = useCountUp(stats?.approvedCount || 0);
  const animatedActive = useCountUp(stats?.activeCount || 0);
  const animatedCompleted = useCountUp(stats?.completedCount || 0);
  const animatedSpent = useCountUp(Math.round(stats?.totalSpent || 0));

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login?redirect=dashboard/car-owner');
    }
  }, [authLoading, isAuthenticated, navigate]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [bookingsRes, statsRes] = await Promise.all([
        api.getMyBookings(),
        api.getCarOwnerStats()
      ]);
      setBookings(bookingsRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, loadData]);

  useEffect(() => {
    if (latestNotification && isAuthenticated) {
      loadData();
    }
  }, [latestNotification, isAuthenticated, loadData]);

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'history') return b.status === 'completed' || b.status === 'rejected';
    return b.status === activeTab;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Approved — Ready to Pay</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Confirmed / Active</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 border border-slate-300 dark:border-white/15">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" />
            <span>Declined by Owner</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-[#FACC15]/10 text-amber-800 dark:text-[#FACC15] border border-amber-200 dark:border-[#FACC15]/30">
            <Clock className="w-3.5 h-3.5" />
            <span>Awaiting Approval</span>
          </span>
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-[#111113] dark:text-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Welcome Banner */}
        <div className="p-8 rounded-3xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-md shadow-[0_8px_30px_rgba(17,17,19,0.04)]">
          <div>
            <span className="text-xs font-nav font-semibold text-[#B45309] dark:text-[#FACC15] uppercase tracking-widest">
              CAR OWNER PORTAL
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#111113] dark:text-white tracking-tight mt-1">
              Welcome back, {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-[#57534E] dark:text-zinc-400 font-sans">
              Track booking approvals, gate passes, and receipts.
            </p>
          </div>

          <Link
            to="/find-parking"
            className="btn-sweep inline-flex items-center space-x-2 px-6 py-3.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] hover:bg-[#27272A] font-btn font-semibold text-sm transition-all shadow-md self-start md:self-auto"
          >
            <Car className="w-4 h-4 text-[#FACC15]" />
            <span>Book a New Spot</span>
          </Link>
        </div>

        {/* Stats Metrics Grid with Count-Up & Spotlight Hover */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[11px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Pending</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-amber-600 mt-1">
              {animatedPending}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[11px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Approved</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
              {animatedApproved}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[11px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Active / Paid</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#B45309] dark:text-[#FACC15] mt-1">
              {animatedActive}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 shadow-sm">
            <span className="relative z-10 text-[11px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Completed</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#111113] dark:text-white mt-1">
              {animatedCompleted}
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:-translate-y-0.5 col-span-2 lg:col-span-1 shadow-sm">
            <span className="relative z-10 text-[11px] font-mono text-[#57534E] dark:text-zinc-400 uppercase">Total Spent</span>
            <p className="relative z-10 font-mono text-2xl font-bold text-[#B45309] dark:text-[#FACC15] mt-1">
              ₹{animatedSpent}
            </p>
          </SpotlightCard>
        </div>

        {/* Tab Filters */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-[#E7E5E0] dark:border-white/[0.08] pb-4">
          {[
            { id: 'all', label: 'All Bookings' },
            { id: 'approved', label: 'Approved (Pay Now)' },
            { id: 'pending', label: 'Pending' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'history', label: 'History' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-btn font-semibold transition-all ${activeTab === tab.id
                ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] shadow-sm'
                : 'bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="py-20 text-center text-[#57534E] dark:text-zinc-400">
            <div className="w-8 h-8 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-mono">Loading bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] shadow-sm">
            <FileText className="w-10 h-10 text-[#D97706]/80 mx-auto mb-3" />
            <h3 className="font-heading font-bold text-[#111113] dark:text-white text-base">No bookings found</h3>
            <p className="mt-1 text-xs text-[#57534E] dark:text-zinc-400 font-sans">
              {activeTab === 'all'
                ? "You haven't requested any parking bays yet."
                : `No bookings with status '${activeTab}'.`}
            </p>
            <Link
              to="/find-parking"
              className="mt-4 inline-flex items-center space-x-2 text-xs font-semibold text-[#B45309] dark:text-[#FACC15] hover:underline"
            >
              Browse Available Bays
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b, idx) => (
              <SpotlightCard
                key={`${b.id}-${b.transaction_ref || idx}`}
                className="p-6 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 hover:shadow-[0_12px_30px_rgba(245,158,11,0.10)] flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm"
              >
                {/* Left Info */}
                <div className="relative z-10 space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#57534E] dark:text-zinc-400">
                      #{b.booking_ref}
                    </span>
                    {getStatusBadge(b.status)}
                  </div>

                  <h3 className="font-section text-lg font-bold text-[#111113] dark:text-white">
                    {b.space_title}
                  </h3>
                  <p className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">
                    {b.space_address || b.space_locality}, {b.space_city}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs text-[#57534E] dark:text-zinc-400">
                    <div>
                      <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Vehicle</span>
                      <span className="font-medium text-[#111113] dark:text-white">{b.car_model}</span>
                      <span className="block text-[11px] font-mono text-[#57534E] dark:text-zinc-400">{b.car_reg_number}</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Schedule</span>
                      <span className="text-[#111113] dark:text-white font-medium">{new Date(b.start_time).toLocaleDateString()}</span>
                      <span className="block text-[11px] text-[#57534E] dark:text-zinc-400">
                        {b.duration_value} {b.duration_type}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Owner</span>
                      <span className="font-medium text-[#111113] dark:text-white">{b.owner_name}</span>
                      <span className="block text-[11px] text-[#57534E] dark:text-zinc-400">{b.owner_phone}</span>
                    </div>
                  </div>

                  {b.rejection_reason && (
                    <div className="mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      Decline reason: {b.rejection_reason}
                    </div>
                  )}
                </div>

                {/* Right: Pricing and Status Action */}
                <div className="relative z-10 flex flex-col md:items-end justify-between border-t md:border-t-0 border-[#E7E5E0] dark:border-white/[0.08] pt-4 md:pt-0">
                  <div className="md:text-right mb-4">
                    <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-400 uppercase block">Amount</span>
                    <span className="font-mono text-2xl font-bold text-[#111113] dark:text-white">
                      ₹{parseFloat(b.total_amount).toFixed(2)}
                    </span>
                  </div>

                  {b.status === 'approved' && (
                    <Link
                      to={`/checkout/${b.id}`}
                      className="btn-sweep inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[#FACC15] hover:bg-[#FDE047] text-[#111113] font-btn font-semibold text-xs transition-all shadow-md hover:scale-[1.03]"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Proceed to Pay</span>
                    </Link>
                  )}

                  {(b.status === 'confirmed' || b.status === 'completed') && b.transaction_ref && (
                    <Link
                      to={`/receipt/${b.transaction_ref}`}
                      className="btn-sweep inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 hover:bg-[#27272A] text-[#FACC15] text-xs font-btn font-semibold transition-all shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#FACC15]" />
                      <span>View Receipt</span>
                    </Link>
                  )}

                  {b.status === 'pending' && (
                    <span className="text-xs text-[#B45309] dark:text-[#FACC15] font-mono font-medium">
                      Awaiting owner review
                    </span>
                  )}
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
