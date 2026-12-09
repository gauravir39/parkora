import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Building, ArrowRight } from 'lucide-react';
import { RealLogoIcon } from '../components/RealIcons';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(() =>
    searchParams.get('role') === 'space_owner' ? 'space_owner' : 'car_owner'
  ); // 'car_owner' | 'space_owner'
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      const { confirm_password, ...payload } = formData;
      await register({ ...payload, role });
      if (role === 'space_owner') {
        navigate('/list-space');
      } else {
        navigate('/find-parking');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent flex items-center justify-center px-4 py-32 relative overflow-hidden text-[#111113] dark:text-white">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#FEF3C7]/45 dark:bg-[#FACC15]/[0.05] rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] p-8 sm:p-10 rounded-3xl shadow-[0_20px_50px_rgba(17,17,19,0.08)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <RealLogoIcon className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111113] dark:text-white tracking-tight">
            Create Your Account
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-zinc-400 font-sans">
            Book verified bays or monetise your parking spot.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex rounded-full bg-[#F3EFE6] dark:bg-[#09090B] p-1.5 border border-[#E7E5E0] dark:border-white/[0.08] mb-6 font-nav">
          <button
            type="button"
            onClick={() => setRole('car_owner')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-full text-xs font-btn font-semibold transition-all ${role === 'car_owner'
              ? 'bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] shadow-sm'
              : 'text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white'
              }`}
          >
            <Car className="w-4 h-4" />
            <span>I need Parking</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('space_owner')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-full text-xs font-btn font-semibold transition-all ${role === 'space_owner'
              ? 'bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] shadow-sm'
              : 'text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white'
              }`}
          >
            <Building className="w-4 h-4" />
            <span>I own a Space</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-sans">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
              Full Name
            </label>
            <input
              id="register-name"
              name="full_name"
              type="text"
              autoComplete="name"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="e.g. Arjun Verma"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="register-email" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
              />
            </div>
            <div>
              <label htmlFor="register-phone" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                Phone Number
              </label>
              <input
                id="register-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="register-password" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                Password
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
              />
            </div>
            <div>
              <label htmlFor="register-confirm-password" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.confirm_password}
                onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                placeholder="Re-enter password"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-sweep w-full mt-4 py-3.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] hover:bg-[#27272A] dark:hover:bg-[#FDE047] font-btn font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Registering...' : `Register as ${role === 'car_owner' ? 'Car Owner' : 'Space Owner'}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#57534E] dark:text-zinc-400 font-sans">
          Already have an account?{' '}
          <Link to="/login" className="text-[#B45309] dark:text-[#FACC15] hover:underline font-semibold">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}
