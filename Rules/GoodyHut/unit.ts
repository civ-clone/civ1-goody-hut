import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  GoodyHutRegistry,
  instance as goodyHutRegistryInstance,
} from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import { Horseman, Swordman } from '@civ-clone/civ1-unit/Units';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import PlayerUnit from '@civ-clone/core-unit/Unit';
import Tile from '@civ-clone/core-world/Tile';
import UnitRule from '@civ-clone/base-goody-hut-unit/Rules/Unit';
import civ1Distance from '@civ-clone/civ1-world/lib/civ1Distance';
import { instance as rngInstance } from '@civ-clone/core-random';

/**
 * The standing city nearest the square, of anyone's, as v474.05 measures (`near_city` and `map_dist`): the first
 * founded of those as near, or `null` with none.
 */
export const nearestCity = (
  tile: Tile,
  cityRegistry: Pick<CityRegistry, 'entries'>
): City | null =>
  cityRegistry
    .entries()
    .filter((city: City): boolean => !city.destroyed())
    .reduce(
      (
        [nearest, distance]: [City | null, number],
        city: City
      ): [City | null, number] => {
        const cityDistance = civ1Distance(tile, city.tile());

        return cityDistance < distance
          ? [city, cityDistance]
          : [nearest, distance];
      },
      [null, Infinity] as [City | null, number]
    )[0];

/**
 * The mercenaries a hut gives: a Horseman or a Swordman at random (one roll), for the player, on the unit's square.
 * Each is homed in the nearest city, if that city is the player's own, and otherwise has no home, as v474.05 homes any
 * unit it makes (civd `UNITS.C` ~275 `create_unit`, civ-clone/web-renderer#655).
 */
export const getRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  randomNumberGenerator?: () => number,
  ruleRegistry?: RuleRegistry,
  cityRegistry?: CityRegistry
) => UnitRule[] = (
  goodyHutRegistry: GoodyHutRegistry = goodyHutRegistryInstance,
  randomNumberGenerator: () => number = rngInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  cityRegistry: CityRegistry = cityRegistryInstance
): UnitRule[] => [
  new UnitRule(
    new Effect((goodyHut: GoodyHut, unit: PlayerUnit): PlayerUnit => {
      const Units = [Horseman, Swordman],
        Mercenary = Units[Math.floor(Units.length * randomNumberGenerator())],
        home = nearestCity(unit.tile(), cityRegistry);

      return new Mercenary(
        home !== null && home.player() === unit.player() ? home : null,
        unit.player(),
        unit.tile(),
        ruleRegistry
      );
    })
  ),
];

export default getRules;
