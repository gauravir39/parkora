import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight, Car, Building2 } from 'lucide-react';
import { RealLogoIcon } from '../components/RealIcons';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = new URLSearchParams(location.search).get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.user.role === 'space_owner') {
        navigate('/dashboard/owner');
      } else {
        navigate(redirectPath === '/' ? '/dashboard/car-owner' : `/${redirectPath}`);
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  // Demo autofill credentials for easy testing
  const fillCarOwnerDemo = () => {
    setEmail('carowner@parkora.com');
    setPassword('password123');
  };

  const fillSpaceOwnerDemo = () => {
    setEmail('spaceowner@parkora.com');
    setPassword('password123');
  };

  return (
    <div className="w-full min-h-screen bg-transparent flex items-center justify-center px-4 py-32 relative overflow-hidden text-[#111113] dark:text-white">
      {/* Background radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#FEF3C7]/45 dark:bg-[#FACC15]/[0.05] rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] p-8 sm:p-10 rounded-3xl shadow-[0_20px_50px_rgba(17,17,19,0.08)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <RealLogoIcon className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111113] dark:text-white tracking-tight">
            Welcome to Parkora
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#57534E] dark:text-zinc-400 font-sans">
            Sign in to access your dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-sans">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A8A29E] dark:text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="driver@parkora.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A8A29E] dark:text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none transition-all font-sans"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-sweep w-full mt-2 py-3.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] hover:bg-[#27272A] dark:hover:bg-[#FDE047] font-btn font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div className="mt-8 pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08]">
          <span className="block text-[11px] font-nav font-semibold text-[#57534E] dark:text-zinc-400 uppercase tracking-wider text-center mb-3">
            Quick Demo Access
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={fillCarOwnerDemo}
              className="px-3 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06] border border-[#E7E5E0] dark:border-white/[0.10] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/50 text-xs text-[#111113] dark:text-white font-btn font-semibold transition-all flex items-center justify-center space-x-1.5"
            >
              <Car className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FACC15]" />
              <span>Car Owner</span>
            </button>
            <button
              type="button"
              onClick={fillSpaceOwnerDemo}
              className="px-3 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06] border border-[#E7E5E0] dark:border-white/[0.10] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/50 text-xs text-[#111113] dark:text-white font-btn font-semibold transition-all flex items-center justify-center space-x-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FACC15]" />
              <span>Space Owner</span>
            </button>
          </div>
        </div>

        {/* Register footer link */}
        <p className="mt-6 text-center text-xs text-[#57534E] dark:text-zinc-400 font-sans">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-[#B45309] dark:text-[#FACC15] hover:underline font-semibold">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
