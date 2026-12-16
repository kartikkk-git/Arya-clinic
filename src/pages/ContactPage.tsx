import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, ExternalLink } from 'lucide-react';
import { createInquiryInFirestore } from '../data/firestoreService';
import { ClinicSettings, ContactInquiry } from '../types';

interface ContactPageProps {
  clinicSettings: ClinicSettings;
}

export function ContactPage({ clinicSettings }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Consultation Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState<ContactInquiry | null>(null);

  const delta = 0.025;
  const bbox = [
    (clinicSettings.mapLng - delta).toFixed(5),
    (clinicSettings.mapLat - delta * 0.7).toFixed(5),
    (clinicSettings.mapLng + delta).toFixed(5),
    (clinicSettings.mapLat + delta * 0.7).toFixed(5),
  ].join('%2C');

  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${clinicSettings.mapLat}%2C${clinicSettings.mapLng}`;
  const osmDirectUrl = `https://www.openstreetmap.org/?mlat=${clinicSettings.mapLat}&mlon=${clinicSettings.mapLng}#map=${clinicSettings.mapZoom}/${clinicSettings.mapLat}/${clinicSettings.mapLng}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setError('Please enter a brief message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createInquiryInFirestore({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || 'Not provided',
        subject,
        message: message.trim(),
      });

      setSubmittedInquiry(saved);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setError('Unable to send your inquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Page Heading */}
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-teal-800 mb-2">Contact &amp; Inquiries</p>
          <h1
            className="font-bold tracking-tight text-slate-900 leading-tight mb-3"
            style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.9rem)' }}
          >
            Reach {clinicSettings.clinicName}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Have a question regarding dermatology consultations, laser session preparation, or
            confidential appointments? Send a message directly to the clinic desk below.
          </p>
        </div>

        {/* Contact Grid: Form + Clinic Address & Reception Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Send a Clinic Inquiry</h2>
            <p className="text-sm text-slate-600 mb-6">
              Messages submitted here are delivered securely to the clinic administrator.
            </p>

            {submittedInquiry ? (
              <div className="p-6 rounded-xl bg-teal-50/70 border border-teal-200 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Inquiry received by the clinic desk
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Reference{' '}
                      <span className="font-[family-name:var(--font-mono)] font-medium text-slate-900">
                        {submittedInquiry.inquiryRef}
                      </span>{' '}
                      has been recorded under &ldquo;{submittedInquiry.subject}&rdquo;. Our
                      reception team will review your message promptly.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedInquiry(null)}
                  className="px-4 py-2 text-sm font-semibold text-teal-800 bg-white border border-teal-200 hover:bg-teal-50 rounded-lg"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 font-medium"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inq-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Your Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      required
                      maxLength={150}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inq-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Contact Number (Optional)
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Your preferred phone number"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Inquiry Topic
                    </label>
                    <select
                      id="inq-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    >
                      <option value="General Consultation Inquiry">General Consultation Inquiry</option>
                      <option value="Skin & Hair Treatment Question">Skin &amp; Hair Treatment Question</option>
                      <option value="Cosmetic & Laser Procedure Info">Cosmetic &amp; Laser Procedure Info</option>
                      <option value="Confidential Venereal Care Inquiry">Confidential Venereal Care Inquiry</option>
                      <option value="Appointment Rescheduling Help">Appointment Rescheduling Help</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="inq-message" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="inq-message"
                    rows={4}
                    required
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your question or request for the clinic team..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Submit Inquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Clinic Address & OPD Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-5">
              <h2 className="text-lg font-bold text-slate-900">Clinic Desk &amp; Address</h2>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">{clinicSettings.locationLabel}</p>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {clinicSettings.addressLine}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
                <Phone className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">Reception Desk</p>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {clinicSettings.receptionContact}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
                <Mail className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">Clinic Correspondence</p>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {clinicSettings.clinicEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
                <Clock className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div className="text-sm space-y-1">
                  <p className="font-semibold text-slate-900">OPD Consultation Hours</p>
                  <p className="text-slate-600">Morning: {clinicSettings.opdMorningHours}</p>
                  <p className="text-slate-600">Evening: {clinicSettings.opdEveningHours}</p>
                  <p className="text-slate-500 text-xs pt-0.5">{clinicSettings.closedDay}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Map Embed Section */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Interactive Clinic Map</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pan or zoom the interactive map below to explore surrounding landmarks and clinic access.
              </p>
            </div>
            <a
              href={osmDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0"
            >
              <span>Open Larger Map</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="w-full h-[380px] bg-slate-100">
            <iframe
              title="Interactive Clinic Location Map"
              src={osmEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
