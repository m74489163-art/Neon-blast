import React, { useState } from 'react';
import { VOICE_PERSONAS, VoiceName } from '../utils/voice';

interface VoiceModalProps {
  voiceEnabled: boolean;
  voiceName: VoiceName;
  onToggleVoiceEnabled: () => void;
  onSelectVoice: (voice: VoiceName) => void;
  onSpeakCustom: (text: string) => Promise<void>;
  onClose: () => void;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  voiceEnabled,
  voiceName,
  onToggleVoiceEnabled,
  onSelectVoice,
  onSpeakCustom,
  onClose,
}) => {
  const [customLine, setCustomLine] = useState('Combo times two!');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePreview = async (line: string) => {
    const trimmed = line.trim();
    if (!trimmed || isLoading) return;
    setErrorMsg(null);
    setIsLoading(true);
    try {
      await onSpeakCustom(trimmed);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate voice.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[350px] rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#11172D]">
        <div className="flex items-center justify-between">
          <h2
            id="voice-modal-heading"
            className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            Game Voice
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice settings"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Enable/disable toggle */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#18203A]">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Announcer
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={voiceEnabled}
            onClick={onToggleVoiceEnabled}
            className={`h-8 min-w-[64px] cursor-pointer rounded-xl px-3 text-xs font-bold transition-colors ${
              voiceEnabled
                ? 'bg-cyan-500 text-slate-950 dark:bg-cyan-400'
                : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {voiceEnabled ? 'On' : 'Off'}
          </button>
        </div>

        {/* Voice persona selector */}
        <div className="mt-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Voice Style
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {VOICE_PERSONAS.map((persona) => {
              const active = persona.id === voiceName;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onSelectVoice(persona.id)}
                  className={`h-10 cursor-pointer rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-cyan-500 text-slate-950 shadow-sm dark:bg-cyan-400'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#18203A] dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {persona.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom line test */}
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handlePreview(customLine);
          }}
        >
          <input
            type="text"
            value={customLine}
            maxLength={120}
            aria-label="Test voice line"
            onChange={(e) => setCustomLine(e.target.value)}
            placeholder="Type a line..."
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-[#18203A] dark:text-white"
          />
          <button
            type="submit"
            disabled={isLoading || !customLine.trim()}
            className="h-11 shrink-0 cursor-pointer rounded-xl bg-cyan-500 px-4 text-sm font-bold text-slate-950 transition-transform active:scale-95 disabled:opacity-50 dark:bg-cyan-400"
          >
            {isLoading ? '...' : 'Speak'}
          </button>
        </form>

        {errorMsg && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
};
