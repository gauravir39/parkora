import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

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
    <div className="w-full min-h-screen bg-transparent flex items-center justify-center px-4 py-32 relative overflow-hidden text-black">
      {/* Background radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-white/95 border border-amber-300 p-8 sm:p-10 rounded-3xl shadow-2xl backdrop-blur-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 border border-amber-400 flex items-center justify-center mx-auto mb-4 text-white shadow-md">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M7 21V4h7a4.5 4.5 0 0 1 0 9H7" />
            </svg>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-black tracking-tight">
            Welcome to Parkora
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-stone-600">
            Park smarter. Live freely. Sign in to your dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="driver@parkora.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3.5 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-semibold text-sm transition-all duration-300 shadow-md flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div className="mt-8 pt-6 border-t border-amber-200">
          <span className="block text-[11px] font-mono text-stone-500 uppercase text-center mb-3">
            One-Click Demo Evaluator Credentials
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={fillCarOwnerDemo}
              className="px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] text-stone-800 font-medium transition-all text-center"
            >
              🚗 Fill Car Owner
            </button>
            <button
              type="button"
              onClick={fillSpaceOwnerDemo}
              className="px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] text-stone-800 font-medium transition-all text-center"
            >
              🏢 Fill Space Owner
            </button>
          </div>
        </div>

        {/* Register footer link */}
        <p className="mt-6 text-center text-xs text-stone-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-amber-800 hover:underline font-bold">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
