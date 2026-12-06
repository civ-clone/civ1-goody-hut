import {
  GoodyHutRegistry,
  instance as goodyHutRegistryInstance,
} from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import {
  chance,
  noHutWithin,
  onLand,
} from '@civ-clone/base-goody-hut/lib/placement';
import Criterion from '@civ-clone/core-rule/Criterion';
import { DISTRIBUTION_RULES } from '../../RuleIds';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import { instance as rngInstance } from '@civ-clone/core-random';

// A hut on 1 in 20 land squares, no nearer than 3 to another, when huts are placed at random. Not registered here:
//  civ1-enhanced's "huts at random" set registers them, with `Rules/World/built`'s `getRandomRules`
//  (civ-clone/web-renderer#1630).
export const getRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  randomNumberGenerator?: () => number
) => Distribution[] = (
  goodyHutRegistry: GoodyHutRegistry = goodyHutRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Distribution[] => [
  new Distribution(DISTRIBUTION_RULES.ON_LAND, new Criterion(onLand)),
  new Distribution(
    DISTRIBUTION_RULES.NO_HUT_WITHIN,
    new Criterion(noHutWithin(3, goodyHutRegistry))
  ),
  new Distribution(
    DISTRIBUTION_RULES.CHANCE,
    new Criterion(chance(0.05, randomNumberGenerator))
  ),
];

export default getRules;
