import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, PauseCircle, ArrowRight, PhoneCall } from 'lucide-react';
import type { DistressResult } from '../types';

export function DistressModal({
  distress,
  onResume,
  onEndSession,
}: {
  distress: DistressResult | null;
  onResume: () => void;
  onEndSession: () => void;
}) {
  return (
    <AnimatePresence>
      {distress && distress.detected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2D2F]/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="distress-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-lg rounded-[2rem] bg-[#FFFDF9] border border-[#E2D6C5] shadow-xl p-7 sm:p-8 space-y-5"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  distress.severity === 'urgent'
                    ? 'bg-[#F5E4E0] text-[#8E3C2F]'
                    : 'bg-[#EFEBF5] text-[#5B5178]'
                }`}
              >
                {distress.severity === 'urgent' ? (
                  <PhoneCall className="w-6 h-6" />
                ) : (
                  <HeartHandshake className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D7499]">
                  <PauseCircle className="w-3.5 h-3.5" />
                  Simulation Paused
                </span>
                <h2
                  id="distress-modal-title"
                  className="font-display text-2xl font-medium text-[#2B2D2F]"
                >
                  {distress.severity === 'urgent'
                    ? 'Your safety comes first'
                    : 'Let’s take a gentle pause'}
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#45494D] bg-[#F7F2EA] border border-[#E7DAC9] rounded-2xl p-4">
              {distress.supportMessage}
            </p>

            <ul className="space-y-2 text-xs sm:text-sm text-[#5A5E63]">
              {distress.guidance.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6F8F7D] mt-2 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <p className="text-[11px] text-[#75787D] leading-relaxed">
              This safety check works independently of the AI simulation and never records a
              mental health assessment or penalises your reflection.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={onResume}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#3E5A4B] hover:bg-[#31483B] text-[#FBF8F3] text-sm font-medium px-5 py-3 transition-colors cursor-pointer"
              >
                I’m Ready to Resume
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onEndSession}
                className="flex-1 inline-flex items-center justify-center rounded-full border border-[#D4C7B5] bg-white hover:bg-[#F3ECE2] text-[#3B3E41] text-sm font-medium px-5 py-3 transition-colors cursor-pointer"
              >
                End Session
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
