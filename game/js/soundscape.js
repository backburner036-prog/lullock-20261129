// soundscape.js — suara lembut dari WebAudio, makin pelan seiring sesi.
//
// Tanpa file audio: semua bunyi disintesis. Sebuah pad (dua sine yang sedikit
// detune, lewat lowpass) memberi hum malam yang konstan; setiap settle membunyikan
// satu lonceng lembut. Volume master diratakan halus ke bawah tiap langkah redup,
// jadi tidak pernah ada lompatan volume. AudioContext baru dibuat saat pemain
// menekan Mulai, mengikuti kebijakan autoplay browser.

export function createSoundscape() {
  let audioContext = null;
  let masterGain = null;
  let padOscillators = [];
  let started = false;

  function ensureContext() {
    if (audioContext) return audioContext;
    const Context = window.AudioContext || window.webkitAudioContext;
    audioContext = new Context();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioContext.destination);
    return audioContext;
  }

  function startPad() {
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.connect(masterGain);
    // Nada dasar rendah + selaras kelima yang sangat pelan: hum malam, bukan musik.
    const tones = [
      { frequency: 110.0, gain: 0.05 },
      { frequency: 164.81, gain: 0.03 },
      { frequency: 220.0, gain: 0.02 },
    ];
    padOscillators = tones.map((tone) => {
      const osc = audioContext.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = tone.frequency;
      const toneGain = audioContext.createGain();
      toneGain.gain.value = tone.gain;
      osc.connect(toneGain);
      toneGain.connect(filter);
      osc.start();
      return osc;
    });
  }

  return {
    // Dipanggil dari tombol Mulai: bangun konteks + pad, naikkan volume perlahan.
    begin() {
      if (started) return;
      ensureContext();
      startPad();
      started = true;
      const now = audioContext.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(0.9, now + 3);
    },
    // Makin pelan seiring redup: level 0 = penuh, 3 = hampir hening.
    // Ramp linear 2,5 detik, selaras dengan transisi visual.
    quieten(step) {
      if (!audioContext || !masterGain) return;
      const targets = [0.9, 0.62, 0.36, 0.16];
      const target = targets[Math.max(0, Math.min(3, step))];
      const now = audioContext.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(target, now + 2.5);
    },
    // Lonceng settle: satu sine 660 Hz yang meluruh pelan, sangat pelan.
    chime() {
      if (!audioContext || !masterGain) return;
      const now = audioContext.currentTime;
      const osc = audioContext.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 660;
      const bellGain = audioContext.createGain();
      bellGain.gain.setValueAtTime(0.0001, now);
      bellGain.gain.exponentialRampToValueAtTime(0.16, now + 0.05);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(bellGain);
      bellGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.4);
    },
    // Heningkan sepenuhnya di akhir sesi.
    fadeOut() {
      if (!audioContext || !masterGain) return;
      const now = audioContext.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 4);
    },
    stop() {
      padOscillators.forEach((osc) => {
        try { osc.stop(); } catch (err) { /* sudah berhenti */ }
      });
      padOscillators = [];
      if (audioContext) {
        audioContext.close();
        audioContext = null;
        masterGain = null;
        started = false;
      }
    },
  };
}
