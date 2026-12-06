import goodyHutAction from './Rules/GoodyHut/action';
import goodyHutActionPerformed from './Rules/GoodyHut/action-performed';
import goodyHutDiscovered from './Rules/GoodyHut/discovered';
import goodyHutUnit from './Rules/GoodyHut/unit';
import unitMoved from './Rules/Unit/moved';
import worldBuilt from './Rules/World/built';
import { Game, defaultGame } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import siteValue from '@civ-clone/civ1-world/lib/siteValue';

// Huts at random, and the outcomes a hut has always offered, picked evenly, are civ1-enhanced's to register: its
//  "huts at random" and "any hut outcome" sets hold them, in place of v474.05's patterned huts and four slots, which are
//  registered here (civ-clone/web-renderer#1630, #655).
export const register = (game: Game): void =>
  game.rules.register(
    ...goodyHutAction(
      game.playerResearch,
      game.cities,
      game.rules,
      game.turn,
      game.year,
      game.playerTreasuries,
      game.rng,
      (tile: Tile): number => siteValue(tile, game.terrainFeatures)
    ),
    ...goodyHutActionPerformed(game.engine),
    ...goodyHutDiscovered(game.goodyHuts, game.engine, game.rng),
    ...goodyHutUnit(game.goodyHuts, game.rng, game.rules, game.cities),
    ...unitMoved(game.goodyHuts),
    ...worldBuilt(game.goodyHuts, game.rules, game.rng)
  );

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
