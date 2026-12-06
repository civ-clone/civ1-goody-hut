import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { GoodyHutRegistry } from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import City from '@civ-clone/core-city/City';
import Tile from '@civ-clone/core-world/Tile';
import UnitRule from '@civ-clone/base-goody-hut-unit/Rules/Unit';
/**
 * The standing city nearest the square, of anyone's, as v474.05 measures (`near_city` and `map_dist`): the first
 * founded of those as near, or `null` with none.
 */
export declare const nearestCity: (
  tile: Tile,
  cityRegistry: Pick<CityRegistry, 'entries'>
) => City | null;
/**
 * The mercenaries a hut gives: a Horseman or a Swordman at random (one roll), for the player, on the unit's square.
 * Each is homed in the nearest city, if that city is the player's own, and otherwise has no home, as v474.05 homes any
 * unit it makes (civd `UNITS.C` ~275 `create_unit`, civ-clone/web-renderer#655).
 */
export declare const getRules: (
  goodyHutRegistry?: GoodyHutRegistry,
  randomNumberGenerator?: () => number,
  ruleRegistry?: RuleRegistry,
  cityRegistry?: CityRegistry
) => UnitRule[];
export default getRules;
