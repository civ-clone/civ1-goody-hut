"use strict";
/**
 * The ids of the rules that place huts and choose what they give, so a rule set can name them
 * (civ-clone/web-renderer#1630, #655).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ANY_OUTCOME_RULES = exports.SLOT_RULES = exports.DISTRIBUTION_RULES = exports.RANDOM_HUTS_RULE = exports.PATTERNED_HUTS_RULE = void 0;
/** Huts where v474.05 puts them, from the world's seed (`lib/patterned`). Registered here. */
exports.PATTERNED_HUTS_RULE = 'civ1-goody-hut:world/built/patterned-huts';
/**
 * Huts at random: each land square a `Distribution` rule allows. Not registered here: civ1-enhanced's "huts at
 * random" set registers it, with the `Distribution` rules below, in place of `PATTERNED_HUTS_RULE`.
 */
exports.RANDOM_HUTS_RULE = 'civ1-goody-hut:world/built/random-huts';
/** Where a hut may go at random: on land, no nearer than 3 to another, on a 1 in 20 roll. Registered with it. */
exports.DISTRIBUTION_RULES = {
    ON_LAND: 'civ1-goody-hut:goody-hut/distribution/on-land',
    NO_HUT_WITHIN: 'civ1-goody-hut:goody-hut/distribution/no-hut-within',
    CHANCE: 'civ1-goody-hut:goody-hut/distribution/chance',
};
/**
 * v474.05's four slots, one of which a hut gives on an even roll, each falling back as the original does
 * (`Rules/GoodyHut/action`). Registered here.
 */
exports.SLOT_RULES = {
    TRIBE: 'civ1-goody-hut:goody-hut/action/tribe',
    SCROLLS: 'civ1-goody-hut:goody-hut/action/scrolls',
    GOLD: 'civ1-goody-hut:goody-hut/action/gold',
    BARBARIANS: 'civ1-goody-hut:goody-hut/action/barbarians',
};
/**
 * The outcomes a hut has always offered, picked evenly from those whose conditions hold (`Rules/GoodyHut/action`).
 * Not registered here: civ1-enhanced's "any hut outcome" set registers them, in place of `SLOT_RULES`.
 */
exports.ANY_OUTCOME_RULES = {
    ADVANCE: 'civ1-goody-hut:goody-hut/action/any-advance',
    CITY: 'civ1-goody-hut:goody-hut/action/any-city',
    GOLD: 'civ1-goody-hut:goody-hut/action/any-gold',
    BARBARIANS: 'civ1-goody-hut:goody-hut/action/any-barbarians',
};
//# sourceMappingURL=RuleIds.js.map