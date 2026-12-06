"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.patternedHut = void 0;
/**
 * Whether v474.05 puts a hut on the square at `x`, `y` of a world `height` rows tall, from the world's seed: one square
 * of a four-by-four block, picked as a special resource's square is (civ1-world's `patternedSpecial`), but from the
 * seed plus 8 and out of 32 rather than 16, so only about one block in two has one. None on the two rows at each pole.
 * The terrain doesn't count here, except that a hut is never on water (civd `MAP.C` ~587 `has_hut`,
 * civ-clone/web-renderer#1630).
 */
const patternedHut = (x, y, height, seed) => y > 1 &&
    y < height - 2 &&
    (x & 3) * 4 + (y & 3) === (((x >> 2) * 13 + (y >> 2) * 11 + seed + 8) & 31);
exports.patternedHut = patternedHut;
exports.default = exports.patternedHut;
//# sourceMappingURL=patterned.js.map