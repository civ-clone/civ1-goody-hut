"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const GoodyHutRegistry_1 = require("@civ-clone/core-goody-hut/GoodyHutRegistry");
const entering_1 = require("@civ-clone/base-goody-hut/lib/entering");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const opensHuts_1 = require("../../lib/opensHuts");
const getRules = (goodyHutRegistry = GoodyHutRegistry_1.instance) => [
    new Moved_1.default(new Criterion_1.default(opensHuts_1.default), new Criterion_1.default((0, entering_1.onHut)(goodyHutRegistry)), new Effect_1.default((0, entering_1.enterHut)(goodyHutRegistry))),
    // A Barbarian or an aircraft scatters the hut: it's gone, and nobody gets anything (civ-clone/web-renderer#1638).
    new Moved_1.default(new Criterion_1.default((unit) => !(0, opensHuts_1.default)(unit)), new Criterion_1.default((0, entering_1.onHut)(goodyHutRegistry)), new Effect_1.default((unit) => {
        goodyHutRegistry.unregister(goodyHutRegistry.getByTile(unit.tile()));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map