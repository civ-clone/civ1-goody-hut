/**
 * The ids of the rules that place huts and choose what they give, so a rule set can name them
 * (civ-clone/web-renderer#1630, #655).
 */
/** Huts where v474.05 puts them, from the world's seed (`lib/patterned`). Registered here. */
export declare const PATTERNED_HUTS_RULE =
  'civ1-goody-hut:world/built/patterned-huts';
/**
 * Huts at random: each land square a `Distribution` rule allows. Not registered here: civ1-enhanced's "huts at
 * random" set registers it, with the `Distribution` rules below, in place of `PATTERNED_HUTS_RULE`.
 */
export declare const RANDOM_HUTS_RULE =
  'civ1-goody-hut:world/built/random-huts';
/** Where a hut may go at random: on land, no nearer than 3 to another, on a 1 in 20 roll. Registered with it. */
export declare const DISTRIBUTION_RULES: {
  ON_LAND: string;
  NO_HUT_WITHIN: string;
  CHANCE: string;
};
/**
 * v474.05's four slots, one of which a hut gives on an even roll, each falling back as the original does
 * (`Rules/GoodyHut/action`). Registered here.
 */
export declare const SLOT_RULES: {
  TRIBE: string;
  SCROLLS: string;
  GOLD: string;
  BARBARIANS: string;
};
/**
 * The outcomes a hut has always offered, picked evenly from those whose conditions hold (`Rules/GoodyHut/action`).
 * Not registered here: civ1-enhanced's "any hut outcome" set registers them, in place of `SLOT_RULES`.
 */
export declare const ANY_OUTCOME_RULES: {
  ADVANCE: string;
  CITY: string;
  GOLD: string;
  BARBARIANS: string;
};
