import { PATTERNED_HUTS_RULE, RANDOM_HUTS_RULE } from '../../RuleIds';
import {
  GoodyHutRegistry,
  instance as goodyHutRegistryInstance,
} from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Built from '@civ-clone/core-world/Rules/Built';
import Effect from '@civ-clone/core-rule/Effect';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import patternedHut from '../../lib/patterned';
import { instance as rngInstance } from '@civ-clone/core-random';

/**
 * Once the world is made, a hut on each land square v474.05 gives one, by the world's seed (`lib/patterned`,
 * civ-clone/web-renderer#1630). It draws the seed if nothing has yet, and nothing else. Superseded by civ1-enhanced's
 * "huts at random", under which `getRandomRules` places them instead.
 */
export const getRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  ruleRegistry?: RuleRegistry,
  randomNumberGenerator?: () => number
) => Built[] = (
  goodyHutRegistry: GoodyHutRegistry = goodyHutRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Built[] => [
  new Built(
    PATTERNED_HUTS_RULE,
    new Effect((world: World): void => {
      const seed = world.seed(randomNumberGenerator),
        height = world.height();

      world.entries().forEach((tile: Tile): void => {
        if (
          tile.isLand() &&
          patternedHut(tile.x(), tile.y(), height, seed) &&
          goodyHutRegistry.getByTile(tile) === null
        ) {
          goodyHutRegistry.register(new GoodyHut(tile, ruleRegistry));
        }
      });
    })
  ),
];

/**
 * Huts at random, as the game has always placed them: on each square every `Distribution` rule allows
 * (`Rules/GoodyHut/distribution`). Not registered here: civ1-enhanced's "huts at random" set registers it.
 */
export const getRandomRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  ruleRegistry?: RuleRegistry
) => Built[] = (
  goodyHutRegistry: GoodyHutRegistry = goodyHutRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Built[] => [
  new Built(
    RANDOM_HUTS_RULE,
    // base-goody-hut's `distributeHuts`, but each hut is given the game's rules, not the default registry's
    //  (civ-clone/civ1-enhanced#24). Each square's rules are asked in order until one says no, so the roll is only made
    //  for a square that passes the others, and a hut placed counts for the squares after it.
    new Effect((world: World): void => {
      const distribution = ruleRegistry.get(Distribution);

      world.forEach((tile: Tile): void => {
        if (
          distribution.every((rule: Distribution): boolean =>
            rule.validate(tile)
          )
        ) {
          goodyHutRegistry.register(new GoodyHut(tile, ruleRegistry));
        }
      });
    })
  ),
];

export default getRules;
