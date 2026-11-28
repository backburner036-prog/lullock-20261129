// dimmer.js — peralihan terang ke gelap yang mulus.
//
// Satu-satunya yang dilakukan modul ini: menaikkan tingkat redup selangkah demi
// selangkah. Setiap langkah hanya mengubah atribut data-dim di <body>; CSS yang
// mengerjakan peralihan (opacity 2,5 detik, ease), jadi tidak pernah ada lompatan
// mendadak. Tingkat 0 = pembuka yang terang; tingkat 3 = akhir sesi yang redup.

export const DIM_STEPS = 3;

export function createDimmer(bodyElement) {
  let level = 0;

  function apply() {
    bodyElement.dataset.dim = String(level);
  }

  return {
    get level() {
      return level;
    },
    // Naik satu tingkat redup (dipanggil tiap kali satu cincin settle).
    stepDown() {
      if (level < DIM_STEPS) {
        level += 1;
        apply();
      }
      return level;
    },
    // Langsung ke tingkat tertentu (dipakai mode tangkapan layar).
    setLevel(next) {
      level = Math.max(0, Math.min(DIM_STEPS, next));
      apply();
      return level;
    },
    reset() {
      level = 0;
      apply();
    },
  };
}
