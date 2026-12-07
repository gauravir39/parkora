import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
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
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pending' | 'approved' | 'confirmed' | 'completed' | 'history'
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login?redirect=dashboard/car-owner');
    }
  }, [authLoading, isAuthenticated, navigate]);

  const loadData = async () => {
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
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'history') return b.status === 'completed' || b.status === 'rejected';
    return b.status === activeTab;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Approved — Ready to Pay</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Confirmed / Active</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-steel/20 text-steel border border-steel/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" />
            <span>Declined by Owner</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>Awaiting Approval</span>
          </span>
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-black">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Welcome Banner */}
        <div className="p-8 rounded-3xl bg-white/95 border border-amber-300 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-md shadow-sm">
          <div>
            <span className="text-xs font-mono text-amber-900 uppercase tracking-widest font-semibold">
              CAR OWNER PORTAL
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-black tracking-tight mt-1">
              Welcome back, {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Monitor reservation statuses, review gate clearances, and complete demo payments.
            </p>
          </div>

          <Link
            to="/find-parking"
            className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-semibold text-sm transition-all shadow-md self-start md:self-auto"
          >
            <Car className="w-4 h-4" />
            <span>Book a New Spot</span>
          </Link>
        </div>

        {/* Stats Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[11px] font-mono text-stone-500 uppercase">Pending</span>
            <p className="font-heading text-2xl font-bold text-amber-600 mt-1">
              {stats?.pendingCount || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[11px] font-mono text-stone-500 uppercase">Approved</span>
            <p className="font-heading text-2xl font-bold text-emerald-600 mt-1">
              {stats?.approvedCount || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[11px] font-mono text-stone-500 uppercase">Active / Paid</span>
            <p className="font-heading text-2xl font-bold text-blue-600 mt-1">
              {stats?.activeCount || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 shadow-sm">
            <span className="text-[11px] font-mono text-stone-500 uppercase">Completed</span>
            <p className="font-heading text-2xl font-bold text-black mt-1">
              {stats?.completedCount || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/95 border border-amber-200/80 col-span-2 lg:col-span-1 shadow-sm">
            <span className="text-[11px] font-mono text-stone-500 uppercase">Total Spent</span>
            <p className="font-heading text-2xl font-bold text-black mt-1">
              ₹{(stats?.totalSpent || 0).toFixed(0)}
            </p>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-amber-200 pb-4">
          {[
            { id: 'all', label: 'All Bookings' },
            { id: 'approved', label: 'Approved (Action Required)' },
            { id: 'pending', label: 'Pending Approval' },
            { id: 'confirmed', label: 'Confirmed / Active' },
            { id: 'history', label: 'Past & Declined' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${activeTab === tab.id
                ? 'bg-black text-white shadow-sm'
                : 'bg-amber-50/60 border border-stone-200 text-stone-700 hover:text-black'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="py-20 text-center text-stone-500">
            <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-mono">Loading bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white/90 border border-amber-200 shadow-sm">
            <FileText className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-heading font-bold text-black text-base">No bookings found</h3>
            <p className="mt-1 text-xs text-stone-600">
              {activeTab === 'all'
                ? "You haven't requested any parking spaces yet."
                : `No bookings found with status '${activeTab}'.`}
            </p>
            <Link
              to="/find-parking"
              className="mt-4 inline-flex items-center space-x-2 text-xs font-semibold text-amber-800 hover:underline"
            >
              Browse Available Parking Bays
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="p-6 rounded-2xl bg-white/95 border border-amber-200/80 hover:border-amber-400 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm"
              >
                {/* Left Info */}
                <div className="space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-bold text-stone-500">
                      #{b.booking_ref}
                    </span>
                    {getStatusBadge(b.status)}
                  </div>

                  <h3 className="font-heading text-lg font-bold text-black">
                    {b.space_title}
                  </h3>
                  <p className="text-xs text-stone-600">
                    {b.space_address || b.space_locality}, {b.space_city}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs text-stone-700">
                    <div>
                      <span className="text-[10px] font-mono text-stone-500 uppercase block">Vehicle</span>
                      <span className="font-medium text-black">{b.car_model}</span>
                      <span className="block text-[11px] font-mono text-stone-500">{b.car_reg_number}</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-stone-500 uppercase block">Schedule</span>
                      <span className="text-black font-medium">{new Date(b.start_time).toLocaleDateString()}</span>
                      <span className="block text-[11px] text-stone-500">
                        {b.duration_value} {b.duration_type}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-stone-500 uppercase block">Owner</span>
                      <span className="font-medium text-black">{b.owner_name}</span>
                      <span className="block text-[11px] text-stone-500">{b.owner_phone}</span>
                    </div>
                  </div>

                  {b.rejection_reason && (
                    <div className="mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      Decline reason: {b.rejection_reason}
                    </div>
                  )}
                </div>

                {/* Right: Pricing and Status Action */}
                <div className="flex flex-col md:items-end justify-between border-t md:border-t-0 border-amber-100 pt-4 md:pt-0">
                  <div className="md:text-right mb-4">
                    <span className="text-[10px] font-mono text-stone-500 uppercase block">Amount</span>
                    <span className="font-heading text-2xl font-bold text-black">
                      ₹{parseFloat(b.total_amount).toFixed(2)}
                    </span>
                  </div>

                  {/* CRITICAL REQUIREMENT: Payment ONLY after booking approval */}
                  {b.status === 'approved' && (
                    <Link
                      to={`/checkout/${b.id}`}
                      className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-heading font-bold text-xs transition-all shadow-md hover:scale-105"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Proceed to Demo Payment</span>
                    </Link>
                  )}

                  {b.status === 'confirmed' && b.transaction_ref && (
                    <Link
                      to={`/receipt/${b.transaction_ref}`}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-black hover:bg-stone-800 text-white text-xs font-semibold transition-all shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5 text-white" />
                      <span>View Printable Receipt</span>
                    </Link>
                  )}

                  {b.status === 'pending' && (
                    <span className="text-xs text-amber-700 font-mono italic">
                      Awaiting owner review
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
