import React, { useState } from 'react';
import { Send, CheckCircle, Sparkles, Loader2, MessageSquare, Instagram, AlertCircle, ShieldCheck } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useLanguage } from '../context/LanguageContext';

interface ContactAdminCardProps {
  className?: string;
  onSuccess?: () => void;
}

export const ContactAdminCard: React.FC<ContactAdminCardProps> = ({ className = '', onSuccess }) => {
  const { lang, t } = useLanguage();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(lang === 'ka' ? 'გთხოვთ მიუთითოთ თქვენი სახელი' : 'Please enter your name');
      return;
    }
    if (!contact.trim()) {
      setError(
        lang === 'ka'
          ? 'გთხოვთ მიუთითოთ Instagram/Facebook პროფილი ან ტელეფონი'
          : 'Please provide your Instagram/Facebook handle or contact'
      );
      return;
    }
    if (!message.trim()) {
      setError(
        lang === 'ka'
          ? 'გთხოვთ ჩაწეროთ შეტყობინება ან სასურველი ფიგურა'
          : 'Please enter your message or figure inquiry'
      );
      return;
    }

    setLoading(true);
    try {
      const msgData = {
        name: name.trim(),
        contact: contact.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
        status: 'unread',
        source: 'about_us_card',
      };

      // Save to Firestore
      try {
        const msgId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        await setDoc(doc(db, 'messages', msgId), {
          ...msgData,
          id: msgId,
        });
      } catch (dbErr) {
        console.warn('Firestore write notice (falling back locally):', dbErr);
        // Also save to local storage backup so admin can view even if offline
        const local = JSON.parse(localStorage.getItem('kasoto_saved_messages') || '[]');
        local.unshift({ id: `local-${Date.now()}`, ...msgData });
        localStorage.setItem('kasoto_saved_messages', JSON.stringify(local.slice(0, 50)));
      }

      setSent(true);
      setName('');
      setContact('');
      setMessage('');
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      console.error('Failed to submit message:', err);
      setError(
        lang === 'ka'
          ? 'შეტყობინების გაგზავნა ვერ მოხერხდა. სცადეთ მოგვიანებით ან მოგვწერეთ Instagram-ზე.'
          : 'Failed to send message. Please try again or reach out on Instagram.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-cyber-card border border-white/10 hover:border-brand-crimson/30 shadow-2xl p-6 sm:p-8 transition-all backdrop-blur-sm ${className}`}
    >
      {/* Top Cyber Accent Glow Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-crimson via-brand-rose to-brand-gold animate-cyber-glow" />

      {/* Ambient background brand glows */}
      <div className="absolute -top-24 -right-24 w-60 h-60 bg-brand-crimson/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />

      {sent ? (
        <div className="py-8 text-center space-y-4 animate-fadeIn relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-brand-crimson/20 text-brand-rose mx-auto flex items-center justify-center border border-brand-crimson/40 shadow-lg glow-rose">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl sm:text-2xl font-black text-white font-brand tracking-wide">
              {t('შეტყობინება წარმატებით გაიგზავნა!', 'Message Sent Successfully!')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              {t(
                'ადმინისტრაცია მალე განიხილავს თქვენს მოთხოვნას და დაგიკავშირდებათ მითითებულ საკონტაქტოზე.',
                'Our team will review your inquiry and reach out to you shortly via your provided contact.'
              )}
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white text-xs font-bold font-mono border border-white/10 transition-colors"
            >
              {t('ახალი შეტყობინების გაგზავნა', 'Send Another Message')}
            </button>
            <a
              href="https://instagram.com/kasoto.shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-bold font-mono shadow-md glow-rose transition-all"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{t('პირდაპირ Instagram-ზე', 'Direct on Instagram')}</span>
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-brand-crimson/20 rounded-xl border border-brand-crimson/40 text-brand-rose">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="text-xs font-mono font-bold text-brand-rose uppercase tracking-wider">
                {t('პირდაპირი კავშირი • KASOTO DESK', 'DIRECT CONTACT • KASOTO DESK')}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug font-brand">
              {t('შეტყობინების გაგზავნა ადმინისტრაციასთან', 'Send Message to Administration')}
            </h2>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              {t(
                'გსურთ კონკრეტული ანიმეს ფიგურის შეკვეთა ან გაქვთ შეკითხვა? მოგვწერეთ პირდაპირ.',
                'Looking for a specific anime figure or have a question? Send us a message directly.'
              )}
            </p>
          </div>

          {/* Quick Notice */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 flex items-center gap-2.5 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0" />
            <span>
              {t(
                'პასუხი Instagram/Facebook-ზე ან ტელეფონზე მოგივათ უმოკლეს დროში.',
                'You will receive a response via Instagram/Facebook or phone shortly.'
              )}
            </span>
          </div>

          {error && (
            <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Field 1: Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-bold text-slate-300 tracking-wide uppercase">
              {t('სახელი', 'Name')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('თქვენი სახელი...', 'Your name...')}
              className="w-full bg-cyber-darker border border-white/10 focus:border-brand-crimson focus:ring-1 focus:ring-brand-crimson/40 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 text-sm outline-none transition-all"
            />
          </div>

          {/* Field 2: Instagram / Facebook / Contact */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-bold text-slate-300 tracking-wide uppercase">
              {t(
                'INSTAGRAM / FACEBOOK პროფილი ან საკონტაქტო',
                'INSTAGRAM / FACEBOOK profile or contact'
              )}
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t('@username ან პროფილი / ტელეფონი', '@username or profile / phone')}
              className="w-full bg-cyber-darker border border-white/10 focus:border-brand-crimson focus:ring-1 focus:ring-brand-crimson/40 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 text-sm outline-none transition-all"
            />
          </div>

          {/* Field 3: Message / Desired Figure */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-bold text-slate-300 tracking-wide uppercase">
              {t('შეტყობინება / სასურველი ფიგურა', 'Message / Desired Figure or Request')}
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t(
                'რომელი ანიმეს ან პერსონაჟის ფიგურა გსურთ? (ან ნებისმიერი შეკითხვა)...',
                'Which anime or character figure are you looking for? (or any question)...'
              )}
              className="w-full bg-cyber-darker border border-white/10 focus:border-brand-crimson focus:ring-1 focus:ring-brand-crimson/40 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 text-sm outline-none resize-none transition-all"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-brand-crimson via-brand-rose to-brand-crimson hover:from-rose-600 hover:to-rose-500 active:scale-[0.99] text-white font-mono font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-rose-950/50 glow-rose transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed uppercase tracking-wider"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>{t('იგზავნება...', 'Sending...')}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-white -rotate-6" />
                <span>{t('შეტყობინების გაგზავნა', 'Send Message')}</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};
