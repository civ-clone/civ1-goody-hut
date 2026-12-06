import { GoodyHutRegistry } from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Built from '@civ-clone/core-world/Rules/Built';
/**
 * Once the world is made, a hut on each land square v474.05 gives one, by the world's seed (`lib/patterned`,
 * civ-clone/web-renderer#1630). It draws the seed if nothing has yet, and nothing else. Superseded by civ1-enhanced's
 * "huts at random", under which `getRandomRules` places them instead.
 */
export declare const getRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  ruleRegistry?: RuleRegistry,
  randomNumberGenerator?: () => number
) => Built[];
/**
 * Huts at random, as the game has always placed them: on each square every `Distribution` rule allows
 * (`Rules/GoodyHut/distribution`). Not registered here: civ1-enhanced's "huts at random" set registers it.
 */
export declare const getRandomRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  ruleRegistry?: RuleRegistry
) => Built[];
export default getRules;
