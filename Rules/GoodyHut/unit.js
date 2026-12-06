"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.nearestCity = void 0;
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const GoodyHutRegistry_1 = require("@civ-clone/core-goody-hut/GoodyHutRegistry");
const Units_1 = require("@civ-clone/civ1-unit/Units");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Unit_1 = require("@civ-clone/base-goody-hut-unit/Rules/Unit");
const civ1Distance_1 = require("@civ-clone/civ1-world/lib/civ1Distance");
const core_random_1 = require("@civ-clone/core-random");
/**
 * The standing city nearest the square, of anyone's, as v474.05 measures (`near_city` and `map_dist`): the first
 * founded of those as near, or `null` with none.
 */
const nearestCity = (tile, cityRegistry) => cityRegistry
    .entries()
    .filter((city) => !city.destroyed())
    .reduce(([nearest, distance], city) => {
    const cityDistance = (0, civ1Distance_1.default)(tile, city.tile());
    return cityDistance < distance
        ? [city, cityDistance]
        : [nearest, distance];
}, [null, Infinity])[0];
exports.nearestCity = nearestCity;
/**
 * The mercenaries a hut gives: a Horseman or a Swordman at random (one roll), for the player, on the unit's square.
 * Each is homed in the nearest city, if that city is the player's own, and otherwise has no home, as v474.05 homes any
 * unit it makes (civd `UNITS.C` ~275 `create_unit`, civ-clone/web-renderer#655).
 */
const getRules = (goodyHutRegistry = GoodyHutRegistry_1.instance, randomNumberGenerator = core_random_1.instance, ruleRegistry = RuleRegistry_1.instance, cityRegistry = CityRegistry_1.instance) => [
    new Unit_1.default(new Effect_1.default((goodyHut, unit) => {
        const Units = [Units_1.Horseman, Units_1.Swordman], Mercenary = Units[Math.floor(Units.length * randomNumberGenerator())], home = (0, exports.nearestCity)(unit.tile(), cityRegistry);
        return new Mercenary(home !== null && home.player() === unit.player() ? home : null, unit.player(), unit.tile(), ruleRegistry);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=unit.js.map