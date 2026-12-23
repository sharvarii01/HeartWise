import { motion } from 'framer-motion';
import {
  ArrowRight,
  MessageCircleHeart,
  Mic,
  HeartHandshake,
  ClipboardCheck,
  ShieldCheck,
  Sparkles,
  Volume2,
  Clock,
} from 'lucide-react';
import { CareIllustration } from './CareIllustration';
import { Logo } from './Logo';

const FEATURES = [
  {
    icon: MessageCircleHeart,
    title: 'Realistic AI Conversations',
    description:
      'Speak with Margaret, an 82-year-old virtual resident whose mood, openness, and trust adapt naturally to your tone and patience.',
    tint: 'bg-[#E7EFEA] text-[#335241]',
  },
  {
    icon: Mic,
    title: 'Voice-Based Interaction',
    description:
      'Practice speaking aloud using natural speech recognition and calm voice responses, with seamless text fallback on any browser.',
    tint: 'bg-[#EFEBF5] text-[#4E4569]',
  },
  {
    icon: HeartHandshake,
    title: 'Emotional Intelligence Training',
    description:
      'Learn to recognise hesitation, mild memory repetition, and unspoken fears—without rushing, ordering, or dismissing concerns.',
    tint: 'bg-[#F3ECE2] text-[#6A4F35]',
  },
  {
    icon: ClipboardCheck,
    title: 'Personalised Feedback',
    description:
      'Receive formative guidance highlighting empathy, respect, patience, listening, consent, and reassurance with real quotes from your session.',
    tint: 'bg-[#E8F0EE] text-[#33524E]',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Meet Margaret',
    text: 'Review her profile, gentle personality, mild memory context, and why she feels hesitant today.',
    icon: Clock,
  },
  {
    number: '02',
    title: 'Converse by Voice or Text',
    text: 'Greet her warmly, ask permission, and listen carefully at an unhurried pace.',
    icon: Volume2,
  },
  {
    number: '03',
    title: 'Adapt to Her Feelings',
    text: 'Notice subtle shifts—from slightly anxious to reassured, or defensive if pressured.',
    icon: Sparkles,
  },
  {
    number: '04',
    title: 'Reflect & Grow',
    text: 'Read a compassionate, quote-backed reflection focused on dignity and consent—not compliance.',
    icon: ShieldCheck,
  },
];

export function LandingPage({
  onStartSimulation,
  onExploreHowItWorks,
}: {
  onStartSimulation: () => void;
  onExploreHowItWorks: () => void;
}) {
  return (
    <div id="top" className="w-full">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D7CBB8] bg-[#FFFDF9] px-4 py-1.5 text-xs font-medium tracking-wide text-[#4C5C53] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#6F8F7D]" />
              Practice Care. Build Empathy. Preserve Dignity.
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-medium leading-[1.12] tracking-tight text-[#26292B]">
              Every Conversation Can Make a Difference.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#55595E] max-w-xl">
              Heartwise is a calm, AI-powered communication simulator for nursing students,
              healthcare learners, and caregivers. Practice sensitive elderly care conversations in
              a safe space—building patience, listening deeply, and honouring consent before every
              task.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStartSimulation}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3E5A4B] hover:bg-[#31483B] text-[#FBF8F3] font-medium px-7 py-3.5 shadow-sm transition-all cursor-pointer"
              >
                Start Simulation
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onExploreHowItWorks}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D5C9B7] bg-[#FFFDF9] hover:bg-[#F3ECE2] text-[#3B3E41] font-medium px-6 py-3.5 transition-all cursor-pointer"
              >
                Explore How It Works
              </button>
            </div>

            <p className="text-xs text-[#6B6E73] pt-1 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#6F8F7D] shrink-0" />
              Safe educational simulation · Fictional AI resident · No raw voice recordings stored
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <CareIllustration />
          </motion.div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6F8F7D] mb-2">
            Designed for Real Care Moments
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2B2D2F] tracking-tight">
            Human-centred training that feels calm, natural, and reflective
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="card-soft rounded-3xl p-6 flex flex-col gap-4 hover:border-[#CBBCA6] transition-colors"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${feature.tint}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-medium text-[#2B2D2F] leading-snug">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#5F6368]">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 scroll-mt-20"
      >
        <div className="card-warm rounded-[2.25rem] p-7 sm:p-11">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D7499] mb-2">
              How It Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2B2D2F] tracking-tight">
              Four quiet steps toward more empathetic care
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="rounded-2xl bg-[#F8F3EC] border border-[#E6DAC9] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-medium text-[#6F8F7D]">
                      {step.number}
                    </span>
                    <Icon className="w-4 h-4 text-[#7D7499]" />
                  </div>
                  <h3 className="font-semibold text-[#2B2D2F] text-base">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-[#5F6368]">{step.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About / Empathy, Dignity & Consent */}
      <section
        id="about"
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-20 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 card-soft rounded-[2rem] p-8 sm:p-10 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6F8F7D]">
              Why Empathy, Dignity &amp; Consent Matter
            </p>
            <h2 className="font-display text-3xl sm:text-[2.15rem] font-medium leading-tight text-[#2B2D2F]">
              “Good care is not just about completing a task. It is about making someone feel safe,
              respected, and heard.”
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#55595E]">
              In elderly care, routine moments like helping someone take a shower can feel deeply
              vulnerable. An older adult who says “no” is rarely being stubborn for no reason—they
              may be afraid of slipping, embarrassed about privacy, chilled by the room, or longing
              to keep control over their own day.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[#55595E]">
              Heartwise never rewards forcing compliance. Instead, it encourages future caregivers
              to slow down, ask permission, listen for unspoken worries, and respect every resident’s
              right to decline personal care.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="rounded-[2rem] bg-[#E7EFEA] border border-[#CBDBD0] p-7 space-y-3 flex-1">
              <h3 className="font-display text-xl font-medium text-[#274434]">
                Student Wellbeing First
              </h3>
              <p className="text-sm leading-relaxed text-[#3E584A]">
                Learning sensitive care skills can sometimes feel overwhelming. Heartwise includes
                an independent safety layer that pauses the simulation if you express distress,
                reminding you that taking a break and speaking with your trainer is always okay.
              </p>
            </div>
            <div className="rounded-[2rem] bg-[#EFEBF5] border border-[#D8D0E4] p-7 space-y-3 flex-1">
              <h3 className="font-display text-xl font-medium text-[#3F3757]">
                Ethical &amp; Transparent Design
              </h3>
              <p className="text-sm leading-relaxed text-[#52496B]">
                Margaret is an AI-generated fictional resident created strictly for education. No
                real patient data is used, raw voice recordings are never stored, and session
                feedback is formative guidance rather than clinical certification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5DACB] bg-[#F5EFE6]/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Logo size={28} />
            <span className="font-display text-base font-semibold text-[#2B2D2F]">Heartwise</span>
            <span className="text-xs text-[#6B6E73]">· Practice Care. Build Empathy.</span>
          </div>
          <p className="text-xs text-[#6B6E73] text-center sm:text-right">
            Educational simulation only · Not a clinical service or certification · AI responses may
            occasionally be inaccurate.
          </p>
        </div>
      </footer>
    </div>
  );
}
