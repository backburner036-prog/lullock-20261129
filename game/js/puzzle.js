// puzzle.js — logika cincin bulan: memutar perlahan, lalu terkunci dengan lembut.
//
// Satu sesi punya tiga cincin. Setiap cincin punya sudut awal dan sudut target
// (marka panduan di puncak dial). Pemain memutar cincin; begitu bentuknya masuk
// dalam toleransi, cincin itu settle: terkunci di target, tidak bisa diputar lagi,
// dan sesi maju satu langkah. Tidak ada skor, timer, atau fail state.

export const SETTLE_TOLERANCE_DEGREES = 6;
export const RING_COUNT = 3;

// Sudut target tiap cincin: semuanya 0, yaitu tepat di marka panduan di puncak
// dial. Yang berbeda antar cincin adalah sudut awalnya (di bawah), jadi setiap
// cincin butuh putaran yang terasa berbeda untuk sampai ke marka yang sama.
const RING_TARGETS = [0, 0, 0];

// Sudut awal tiap cincin: jauh dari target, tapi tidak pernah berputar penuh.
const RING_STARTS = [132, -96, 58];

export function createPuzzle(onSettled) {
  const rings = RING_STARTS.map((start, index) => ({
    index,
    angle: start,
    target: RING_TARGETS[index],
    settled: false,
  }));
  let selected = 0;

  function angleDistance(a, b) {
    let d = ((a - b + 540) % 360) - 180;
    return Math.abs(d);
  }

  function settleIfAligned(ring) {
    if (ring.settled) return false;
    if (angleDistance(ring.angle, ring.target) <= SETTLE_TOLERANCE_DEGREES) {
      ring.angle = ring.target;
      ring.settled = true;
      onSettled(ring.index, settledCount());
      return true;
    }
    return false;
  }

  function settledCount() {
    return rings.filter((ring) => ring.settled).length;
  }

  return {
    rings,
    get selected() {
      return selected;
    },
    select(index) {
      if (index >= 0 && index < RING_COUNT && !rings[index].settled) {
        selected = index;
      }
      return selected;
    },
    selectNext() {
      for (let step = 1; step <= RING_COUNT; step += 1) {
        const candidate = (selected + step) % RING_COUNT;
        if (!rings[candidate].settled) {
          selected = candidate;
          return selected;
        }
      }
      return selected;
    },
    // Putar cincin terpilih sejauh delta derajat (positif = searah jarum jam).
    // Langkah disengaja kecil: putaran terasa pelan, tidak pernah melompat.
    rotateSelected(deltaDegrees) {
      const ring = rings[selected];
      if (ring.settled) return false;
      ring.angle = (ring.angle + deltaDegrees + 360) % 360;
      return settleIfAligned(ring);
    },
    // Putar cincin mana pun langsung ke sudut tertentu (dipakai drag mouse).
    rotateTo(index, angleDegrees) {
      const ring = rings[index];
      if (ring.settled) return false;
      ring.angle = ((angleDegrees % 360) + 360) % 360;
      return settleIfAligned(ring);
    },
    settledCount,
    allSettled() {
      return settledCount() === RING_COUNT;
    },
    // Keadaan siap untuk tangkapan layar: dua cincin pertama sudah terkunci.
    presetDimmed() {
      rings[0].angle = rings[0].target;
      rings[0].settled = true;
      rings[1].angle = rings[1].target;
      rings[1].settled = true;
      selected = 2;
    },
  };
}
