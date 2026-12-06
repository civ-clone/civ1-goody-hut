"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.opensHuts = void 0;
const Air_1 = require("@civ-clone/base-unit-type-air/Air");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/**
 * Whether a unit opens a hut it moves onto. In v474.05 a Barbarian or an aircraft gets nothing from one (`enter_hut`,
 * civd `UNITS.C` ~626, returns at once for owner 0 or domain 1), but the square is marked entered all the same
 * (`CONTROL.C` ~946), so the hut is scattered (civ-clone/web-renderer#1638).
 */
const opensHuts = (unit) => !(0, isBarbarian_1.default)(unit.player()) && !(unit instanceof Air_1.default);
exports.opensHuts = opensHuts;
exports.default = exports.opensHuts;
//# sourceMappingURL=opensHuts.js.map