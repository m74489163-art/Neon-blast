export type VoiceName = 'Puck' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Charon';

export interface VoicePersona {
  id: VoiceName;
  label: string;
  style: string;
}

export const VOICE_PERSONAS: ReadonlyArray<VoicePersona> = [
  {
    id: 'Puck',
    label: 'Hype',
    style: 'Energetic, upbeat arcade game announcer, punchy and bright.',
  },
  {
    id: 'Kore',
    label: 'Crisp',
    style: 'Clear, lively game show host, articulate and encouraging.',
  },
  {
    id: 'Fenrir',
    label: 'Deep',
    style: 'Bold, dramatic esports commentator, resonant and intense.',
  },
  {
    id: 'Zephyr',
    label: 'Neon',
    style: 'Smooth, futuristic synth-arcade announcer, cool and playful.',
  },
  {
    id: 'Charon',
    label: 'Chill',
    style: 'Relaxed, warm puzzle companion, smooth and confident.',
  },
];

export type VoiceCueEvent =
  | 'start'
  | 'clear'
  | 'combo'
  | 'new_best'
  | 'game_over';

export function getVoiceCueText(
  event: VoiceCueEvent,
  comboMultiplier = 1,
): string {
  switch (event) {
    case 'start':
      return 'Ready! Neon Blast!';
    case 'clear':
      return 'Nice clear!';
    case 'combo':
      if (comboMultiplier >= 4) return `Mega combo times ${comboMultiplier}!`;
      if (comboMultiplier === 3) return 'Triple combo!';
      return 'Combo times two!';
    case 'new_best':
      return 'New best score!';
    case 'game_over':
      return 'Game over! Good run!';
  }
}

export function getPersonaById(id: VoiceName): VoicePersona {
  return VOICE_PERSONAS.find((v) => v.id === id) ?? VOICE_PERSONAS[0];
}

class VoiceAnnouncer {
  private audioCache = new Map<string, string>();
  private inFlight = new Map<string, Promise<string>>();
  private currentAudio: HTMLAudioElement | null = null;
  private enabled = true;
  private muted = false;
  private voiceName: VoiceName = 'Puck';

  public configure(opts: {
    enabled?: boolean;
    muted?: boolean;
    voiceName?: VoiceName;
  }) {
    if (typeof opts.enabled === 'boolean') this.enabled = opts.enabled;
    if (typeof opts.muted === 'boolean') this.muted = opts.muted;
    if (opts.voiceName) this.voiceName = opts.voiceName;
    if (!this.enabled || this.muted) {
      this.stop();
    }
  }

  public stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  private async fetchVoiceDataUrl(
    text: string,
    voiceName: VoiceName,
  ): Promise<string> {
    const persona = getPersonaById(voiceName);
    const cacheKey = `${persona.id}::${text}`;

    const cached = this.audioCache.get(cacheKey);
    if (cached) return cached;

    const existing = this.inFlight.get(cacheKey);
    if (existing) return existing;

    const promise = (async () => {
      const response = await fetch('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceName: persona.id,
          style: persona.style,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!response.ok || !payload.audioBase64) {
        throw new Error(
          payload.error || `Voice request failed (${response.status})`,
        );
      }

      const dataUrl = `data:${payload.mimeType || 'audio/wav'};base64,${payload.audioBase64}`;
      this.audioCache.set(cacheKey, dataUrl);
      return dataUrl;
    })();

    this.inFlight.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      this.inFlight.delete(cacheKey);
    }
  }

  public async speakText(
    text: string,
    voiceOverride?: VoiceName,
    force = false,
  ): Promise<void> {
    if (typeof window === 'undefined') return;
    if (!force && (!this.enabled || this.muted)) return;

    const chosenVoice = voiceOverride ?? this.voiceName;
    const dataUrl = await this.fetchVoiceDataUrl(text, chosenVoice);

    if (!force && (!this.enabled || this.muted)) return;

    this.stop();
    const audio = new Audio(dataUrl);
    this.currentAudio = audio;
    await audio.play().catch(() => {
      // Ignore autoplay blocks on ungesture-triggered preloads
    });
  }

  public triggerCue(event: VoiceCueEvent, comboMultiplier = 1): void {
    if (!this.enabled || this.muted) return;
    const text = getVoiceCueText(event, comboMultiplier);
    this.speakText(text).catch(() => {
      // Silent ignore during live gameplay if API key isn't active or network busy
    });
  }

  public prewarmCommonCues(voiceOverride?: VoiceName): void {
    if (typeof window === 'undefined' || !this.enabled || this.muted) return;
    const chosen = voiceOverride ?? this.voiceName;
    const cues = [
      getVoiceCueText('start'),
      getVoiceCueText('combo', 2),
      getVoiceCueText('new_best'),
    ];
    for (const text of cues) {
      this.fetchVoiceDataUrl(text, chosen).catch(() => {});
    }
  }
}

export const voiceFX = new VoiceAnnouncer();
