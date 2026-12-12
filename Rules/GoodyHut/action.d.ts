import { Gold } from '../../GoodyHuts';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import { Year } from '@civ-clone/core-game-year/Year';
import Action from '@civ-clone/core-goody-hut/Rules/Action';
import Tile from '@civ-clone/core-world/Tile';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import PlayerUnit from '@civ-clone/core-unit/Unit';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
type PlayerTreasuryRegistry = ConstructorParameters<typeof Gold>[2];
export declare const BARBARIANS_FROM_CITIES = 4;
export declare const TRIBE_FROM_CITIES = 4;
/**
 * Whether a hut unleashes barbarians rather than mercenaries: v474.05's fourth outcome does when the player has a
 * city and no city of anyone's is within 4 squares (OpenCiv1 `Segment_1866`, 0x1b88).
 */
export declare const unleashesBarbarians: (
  goodyHut: GoodyHut,
  unit: PlayerUnit,
  cityRegistry: Pick<CityRegistry, 'entries' | 'getByPlayer'>
) => boolean;
/**
 * A hut's site is good enough for a tribe to have settled it: v474.05 reads the square's value as a city site (civ1-world's
 * `siteValue`, civd `score_sites`) `& 7` and settles above 4, a value of 13 or more (civ-clone/web-renderer#289).
 */
export declare const goodSite: (
  goodyHut: GoodyHut,
  siteValueOf?: (tile: Tile) => number
) => boolean;
/**
 * Whether a standing city of anyone's is nearer than `distance` to the hut, as v474.05 measures it (`near_city` and
 * `map_dist`, civ1-world's `civ1Distance`).
 */
export declare const cityNearerThan: (
  goodyHut: GoodyHut,
  distance: number,
  cityRegistry: Pick<CityRegistry, 'entries'>
) => boolean;
/**
 * Whether every `CanFoundCity` rule lets the entering unit's player have a city on the hut's square. None refuse in the
 * original game; an add-on may (Culture refuses another player's territory).
 */
export declare const mayFoundCity: (
  goodyHut: GoodyHut,
  unit: PlayerUnit,
  ruleRegistry: RuleRegistry
) => boolean;
/**
 * v474.05's four slots (civd `UNITS.C` ~626 `enter_hut`, civ-clone/web-renderer#655): each always offered, so the one
 * roll that picks among them (`performRandomAction`) picks each as often, as `rand_scaled(4)` does. Each falls back as
 * the original does:
 * - a tribe: mercenaries if a city of anyone's is within 4 (or a `CanFoundCity` rule refuses the square), gold if the
 *   site is poor, otherwise a city;
 * - scrolls of ancient wisdom: an advance, but gold on the first turn, after 1000 AD, or with nothing to learn;
 * - 50 gold;
 * - barbarians: mercenaries near a city or before the player has one (civ-clone/web-renderer#172).
 *
 * Superseded by civ1-enhanced's "any hut outcome", under which `getAnyOutcomeRules` pick instead.
 */
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  cityRegistry?: CityRegistry,
  ruleRegistry?: RuleRegistry,
  turn?: Turn,
  year?: Year,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  randomNumberGenerator?: () => number,
  siteValueOf?: (tile: Tile) => number
) => Action[];
/**
 * The outcomes a hut has always offered, picked evenly among those whose conditions hold. Not registered here:
 * civ1-enhanced's "any hut outcome" set registers them, in place of the four slots. Their order is the order the one
 * roll picks from, so it stays as it was.
 */
export declare const getAnyOutcomeRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  cityRegistry?: CityRegistry,
  ruleRegistry?: RuleRegistry,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  randomNumberGenerator?: () => number
) => Action[];
export default getRules;
