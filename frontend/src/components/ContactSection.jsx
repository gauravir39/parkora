import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2, Building, Car, ArrowRight } from 'lucide-react';
import { RealMailIcon, RealPhoneIcon } from './RealIcons';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ContactSection() {
  const { isAuthenticated, isSpaceOwner } = useAuth();
  const [category, setCategory] = useState('car_owner'); // 'car_owner' | 'apartment_owner'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.submitEnquiry({ ...formData, category });
      setSuccessMsg(res.message || 'Your enquiry has been submitted. Our team will contact you shortly.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact-section" className="py-28 bg-gradient-to-b from-[#EBF5FB]/70 via-white to-[#F0F7FD]/80 relative overflow-hidden">
      {/* Minimal sky blue ambient blooms */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#BAE6FD]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#E0F2FE]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Contact Context */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FF5915]/30 bg-[#FF5915]/10 text-[#FF5915] font-nav text-xs font-semibold tracking-wider uppercase mb-4">
              <span>GET IN TOUCH</span>
            </div>
            {/* Main Heading: Space Grotesk (700) */}
            <h2 className="font-heading text-4xl sm:text-5xl font-bold text-[#080808] tracking-tight">
              Connect with
              <br />
              <span className="text-[#FF5915]">the Parkora team.</span>
            </h2>
            {/* Body: Manrope */}
            <p className="mt-6 text-base text-[#272A32] font-sans leading-relaxed">
              Have questions regarding our residential verification process, RWA society agreements, or EV charging compatibility? We're here to assist.
            </p>

            <div className="mt-10 space-y-4">
              <div className="flex items-center space-x-3.5 text-sm text-[#272A32] font-sans">
                <div className="w-10 h-10 rounded-xl bg-[#F0F7FD] border border-[#BAE6FD]/70 flex items-center justify-center shadow-xs">
                  <RealMailIcon className="w-5 h-5" />
                </div>
                <span>support@parkora.example</span>
              </div>
              <div className="flex items-center space-x-3.5 text-sm text-[#272A32] font-sans">
                <div className="w-10 h-10 rounded-xl bg-[#F0F7FD] border border-[#BAE6FD]/70 flex items-center justify-center shadow-xs">
                  <RealPhoneIcon className="w-5 h-5" />
                </div>
                <span>+91 (080) 4120-7790</span>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Category Enquiry Form - Clean Booking Surface */}
          <div className="lg:col-span-7 bg-white border border-[#D0E7F9]/80 p-8 sm:p-10 rounded-3xl shadow-[0_8px_30px_rgba(8,8,8,0.06)]">
            {/* Category Selector Tabs - Navigation and Buttons: Inter */}
            <div className="flex rounded-full bg-[#F0F7FD] p-1.5 border border-[#BAE6FD]/60 mb-8 font-nav">
              <button
                type="button"
                onClick={() => setCategory('car_owner')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-full text-sm font-btn font-semibold transition-all ${category === 'car_owner'
                  ? 'bg-[#080808] text-white shadow-sm'
                  : 'text-[#272A32] hover:text-[#080808]'
                  }`}
              >
                <Car className="w-4 h-4" />
                <span>Car Owner Enquiry</span>
              </button>
              <button
                type="button"
                onClick={() => setCategory('apartment_owner')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-full text-sm font-btn font-semibold transition-all ${category === 'apartment_owner'
                  ? 'bg-[#080808] text-white shadow-sm'
                  : 'text-[#272A32] hover:text-[#080808]'
                  }`}
              >
                <Building className="w-4 h-4" />
                <span>Apartment Owner Enquiry</span>
              </button>
            </div>

            {category === 'apartment_owner' && (
              <div className="mb-6 p-4 rounded-2xl bg-[#F0F7FD] border border-[#BAE6FD]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#272A32] font-sans">
                  {isAuthenticated && isSpaceOwner
                    ? 'Your apartment owner account is active. You can list your parking space now.'
                    : 'Want to list a parking bay? Register as an apartment owner first.'}
                </p>
                <Link
                  to={isAuthenticated && isSpaceOwner ? '/list-space' : '/register?role=space_owner'}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#080808] hover:bg-[#272A32] text-white font-btn font-semibold text-xs whitespace-nowrap transition-colors self-start sm:self-auto"
                >
                  <span>{isAuthenticated && isSpaceOwner ? 'List Your Space' : 'Register to List Space'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
                {category === 'apartment_owner' && (
                  <Link
                    to={isAuthenticated && isSpaceOwner ? '/list-space' : '/register?role=space_owner'}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#080808] text-white font-btn font-semibold text-xs whitespace-nowrap"
                  >
                    <span>{isAuthenticated && isSpaceOwner ? 'List Your Space' : 'Register & List Space'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-sans">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#272A32] mb-2">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Arjun Verma"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FBFE] border border-[#D0E7F9] text-[#080808] placeholder-[#272A32]/45 focus:bg-white focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#272A32] mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="arjun@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FBFE] border border-[#D0E7F9] text-[#080808] placeholder-[#272A32]/45 focus:bg-white focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#272A32] mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FBFE] border border-[#D0E7F9] text-[#080808] placeholder-[#272A32]/45 focus:bg-white focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#272A32] mb-2">Subject</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder={
                      category === 'car_owner'
                        ? 'e.g. Monthly parking pass in Indiranagar'
                        : 'e.g. Listing 2 slots in apartment society'
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FBFE] border border-[#D0E7F9] text-[#080808] placeholder-[#272A32]/45 focus:bg-white focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#272A32] mb-2">Message</label>
                <textarea
                  rows="4"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={
                    category === 'car_owner'
                      ? 'Tell us your preferred locality, duration, and vehicle model...'
                      : 'Provide details about your apartment complex, parking floor, and availability schedule...'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#F8FBFE] border border-[#D0E7F9] text-[#080808] placeholder-[#272A32]/45 focus:bg-white focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] focus:outline-none text-sm transition-all resize-none font-sans"
                />
              </div>

              {/* Navigation and Buttons: Inter */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#080808] hover:bg-[#272A32] text-white font-btn font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg active:scale-[0.99] flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>{submitting ? 'Submitting...' : 'Send Message'}</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
