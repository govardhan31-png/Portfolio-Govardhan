import { useState } from 'react';
import {
  EMAIL_ADDRESS,
  LOCATION_TEXT,
  PHONE_DISPLAY,
  PHONE_TEL,
  SOCIAL_LINKS,
  WHATSAPP_URL,
} from '../data/portfolioData';
import {
  InstagramIcon,
  LinkedInIcon,
  GitHubIcon,
  MailIcon,
  WhatsAppIcon,
} from './Icons';

export default function Contact() {
  const [legalModal, setLegalModal] = useState(null);

  return (
    <section
      id="contact"
      className="relative bg-[#050505] pt-24 md:pt-32 pb-10 px-6 md:px-12 overflow-hidden"
    >
      {/* Swirling Fluid Video Background */}
      <video
        src="/assets/contact_bg.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050505] via-[#050505]/45 to-[#050505]/95"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.06] backdrop-blur-md px-3.5 py-1.5 text-[10px] md:text-[11px] uppercase tracking-[0.26em] text-gray-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>AVAILABLE FOR WORK</span>
            </div>

            <h2 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-7 leading-[0.95] heading-gradient">
              Get in touch
            </h2>

            <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-lg">
              Open for internships, engineering collaborations, and projects across Electrical &amp;
              Electronics, Embedded Systems, IoT, and Software Development. WhatsApp gets the
              fastest reply.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs md:text-sm font-medium shadow-lg shadow-black/30 transition-colors"
              >
                <span>Message on WhatsApp</span>
                <WhatsAppIcon className="w-4 h-4" />
              </a>

              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full border border-white/25 hover:border-white hover:bg-white/10 text-white text-xs md:text-sm font-medium backdrop-blur-md transition-colors"
              >
                <span>Send an email</span>
                <MailIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Column Details Card */}
          <div className="lg:col-span-6">
            <div className="border border-white/10 bg-white/[0.03] backdrop-blur-md rounded-2xl md:rounded-3xl divide-y divide-white/[0.08]">
              <div className="p-6 md:px-8 md:py-6">
                <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-gray-500 mb-1.5">
                  EMAIL
                </div>
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="text-sm sm:text-base text-white hover:text-[var(--accent)] transition-colors break-all"
                >
                  {EMAIL_ADDRESS}
                </a>
              </div>

              <div className="p-6 md:px-8 md:py-6">
                <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-gray-500 mb-1.5">
                  PHONE
                </div>
                <a
                  href={PHONE_TEL}
                  className="text-sm sm:text-base text-white hover:text-[var(--accent)] transition-colors"
                >
                  {PHONE_DISPLAY}
                </a>
              </div>

              <div className="p-6 md:px-8 md:py-6">
                <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-gray-500 mb-1.5">
                  BASED IN
                </div>
                <p className="text-sm sm:text-base text-white">{LOCATION_TEXT}</p>
              </div>

              <div className="p-6 md:px-8 md:py-6">
                <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-gray-500 mb-3">
                  ELSEWHERE
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white hover:text-black text-white flex items-center justify-center transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white hover:text-black text-white flex items-center justify-center transition-colors"
                  >
                    <LinkedInIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white hover:text-black text-white flex items-center justify-center transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 md:mt-24 border-t border-white/10 pt-6 text-xs text-gray-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p>© 2026 Govardhan B. All rights reserved.</p>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            <a href="#home" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#service" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#project" className="hover:text-white transition-colors">
              Projects
            </a>
            <span aria-hidden="true" className="h-3 w-[1px] bg-white/15 hidden sm:inline-block" />
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms
            </button>
          </nav>
        </footer>
      </div>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
          onClick={() => setLegalModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-2xl border border-white/15 bg-[#0a0a0c] p-6 md:p-8 space-y-4"
          >
            <h3 className="text-xl font-bold text-white uppercase tracking-tight">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms'}
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              {legalModal === 'privacy'
                ? 'This portfolio site does not collect personal tracking data or sell user information. Direct inquiries via WhatsApp or email are used solely to respond to your message.'
                : 'All projects, UI components, and case studies showcased on this portfolio are provided for demonstration and client inquiry purposes.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="px-5 py-2 rounded-full bg-[var(--accent)] text-black text-xs font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
