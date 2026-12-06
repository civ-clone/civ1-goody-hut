'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getAnyOutcomeRules =
  exports.getRules =
  exports.cityNearerThan =
  exports.goodSite =
  exports.unleashesBarbarians =
  exports.TRIBE_FROM_CITIES =
  exports.BARBARIANS_FROM_CITIES =
    void 0;
const GoodyHuts_1 = require('../../GoodyHuts');
const CityRegistry_1 = require('@civ-clone/core-city/CityRegistry');
const Terrains_1 = require('@civ-clone/civ1-world/Terrains');
const PlayerResearchRegistry_1 = require('@civ-clone/core-science/PlayerResearchRegistry');
const outcomes_1 = require('@civ-clone/base-goody-hut/lib/outcomes');
const RuleIds_1 = require('../../RuleIds');
const Turn_1 = require('@civ-clone/core-turn-based-game/Turn');
const Year_1 = require('@civ-clone/core-game-year/Year');
const Action_1 = require('@civ-clone/core-goody-hut/Rules/Action');
const civ1Distance_1 = require('@civ-clone/civ1-world/lib/civ1Distance');
const Criterion_1 = require('@civ-clone/core-rule/Criterion');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const Food_1 = require('@civ-clone/base-terrain-yield-food/Food');
const Production_1 = require('@civ-clone/base-terrain-yield-production/Production');
const RuleRegistry_1 = require('@civ-clone/core-rule/RuleRegistry');
const Trade_1 = require('@civ-clone/base-terrain-yield-trade/Trade');
// No city of any civilization is nearer than this to a hut that unleashes barbarians.
exports.BARBARIANS_FROM_CITIES = 4;
// No city of any civilization is nearer than this to a hut that holds a tribe, or the tribe are mercenaries.
exports.TRIBE_FROM_CITIES = 4;
/**
 * Whether a hut unleashes barbarians rather than mercenaries: v474.05's fourth outcome does when the player has a
 * city and no city of anyone's is within 4 squares (OpenCiv1 `Segment_1866`, 0x1b88).
 */
const unleashesBarbarians = (goodyHut, unit, cityRegistry) =>
  (0, outcomes_1.remoteFromCities)(
    goodyHut,
    unit,
    exports.BARBARIANS_FROM_CITIES,
    cityRegistry
  );
exports.unleashesBarbarians = unleashesBarbarians;
/** A hut's site is good enough for a tribe to have settled it: Grassland, Plains or River, scoring 150 or more. */
const goodSite = (goodyHut, unit) =>
  (0, outcomes_1.onTerrain)([
    Terrains_1.Grassland,
    Terrains_1.Plains,
    Terrains_1.River,
  ])(goodyHut) &&
  (0, outcomes_1.scoresAtLeast)(
    [
      [Food_1.default, 8],
      [Production_1.default, 3],
      [Trade_1.default, 1],
    ],
    150
  )(goodyHut, unit);
exports.goodSite = goodSite;
/**
 * Whether a standing city of anyone's is nearer than `distance` to the hut, as v474.05 measures it (`near_city` and
 * `map_dist`, civ1-world's `civ1Distance`).
 */
const cityNearerThan = (goodyHut, distance, cityRegistry) =>
  cityRegistry
    .entries()
    .some(
      (city) =>
        !city.destroyed() &&
        (0, civ1Distance_1.default)(city.tile(), goodyHut.tile()) < distance
    );
exports.cityNearerThan = cityNearerThan;
/** Whether the year is after 1000 AD. A game with no `YearRule` has no year, and it never is. */
const after1000AD = (year) => {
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
 * - a tribe: mercenaries if a city of anyone's is within 4, gold if the site is poor, otherwise a city;
 * - scrolls of ancient wisdom: an advance, but gold on the first turn, after 1000 AD, or with nothing to learn;
 * - 50 gold;
 * - barbarians: mercenaries near a city or before the player has one (civ-clone/web-renderer#172).
 *
 * Superseded by civ1-enhanced's "any hut outcome", under which `getAnyOutcomeRules` pick instead.
 */
const getRules = (
  playerResearchRegistry = PlayerResearchRegistry_1.instance,
  cityRegistry = CityRegistry_1.instance,
  ruleRegistry = RuleRegistry_1.instance,
  turn = Turn_1.instance,
  year = Year_1.instance,
  playerTreasuryRegistry,
  randomNumberGenerator
) => [
  new Action_1.default(
    RuleIds_1.SLOT_RULES.TRIBE,
    new Effect_1.default((goodyHut, unit) => {
      if (
        (0, exports.cityNearerThan)(
          goodyHut,
          exports.TRIBE_FROM_CITIES,
          cityRegistry
        )
      ) {
        return new GoodyHuts_1.Unit(
          goodyHut,
          unit,
          randomNumberGenerator,
          ruleRegistry
        );
      }
      if (!(0, exports.goodSite)(goodyHut, unit)) {
        return new GoodyHuts_1.Gold(goodyHut, unit, playerTreasuryRegistry);
      }
      return new GoodyHuts_1.City(goodyHut, unit, cityRegistry, ruleRegistry);
    })
  ),
  new Action_1.default(
    RuleIds_1.SLOT_RULES.SCROLLS,
    new Effect_1.default((goodyHut, unit) =>
      // The game's first turn is v474.05's turn 0.
      turn.value() <= 1 ||
      after1000AD(year) ||
      !(0, outcomes_1.advanceToLearn)(playerResearchRegistry)(goodyHut, unit)
        ? new GoodyHuts_1.Gold(goodyHut, unit, playerTreasuryRegistry)
        : new GoodyHuts_1.Advance(
            goodyHut,
            unit,
            playerResearchRegistry,
            randomNumberGenerator
          )
    )
  ),
  new Action_1.default(
    RuleIds_1.SLOT_RULES.GOLD,
    new Effect_1.default(
      (goodyHut, unit) =>
        new GoodyHuts_1.Gold(goodyHut, unit, playerTreasuryRegistry)
    )
  ),
  new Action_1.default(
    RuleIds_1.SLOT_RULES.BARBARIANS,
    new Effect_1.default((goodyHut, unit) =>
      cityRegistry.getByPlayer(unit.player()).length > 0 &&
      !(0, exports.cityNearerThan)(
        goodyHut,
        exports.BARBARIANS_FROM_CITIES,
        cityRegistry
      )
        ? new GoodyHuts_1.Barbarians(goodyHut, unit, ruleRegistry)
        : new GoodyHuts_1.Unit(
            goodyHut,
            unit,
            randomNumberGenerator,
            ruleRegistry
          )
    )
  ),
];
exports.getRules = getRules;
/**
 * The outcomes a hut has always offered, picked evenly among those whose conditions hold. Not registered here:
 * civ1-enhanced's "any hut outcome" set registers them, in place of the four slots. Their order is the order the one
 * roll picks from, so it stays as it was.
 */
const getAnyOutcomeRules = (
  playerResearchRegistry = PlayerResearchRegistry_1.instance,
  cityRegistry = CityRegistry_1.instance,
  ruleRegistry = RuleRegistry_1.instance,
  playerTreasuryRegistry,
  randomNumberGenerator
) => [
  // TODO: Have an action for when there are no actions ("The hut is long abandoned...")
  // Never a repeatable advance (Future Technology): v474.05 only offers an advance whose prerequisites are known, and
  //  a Future Technology's never are (OpenCivOne `UnitManagement.cs` `F0_1866_1931_FoundAncientWisdom`).
  new Action_1.default(
    RuleIds_1.ANY_OUTCOME_RULES.ADVANCE,
    new Criterion_1.default(
      (0, outcomes_1.advanceToLearn)(playerResearchRegistry)
    ),
    new Effect_1.default(
      (goodyHut, unit) =>
        new GoodyHuts_1.Advance(
          goodyHut,
          unit,
          playerResearchRegistry,
          randomNumberGenerator
        )
    )
  ),
  new Action_1.default(
    RuleIds_1.ANY_OUTCOME_RULES.CITY,
    new Criterion_1.default(
      (0, outcomes_1.onTerrain)([
        Terrains_1.Grassland,
        Terrains_1.Plains,
        Terrains_1.River,
      ])
    ),
    new Criterion_1.default(
      (0, outcomes_1.scoresAtLeast)(
        [
          [Food_1.default, 8],
          [Production_1.default, 3],
          [Trade_1.default, 1],
        ],
        150
      )
    ),
    new Criterion_1.default((0, outcomes_1.noCityWithin)(4, cityRegistry)),
    new Effect_1.default(
      (goodyHut, unit) =>
        new GoodyHuts_1.City(goodyHut, unit, cityRegistry, ruleRegistry)
    )
  ),
  new Action_1.default(
    RuleIds_1.ANY_OUTCOME_RULES.GOLD,
    new Effect_1.default(
      (goodyHut, unit) =>
        new GoodyHuts_1.Gold(goodyHut, unit, playerTreasuryRegistry)
    )
  ),
  // v474.05's fourth outcome: barbarians, or mercenaries near a city or before the player has one
  //  (civ-clone/web-renderer#172).
  new Action_1.default(
    RuleIds_1.ANY_OUTCOME_RULES.BARBARIANS,
    new Effect_1.default((goodyHut, unit) =>
      (0, exports.unleashesBarbarians)(goodyHut, unit, cityRegistry)
        ? new GoodyHuts_1.Barbarians(goodyHut, unit, ruleRegistry)
        : new GoodyHuts_1.Unit(
            goodyHut,
            unit,
            randomNumberGenerator,
            ruleRegistry
          )
    )
  ),
];
exports.getAnyOutcomeRules = getAnyOutcomeRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map
