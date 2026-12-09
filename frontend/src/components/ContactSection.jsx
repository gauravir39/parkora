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
    <section id="contact-section" className="w-full min-h-screen flex items-center py-28 lg:py-32 bg-[#FAF9F5] dark:bg-[#09090B] relative overflow-hidden transition-colors duration-300">
      {/* Centered soft warm-gold ambient pool */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_620px_420px_at_25%_50%,rgba(245,158,11,0.08),transparent_72%)] dark:bg-[radial-gradient(ellipse_620px_420px_at_25%_50%,rgba(245,158,11,0.06),transparent_72%)]" />

      <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Contact Context */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-nav text-xs font-semibold tracking-wider uppercase mb-5">
              <span>GET IN TOUCH</span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#111113] dark:text-white tracking-tight leading-[1.08]">
              Connect with
              <br />
              <span className="text-[#D97706] dark:text-[#FACC15]">the Parkora team.</span>
            </h2>
            <p className="mt-6 text-base sm:text-lg text-[#57534E] dark:text-zinc-400 font-sans leading-relaxed max-w-md">
              Questions on bay verification, RWA society rules, or EV slots? Write to us.
            </p>

            <div className="mt-10 space-y-4">
              <div className="flex items-center space-x-3.5 text-sm text-[#57534E] dark:text-zinc-300 font-sans">
                <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] dark:bg-[#121216] border border-[#FDE68A] dark:border-white/[0.10] flex items-center justify-center shadow-sm">
                  <RealMailIcon className="w-5 h-5" />
                </div>
                <span>support@parkora.example</span>
              </div>
              <div className="flex items-center space-x-3.5 text-sm text-[#57534E] dark:text-zinc-300 font-sans">
                <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] dark:bg-[#121216] border border-[#FDE68A] dark:border-white/[0.10] flex items-center justify-center shadow-sm">
                  <RealPhoneIcon className="w-5 h-5" />
                </div>
                <span>+91 (080) 4120-7790</span>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Category Enquiry Form */}
          <div className="lg:col-span-7 bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] p-8 sm:p-10 rounded-3xl shadow-[0_12px_36px_rgba(17,17,19,0.06)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            {/* Category Selector Tabs */}
            <div className="flex rounded-full bg-[#F3EFE6] dark:bg-[#09090B] p-1.5 border border-[#E7E5E0] dark:border-white/[0.08] mb-8 font-nav">
              <button
                type="button"
                onClick={() => setCategory('car_owner')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-full text-sm font-btn font-semibold transition-all ${category === 'car_owner'
                  ? 'bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] shadow-sm'
                  : 'text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white'
                  }`}
              >
                <Car className="w-4 h-4" />
                <span>Car Owner</span>
              </button>
              <button
                type="button"
                onClick={() => setCategory('apartment_owner')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-full text-sm font-btn font-semibold transition-all ${category === 'apartment_owner'
                  ? 'bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] shadow-sm'
                  : 'text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white'
                  }`}
              >
                <Building className="w-4 h-4" />
                <span>Apartment Owner</span>
              </button>
            </div>

            {category === 'apartment_owner' && (
              <div className="mb-6 p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#111113] dark:text-zinc-200 font-sans">
                  {isAuthenticated && isSpaceOwner
                    ? 'Your apartment owner account is ready.'
                    : 'Register as an apartment owner to list your bay.'}
                </p>
                <Link
                  to={isAuthenticated && isSpaceOwner ? '/list-space' : '/register?role=space_owner'}
                  className="btn-sweep inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#111113] dark:bg-[#FACC15] hover:bg-[#27272A] dark:hover:bg-[#FDE047] text-[#FACC15] dark:text-[#111113] font-btn font-semibold text-xs whitespace-nowrap transition-colors self-start sm:self-auto"
                >
                  <span>{isAuthenticated && isSpaceOwner ? 'List Your Space' : 'Register Host'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{successMsg}</span>
                </div>
                {category === 'apartment_owner' && (
                  <Link
                    to={isAuthenticated && isSpaceOwner ? '/list-space' : '/register?role=space_owner'}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] font-btn font-semibold text-xs whitespace-nowrap"
                  >
                    <span>{isAuthenticated && isSpaceOwner ? 'List Your Space' : 'Register & List'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm font-sans">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-2">Your Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Arjun Verma"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-2">Email Address</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="arjun@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-2">Phone Number</label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-2">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder={
                      category === 'car_owner'
                        ? 'e.g. Monthly pass in Indiranagar'
                        : 'e.g. Listing 2 society slots'
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none text-sm transition-all font-sans"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-2">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={
                    category === 'car_owner'
                      ? 'Preferred locality, dates, and car model...'
                      : 'Apartment complex, parking floor, and schedule...'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none text-sm transition-all resize-none font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-sweep w-full py-4 rounded-full bg-[#111113] dark:bg-[#FACC15] hover:bg-[#27272A] dark:hover:bg-[#FDE047] text-[#FACC15] dark:text-[#111113] font-btn font-semibold text-sm sm:text-base transition-all duration-300 shadow-md hover:shadow-[0_14px_32px_rgba(17,17,19,0.22)] dark:hover:shadow-[0_14px_32px_rgba(250,204,21,0.28)] active:scale-[0.99] flex items-center justify-center space-x-2 disabled:opacity-50"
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
