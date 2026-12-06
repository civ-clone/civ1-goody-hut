"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const action_1 = require("./Rules/GoodyHut/action");
const action_performed_1 = require("./Rules/GoodyHut/action-performed");
const discovered_1 = require("./Rules/GoodyHut/discovered");
const unit_1 = require("./Rules/GoodyHut/unit");
const moved_1 = require("./Rules/Unit/moved");
const built_1 = require("./Rules/World/built");
const core_game_1 = require("@civ-clone/core-game");
const siteValue_1 = require("@civ-clone/civ1-world/lib/siteValue");
// Huts at random, and the outcomes a hut has always offered, picked evenly, are civ1-enhanced's to register: its
//  "huts at random" and "any hut outcome" sets hold them, in place of v474.05's patterned huts and four slots, which are
//  registered here (civ-clone/web-renderer#1630, #655).
const register = (game) => game.rules.register(...(0, action_1.default)(game.playerResearch, game.cities, game.rules, game.turn, game.year, game.playerTreasuries, game.rng, (tile) => (0, siteValue_1.default)(tile, game.terrainFeatures)), ...(0, action_performed_1.default)(game.engine), ...(0, discovered_1.default)(game.goodyHuts, game.engine, game.rng), ...(0, unit_1.default)(game.goodyHuts, game.rng, game.rules, game.cities), ...(0, moved_1.default)(game.goodyHuts), ...(0, built_1.default)(game.goodyHuts, game.rules, game.rng));
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map