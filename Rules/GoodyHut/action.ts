import { Advance, Barbarians, City, Gold, Unit } from '../../GoodyHuts';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import { Grassland, Plains, River } from '@civ-clone/civ1-world/Terrains';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  advanceToLearn,
  noCityWithin,
  onTerrain,
  remoteFromCities,
  scoresAtLeast,
} from '@civ-clone/base-goody-hut/lib/outcomes';
import { ANY_OUTCOME_RULES, SLOT_RULES } from '../../RuleIds';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import { Year, instance as yearInstance } from '@civ-clone/core-game-year/Year';
import Action from '@civ-clone/core-goody-hut/Rules/Action';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import opensHuts from '../../lib/opensHuts';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import civ1Distance from '@civ-clone/civ1-world/lib/civ1Distance';
import siteValue from '@civ-clone/civ1-world/lib/siteValue';
import Tile from '@civ-clone/core-world/Tile';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import PlayerUnit from '@civ-clone/core-unit/Unit';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';

// The treasuries a hut's gold goes to, typed from the action itself.
type PlayerTreasuryRegistry = ConstructorParameters<typeof Gold>[2];

// A hut offers nothing to a unit that scatters it: a Barbarian or an aircraft (civ-clone/web-renderer#1638).
const opensTo = (goodyHut: GoodyHut, unit: PlayerUnit): boolean =>
  opensHuts(unit);

// No city of any civilization is nearer than this to a hut that unleashes barbarians.
export const BARBARIANS_FROM_CITIES = 4;

// No city of any civilization is nearer than this to a hut that holds a tribe, or the tribe are mercenaries.
export const TRIBE_FROM_CITIES = 4;

/**
 * Whether a hut unleashes barbarians rather than mercenaries: v474.05's fourth outcome does when the player has a
 * city and no city of anyone's is within 4 squares (OpenCiv1 `Segment_1866`, 0x1b88).
 */
export const unleashesBarbarians = (
  goodyHut: GoodyHut,
  unit: PlayerUnit,
  cityRegistry: Pick<CityRegistry, 'entries' | 'getByPlayer'>
): boolean =>
  remoteFromCities(goodyHut, unit, BARBARIANS_FROM_CITIES, cityRegistry);

/**
 * A hut's site is good enough for a tribe to have settled it: v474.05 reads the square's value as a city site (civ1-world's
 * `siteValue`, civd `score_sites`) `& 7` and settles above 4, a value of 13 or more (civ-clone/web-renderer#289).
 */
export const goodSite = (
  goodyHut: GoodyHut,
  siteValueOf: (tile: Tile) => number = siteValue
): boolean => (siteValueOf(goodyHut.tile()) & 7) > 4;

/**
 * Whether a standing city of anyone's is nearer than `distance` to the hut, as v474.05 measures it (`near_city` and
 * `map_dist`, civ1-world's `civ1Distance`).
 */
export const cityNearerThan = (
  goodyHut: GoodyHut,
  distance: number,
  cityRegistry: Pick<CityRegistry, 'entries'>
): boolean =>
  cityRegistry
    .entries()
    .some(
      (city): boolean =>
        !city.destroyed() &&
        civ1Distance(city.tile(), goodyHut.tile()) < distance
    );

/**
 * Whether every `CanFoundCity` rule lets the entering unit's player have a city on the hut's square. None refuse in the
 * original game; an add-on may (Culture refuses another player's territory).
 */
export const mayFoundCity = (
  goodyHut: GoodyHut,
  unit: PlayerUnit,
  ruleRegistry: RuleRegistry
): boolean =>
  ruleRegistry
    .process(CanFoundCity, goodyHut.tile(), unit.player())
    .every((allowed: boolean): boolean => allowed);

/** Whether the year is after 1000 AD. A game with no `YearRule` has no year, and it never is. */
const after1000AD = (year: Year): boolean => {
  try {
    return year.value() > 1000;
  } catch (e) {
    return false;
  }
};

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
export const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  cityRegistry?: CityRegistry,
  ruleRegistry?: RuleRegistry,
  turn?: Turn,
  year?: Year,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  randomNumberGenerator?: () => number,
  siteValueOf?: (tile: Tile) => number
) => Action[] = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  cityRegistry: CityRegistry = cityRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  turn: Turn = turnInstance,
  year: Year = yearInstance,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  randomNumberGenerator?: () => number,
  // What the square's worth as a city site: civ1-world's `siteValue`, with the game's terrain features.
  siteValueOf: (tile: Tile) => number = siteValue
): Action[] => [
  new Action(
    SLOT_RULES.TRIBE,
    new Criterion(opensTo),
    new Effect((goodyHut: GoodyHut, unit: PlayerUnit): GoodyHutAction => {
      if (
        cityNearerThan(goodyHut, TRIBE_FROM_CITIES, cityRegistry) ||
        !mayFoundCity(goodyHut, unit, ruleRegistry)
      ) {
        return new Unit(goodyHut, unit, randomNumberGenerator, ruleRegistry);
      }

      if (!goodSite(goodyHut, siteValueOf)) {
        return new Gold(goodyHut, unit, playerTreasuryRegistry);
      }

      return new City(goodyHut, unit, cityRegistry, ruleRegistry);
    })
  ),
  new Action(
    SLOT_RULES.SCROLLS,
    new Criterion(opensTo),
    new Effect(
      (goodyHut: GoodyHut, unit: PlayerUnit): GoodyHutAction =>
        // The game's first turn is v474.05's turn 0.
        turn.value() <= 1 ||
        after1000AD(year) ||
        !advanceToLearn(playerResearchRegistry)(goodyHut, unit)
          ? new Gold(goodyHut, unit, playerTreasuryRegistry)
          : new Advance(
              goodyHut,
              unit,
              playerResearchRegistry,
              randomNumberGenerator
            )
    )
  ),
  new Action(
    SLOT_RULES.GOLD,
    new Criterion(opensTo),
    new Effect(
      (goodyHut: GoodyHut, unit: PlayerUnit): GoodyHutAction =>
        new Gold(goodyHut, unit, playerTreasuryRegistry)
    )
  ),
  new Action(
    SLOT_RULES.BARBARIANS,
    new Criterion(opensTo),
    new Effect(
      (goodyHut: GoodyHut, unit: PlayerUnit): GoodyHutAction =>
        cityRegistry.getByPlayer(unit.player()).length > 0 &&
        !cityNearerThan(goodyHut, BARBARIANS_FROM_CITIES, cityRegistry)
          ? new Barbarians(goodyHut, unit, ruleRegistry)
          : new Unit(goodyHut, unit, randomNumberGenerator, ruleRegistry)
    )
  ),
];

/**
 * The outcomes a hut has always offered, picked evenly among those whose conditions hold. Not registered here:
 * civ1-enhanced's "any hut outcome" set registers them, in place of the four slots. Their order is the order the one
 * roll picks from, so it stays as it was.
 */
export const getAnyOutcomeRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  cityRegistry?: CityRegistry,
  ruleRegistry?: RuleRegistry,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  randomNumberGenerator?: () => number
) => Action[] = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  cityRegistry: CityRegistry = cityRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  randomNumberGenerator?: () => number
): Action[] => [
  // TODO: Have an action for when there are no actions ("The hut is long abandoned...")
  // Never a repeatable advance (Future Technology): v474.05 only offers an advance whose prerequisites are known, and
  //  a Future Technology's never are (OpenCivOne `UnitManagement.cs` `F0_1866_1931_FoundAncientWisdom`).
  new Action(
    ANY_OUTCOME_RULES.ADVANCE,
    new Criterion(opensTo),
    new Criterion(advanceToLearn(playerResearchRegistry)),
    new Effect(
      (goodyHut: GoodyHut, unit: PlayerUnit) =>
        new Advance(
          goodyHut,
          unit,
          playerResearchRegistry,
          randomNumberGenerator
        )
    )
  ),
  new Action(
    ANY_OUTCOME_RULES.CITY,
    new Criterion(opensTo),
    new Criterion(onTerrain([Grassland, Plains, River])),
    new Criterion(
      scoresAtLeast(
        [
          [Food, 8],
          [Production, 3],
          [Trade, 1],
        ],
        150
      )
    ),
    new Criterion(noCityWithin(4, cityRegistry)),
    new Criterion((goodyHut: GoodyHut, unit: PlayerUnit): boolean =>
      mayFoundCity(goodyHut, unit, ruleRegistry)
    ),
    new Effect(
      (goodyHut: GoodyHut, unit: PlayerUnit) =>
        new City(goodyHut, unit, cityRegistry, ruleRegistry)
    )
  ),
  new Action(
    ANY_OUTCOME_RULES.GOLD,
    new Criterion(opensTo),
    new Effect(
      (goodyHut: GoodyHut, unit: PlayerUnit) =>
        new Gold(goodyHut, unit, playerTreasuryRegistry)
    )
  ),
  // v474.05's fourth outcome: barbarians, or mercenaries near a city or before the player has one
  //  (civ-clone/web-renderer#172).
  new Action(
    ANY_OUTCOME_RULES.BARBARIANS,
    new Criterion(opensTo),
    new Effect((goodyHut: GoodyHut, unit: PlayerUnit) =>
      unleashesBarbarians(goodyHut, unit, cityRegistry)
        ? new Barbarians(goodyHut, unit, ruleRegistry)
        : new Unit(goodyHut, unit, randomNumberGenerator, ruleRegistry)
    )
  ),
];

export default getRules;
