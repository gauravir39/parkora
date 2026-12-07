import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Building, User, Mail, Phone, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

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
      const res = await register({ ...formData, role });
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
    <div className="w-full min-h-screen bg-transparent flex items-center justify-center px-4 py-32 relative overflow-hidden text-black">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg bg-white/95 border border-amber-300 p-8 sm:p-10 rounded-3xl shadow-2xl backdrop-blur-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 border border-amber-400 flex items-center justify-center mx-auto mb-4 text-white shadow-md">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M7 21V4h7a4.5 4.5 0 0 1 0 9H7" />
            </svg>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-black tracking-tight">
            Create Your Account
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-stone-600">
            Join the premier residential parking rental marketplace.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex rounded-xl bg-amber-50 p-1 border border-amber-200 mb-6">
          <button
            type="button"
            onClick={() => setRole('car_owner')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg text-xs font-heading font-semibold transition-all ${role === 'car_owner'
              ? 'bg-black text-white shadow-md'
              : 'text-stone-700 hover:text-black'
              }`}
          >
            <Car className="w-4 h-4" />
            <span>I am a Car Owner</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('space_owner')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg text-xs font-heading font-semibold transition-all ${role === 'space_owner'
              ? 'bg-black text-white shadow-md'
              : 'text-stone-700 hover:text-black'
              }`}
          >
            <Building className="w-4 h-4" />
            <span>I own a Parking Space</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
              Full Name
            </label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="e.g. Arjun Verma"
              className="w-full px-4 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                Password
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={formData.confirm_password}
                onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                placeholder="Re-enter password"
                className="w-full px-4 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-4 py-3.5 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-semibold text-sm transition-all duration-300 shadow-md flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Registering...' : `Register as ${role === 'car_owner' ? 'Car Owner' : 'Space Owner'}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-600">
          Already have an account?{' '}
          <Link to="/login" className="text-amber-800 hover:underline font-bold">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}
