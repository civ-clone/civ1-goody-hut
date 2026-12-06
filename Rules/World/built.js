'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRandomRules = exports.getRules = void 0;
const RuleIds_1 = require('../../RuleIds');
const GoodyHutRegistry_1 = require('@civ-clone/core-goody-hut/GoodyHutRegistry');
const RuleRegistry_1 = require('@civ-clone/core-rule/RuleRegistry');
const Built_1 = require('@civ-clone/core-world/Rules/Built');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const GoodyHut_1 = require('@civ-clone/core-goody-hut/GoodyHut');
const Distribution_1 = require('@civ-clone/core-goody-hut/Rules/Distribution');
const patterned_1 = require('../../lib/patterned');
const core_random_1 = require('@civ-clone/core-random');
/**
 * Once the world is made, a hut on each land square v474.05 gives one, by the world's seed (`lib/patterned`,
 * civ-clone/web-renderer#1630). It draws the seed if nothing has yet, and nothing else. Superseded by civ1-enhanced's
 * "huts at random", under which `getRandomRules` places them instead.
 */
const getRules = (
  goodyHutRegistry = GoodyHutRegistry_1.instance,
  ruleRegistry = RuleRegistry_1.instance,
  randomNumberGenerator = core_random_1.instance
) => [
  new Built_1.default(
    RuleIds_1.PATTERNED_HUTS_RULE,
    new Effect_1.default((world) => {
      const seed = world.seed(randomNumberGenerator),
        height = world.height();
      world.entries().forEach((tile) => {
        if (
          tile.isLand() &&
          (0, patterned_1.default)(tile.x(), tile.y(), height, seed) &&
          goodyHutRegistry.getByTile(tile) === null
        ) {
          goodyHutRegistry.register(new GoodyHut_1.default(tile, ruleRegistry));
        }
      });
    })
  ),
];
exports.getRules = getRules;
/**
 * Huts at random, as the game has always placed them: on each square every `Distribution` rule allows
 * (`Rules/GoodyHut/distribution`). Not registered here: civ1-enhanced's "huts at random" set registers it.
 */
const getRandomRules = (
  goodyHutRegistry = GoodyHutRegistry_1.instance,
  ruleRegistry = RuleRegistry_1.instance
) => [
  new Built_1.default(
    RuleIds_1.RANDOM_HUTS_RULE,
    // base-goody-hut's `distributeHuts`, but each hut is given the game's rules, not the default registry's
    //  (civ-clone/civ1-enhanced#24). Each square's rules are asked in order until one says no, so the roll is only made
    //  for a square that passes the others, and a hut placed counts for the squares after it.
    new Effect_1.default((world) => {
      const distribution = ruleRegistry.get(Distribution_1.default);
      world.forEach((tile) => {
        if (distribution.every((rule) => rule.validate(tile))) {
          goodyHutRegistry.register(new GoodyHut_1.default(tile, ruleRegistry));
        }
      });
    })
  ),
];
exports.getRandomRules = getRandomRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map
