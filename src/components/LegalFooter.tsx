import { useState } from 'react';
import { X, ShieldCheck, FileText, Info, Mail } from 'lucide-react';

type LegalDoc = 'about' | 'privacy' | 'terms' | 'contact';

export function LegalFooter() {
  const [openDoc, setOpenDoc] = useState<LegalDoc | null>(null);

  const year = new Date().getFullYear();

  return (
    <>
      <footer className="mt-10 pt-6 pb-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div>
          © {year} TypeNova · Free interactive typing tutor
        </div>

        <nav aria-label="Site information" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => setOpenDoc('about')}
            className="hover:text-[#101828] dark:hover:text-white transition-colors"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => setOpenDoc('privacy')}
            className="hover:text-[#101828] dark:hover:text-white transition-colors"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setOpenDoc('terms')}
            className="hover:text-[#101828] dark:hover:text-white transition-colors"
          >
            Terms of Service
          </button>
          <button
            type="button"
            onClick={() => setOpenDoc('contact')}
            className="hover:text-[#101828] dark:hover:text-white transition-colors"
          >
            Contact
          </button>
        </nav>
      </footer>

      {openDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div
            className="fixed inset-0 bg-[#101828]/50 backdrop-blur-xs"
            onClick={() => setOpenDoc(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[82vh] rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-pop-in">
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                {openDoc === 'about' && <Info className="w-4 h-4 text-[#7657F6]" />}
                {openDoc === 'privacy' && <ShieldCheck className="w-4 h-4 text-[#22C55E]" />}
                {openDoc === 'terms' && <FileText className="w-4 h-4 text-[#4385F5]" />}
                {openDoc === 'contact' && <Mail className="w-4 h-4 text-[#7657F6]" />}
                <h2 id="legal-modal-title" className="text-base font-display font-bold text-[#101828] dark:text-white">
                  {openDoc === 'about' && 'About TypeNova'}
                  {openDoc === 'privacy' && 'Privacy Policy'}
                  {openDoc === 'terms' && 'Terms of Service'}
                  {openDoc === 'contact' && 'Contact TypeNova'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                aria-label="Close dialog"
                className="p-2 rounded-xl text-slate-400 hover:text-[#101828] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {openDoc === 'about' && (
                <>
                  <p>
                    <strong>TypeNova</strong> is a free, browser-based educational typing tutor built to take learners from absolute beginner touch-typing basics to fluent, high-accuracy professional speed.
                  </p>
                  <p>
                    Our platform provides an 8-level guided curriculum, live interactive QWERTY keyboard with hand-position instructions, timed speed tests, focused practice drills, typing games, and personal progress analytics.
                  </p>
                  <p>
                    All core typing tools remain free to use without mandatory registration or paid subscriptions.
                  </p>
                </>
              )}

              {openDoc === 'privacy' && (
                <>
                  <p className="text-xs text-slate-400">Last updated: December 2026</p>
                  <h3 className="font-semibold text-[#101828] dark:text-white">1. Local Browser Storage</h3>
                  <p>
                    TypeNova stores your usernames, lesson completions, test scores, achievements, and preferences directly inside your browser using <code>localStorage</code>. You can export or delete this data anytime from Settings.
                  </p>
                  <h3 className="font-semibold text-[#101828] dark:text-white">2. Advertising &amp; Cookies</h3>
                  <p>
                    When advertising is enabled after publisher approval, TypeNova may display advertisements served by third-party vendors, including Google AdSense. Google uses cookies to serve ads based on a visitor&apos;s prior visits to this website or other websites.
                  </p>
                  <p>
                    Google&apos;s use of advertising cookies enables it and its partners to serve relevant ads. You may opt out of personalized advertising by visiting{' '}
                    <a
                      href="https://adssettings.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7657F6] underline"
                    >
                      Google Ads Settings
                    </a>{' '}
                    or{' '}
                    <a
                      href="https://www.aboutads.info"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7657F6] underline"
                    >
                      aboutads.info
                    </a>.
                  </p>
                  <h3 className="font-semibold text-[#101828] dark:text-white">3. Optional AI Coach</h3>
                  <p>
                    If the optional Typing Coach feature is used, only the question you type and aggregated summary statistics (such as WPM, accuracy, and tricky keys) are sent to generate coaching feedback. Personal notes or unrelated browser data are never transmitted.
                  </p>
                </>
              )}

              {openDoc === 'terms' && (
                <>
                  <p className="text-xs text-slate-400">Last updated: December 2026</p>
                  <h3 className="font-semibold text-[#101828] dark:text-white">1. Free Educational Use</h3>
                  <p>
                    TypeNova is provided &ldquo;as is&rdquo; for personal, classroom, and workplace typing practice. Core lessons, tests, drills, and games are offered free of charge.
                  </p>
                  <h3 className="font-semibold text-[#101828] dark:text-white">2. User Responsibilities</h3>
                  <p>
                    Do not misuse the service, attempt to interfere with website availability, or engage in invalid interactions with advertisements. Local browser backups are the user&apos;s responsibility to retain.
                  </p>
                  <h3 className="font-semibold text-[#101828] dark:text-white">3. Updates</h3>
                  <p>
                    We may update lessons, features, and these terms periodically to keep TypeNova accurate, fast, and helpful.
                  </p>
                </>
              )}

              {openDoc === 'contact' && (
                <>
                  <p>
                    Have feedback, found a bug, or want to suggest a new lesson or typing drill for TypeNova? We welcome suggestions from learners, teachers, and parents.
                  </p>
                  <p>
                    Website:{' '}
                    <a
                      href="https://typenova-blue.vercel.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7657F6] underline"
                    >
                      https://typenova-blue.vercel.app/
                    </a>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Before submitting your site for Google AdSense review, consider adding your preferred support email address here so visitors and reviewers can reach you directly.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
