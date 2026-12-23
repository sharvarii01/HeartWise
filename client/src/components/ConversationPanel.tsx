import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Square,
  RotateCcw,
  Flag,
  AlertCircle,
  Loader2,
  Lightbulb,
} from 'lucide-react';
import { MargaretPortrait } from './MargaretPortrait';
import type { ChatMessage, EmotionalStateId } from '../types';

export function ConversationPanel({
  messages,
  emotionalState,
  isGenerating,
  isPaused,
  error,
  onClearError,
  onSendMessage,
  onEndSimulation,
  voice,
}: {
  messages: ChatMessage[];
  emotionalState: EmotionalStateId;
  isGenerating: boolean;
  isPaused: boolean;
  error: string | null;
  onClearError: () => void;
  onSendMessage: (text: string) => void;
  onEndSimulation: () => void;
  voice: {
    speechSupported: boolean;
    ttsSupported: boolean;
    isListening: boolean;
    interimTranscript: string;
    isSpeaking: boolean;
    isMuted: boolean;
    voiceError: string | null;
    setVoiceError: (msg: string | null) => void;
    repeatLast: () => void;
    stopSpeaking: () => void;
    toggleMute: () => void;
    toggleListening: () => void;
  };
}) {
  const [draft, setDraft] = useState('');
  const [showTip, setShowTip] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isGenerating]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isGenerating || isPaused) return;
    setDraft('');
    onSendMessage(cleaned);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const hasResidentReply = messages.some((m) => m.role === 'resident');

  return (
    <section className="card-warm rounded-3xl flex flex-col h-[70vh] min-h-[540px] max-h-[820px] overflow-hidden">
      {/* Top Bar */}
      <div className="px-5 py-3.5 border-b border-[#ECE2D4] bg-[#F8F3EC]/85 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MargaretPortrait
            emotionalState={emotionalState}
            size="sm"
            speaking={voice.isSpeaking}
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-medium text-[#2B2D2F] leading-tight">
                Margaret
              </h3>
              {voice.isSpeaking && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E7EFEA] text-[#2F4E3D] text-[11px] font-medium px-2 py-0.5">
                  <Volume2 className="w-3 h-3 animate-pulse" />
                  Speaking…
                </span>
              )}
              {voice.isListening && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEBF5] text-[#4E4569] text-[11px] font-medium px-2 py-0.5">
                  <Mic className="w-3 h-3 animate-pulse" />
                  Listening…
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B6E73]">
              Sunlit Sitting Room · Morning Care Conversation
            </p>
          </div>
        </div>

        {/* Voice Controls + End Simulation */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {voice.ttsSupported && (
            <>
              <button
                type="button"
                onClick={voice.toggleMute}
                title={voice.isMuted ? 'Unmute Margaret’s voice' : 'Mute Margaret’s voice'}
                aria-label={voice.isMuted ? 'Unmute Margaret’s voice' : 'Mute Margaret’s voice'}
                className={`p-2 rounded-full border transition-colors cursor-pointer ${
                  voice.isMuted
                    ? 'bg-[#F5E4E0] border-[#DFC0B9] text-[#7A3F33]'
                    : 'bg-white border-[#E2D6C5] text-[#4D5155] hover:bg-[#F3ECE2]'
                }`}
              >
                {voice.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {voice.isSpeaking && (
                <button
                  type="button"
                  onClick={voice.stopSpeaking}
                  title="Stop speaking"
                  aria-label="Stop speaking"
                  className="p-2 rounded-full border border-[#DFC0B9] bg-[#FAF0EC] text-[#7A3F33] hover:bg-[#F4DFD7] transition-colors cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              )}

              <button
                type="button"
                onClick={voice.repeatLast}
                disabled={!hasResidentReply || isPaused}
                title="Repeat Margaret’s last response"
                aria-label="Repeat Margaret’s last response"
                className="p-2 rounded-full border border-[#E2D6C5] bg-white text-[#4D5155] hover:bg-[#F3ECE2] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowTip((s) => !s)}
            title="View gentle pacing reminder"
            aria-label="View gentle pacing reminder"
            className={`p-2 rounded-full border transition-colors cursor-pointer ${
              showTip
                ? 'bg-[#EFEBF5] border-[#CFC5DE] text-[#4E4569]'
                : 'bg-white border-[#E2D6C5] text-[#5F6368] hover:bg-[#F3ECE2]'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onEndSimulation}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[#D4C7B5] bg-white hover:bg-[#F3ECE2] text-[#3B3E41] text-xs font-medium px-3.5 py-2 transition-colors cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5 text-[#6F8F7D]" />
            <span>End Simulation</span>
          </button>
        </div>
      </div>

      {/* Collapsible gentle pacing reminder */}
      <AnimatePresence>
        {showTip && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[#E5DACB] bg-[#F5F2F9]"
          >
            <p className="px-5 py-2.5 text-xs text-[#4F4668] leading-relaxed">
              <strong>Pacing reminder:</strong> Start warmly, ask permission before bringing up the
              shower, listen for what might be worrying Margaret, and offer choices instead of
              giving instructions.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transcript Stream */}
      <div className="flex-1 overflow-y-auto gentle-scroll px-4 sm:px-6 py-5 space-y-5 bg-[#FBF8F3]/60">
        {messages.map((msg) => {
          const isResident = msg.role === 'resident';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className={`flex items-end gap-2.5 ${isResident ? 'justify-start' : 'justify-end'}`}
            >
              {isResident && (
                <MargaretPortrait
                  emotionalState={msg.emotionalState || emotionalState}
                  size="xs"
                />
              )}

              <div
                className={`max-w-[82%] sm:max-w-[74%] space-y-1 ${
                  isResident ? 'items-start' : 'items-end'
                } flex flex-col`}
              >
                {isResident && msg.pauseNote && (
                  <p className="text-[11px] italic text-[#7B7D82] px-1">{msg.pauseNote}</p>
                )}

                <div
                  className={`rounded-2xl px-4 py-3 text-sm sm:text-[15px] leading-relaxed shadow-xs ${
                    isResident
                      ? 'bg-[#FFFDF9] border border-[#E5DACB] text-[#2B2D2F] rounded-bl-md'
                      : 'bg-[#3E5A4B] text-[#FBF8F3] rounded-br-md'
                  }`}
                >
                  {msg.content}
                </div>

                <div className="flex items-center gap-2 px-1">
                  <span className="text-[10.5px] text-[#7D8085]">
                    {isResident ? 'Margaret' : 'You'} · {msg.timestamp}
                  </span>
                  {isResident && msg.repeatedQuestion && (
                    <span className="text-[10px] rounded-full bg-[#EFEBF5] text-[#5B5277] px-2 py-0.5">
                      Repeated question
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Natural Thinking / Pause Indicator */}
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-end gap-2.5 justify-start"
          >
            <MargaretPortrait emotionalState={emotionalState} size="xs" />
            <div className="rounded-2xl rounded-bl-md bg-[#FFFDF9] border border-[#E5DACB] px-4 py-3 flex items-center gap-2.5 text-sm text-[#6B6E73]">
              <Loader2 className="w-4 h-4 animate-spin text-[#6F8F7D]" />
              <span className="italic">Margaret pauses thoughtfully…</span>
            </div>
          </motion.div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Notices (error / voice fallback / interim speech) */}
      {(error || voice.voiceError || !voice.speechSupported || voice.interimTranscript) && (
        <div className="px-4 sm:px-5 pt-2.5 space-y-2 bg-[#FFFDF9] border-t border-[#ECE2D4]">
          {error && (
            <div className="flex items-start justify-between gap-2 rounded-xl bg-[#F8EAE5] border border-[#E2C2B7] px-3 py-2 text-xs text-[#6E3628]">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </span>
              <button
                type="button"
                onClick={onClearError}
                className="font-medium underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {voice.voiceError && (
            <div className="flex items-start justify-between gap-2 rounded-xl bg-[#F5F2F9] border border-[#D8CFE4] px-3 py-2 text-xs text-[#4C4366]">
              <span>{voice.voiceError}</span>
              <button
                type="button"
                onClick={() => voice.setVoiceError(null)}
                className="font-medium underline cursor-pointer shrink-0"
              >
                OK
              </button>
            </div>
          )}

          {!voice.speechSupported && !voice.voiceError && (
            <p className="text-[11px] text-[#6B6E73]">
              Voice recognition isn’t supported in this browser, so text-based conversation is
              enabled automatically.
            </p>
          )}

          {voice.interimTranscript && (
            <p className="text-xs italic text-[#4E4569] bg-[#F3EFF8] rounded-xl px-3 py-1.5 border border-[#DFD6EA]">
              Hearing: “{voice.interimTranscript}”
            </p>
          )}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 sm:p-4 bg-[#FFFDF9] border-t border-[#ECE2D4] flex items-end gap-2.5"
      >
        <button
          type="button"
          onClick={voice.toggleListening}
          disabled={isGenerating || isPaused || !voice.speechSupported}
          title={
            !voice.speechSupported
              ? 'Speech recognition unavailable in this browser'
              : voice.isListening
                ? 'Stop listening and send'
                : 'Speak to Margaret'
          }
          aria-label={voice.isListening ? 'Stop listening' : 'Speak to Margaret'}
          className={`relative shrink-0 w-11 h-11 rounded-full flex items-center justify-center border transition-all cursor-pointer disabled:opacity-40 ${
            voice.isListening
              ? 'bg-[#6D5F91] border-[#5D507E] text-white shadow-sm'
              : 'bg-[#F4EFE6] border-[#DFD4C4] text-[#3E5A4B] hover:bg-[#E7EFEA]'
          }`}
        >
          {voice.isListening && (
            <span className="absolute -inset-1 rounded-full bg-[#8D84A8]/35 animate-gentle-pulse" />
          )}
          {voice.isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
        </button>

        <textarea
          ref={inputRef}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isGenerating || isPaused}
          placeholder={
            isPaused
              ? 'Simulation paused — take a moment.'
              : 'Speak gently to Margaret, or type your response here…'
          }
          aria-label="Message to Margaret"
          className="flex-1 resize-none rounded-2xl border border-[#DFD4C4] bg-[#FBF8F3] px-4 py-3 text-sm text-[#2B2D2F] placeholder:text-[#86888C] focus:outline-none focus:ring-2 focus:ring-[#6F8F7D]/45 focus:border-[#6F8F7D] disabled:opacity-60 max-h-28"
        />

        <button
          type="submit"
          disabled={!draft.trim() || isGenerating || isPaused}
          aria-label="Send message"
          className="shrink-0 h-11 px-4 sm:px-5 rounded-full bg-[#3E5A4B] hover:bg-[#31483B] disabled:opacity-40 text-[#FBF8F3] text-sm font-medium inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </section>
  );
}
