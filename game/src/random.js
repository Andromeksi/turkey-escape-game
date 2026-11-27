// Seeded randomness: the same seed always deals the same run, so a
// screenshot staging (?seed=N) is reproducible and a run can be replayed.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      // xorshift32.
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      state >>>= 0;
      return state / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}
