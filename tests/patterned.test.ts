import { Advance, Barbarians, City, Gold, Unit } from '../GoodyHuts';
import { Desert, Grassland } from '@civ-clone/civ1-world/Terrains';
import action, {
  TRIBE_FROM_CITIES,
  getAnyOutcomeRules,
  cityNearerThan,
} from '../Rules/GoodyHut/action';
import ActionRule from '@civ-clone/core-goody-hut/Rules/Action';
import Air from '@civ-clone/base-unit-type-air/Air';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import { City as BaseCity } from '@civ-clone/base-goody-hut-city/City';
import Built from '@civ-clone/core-world/Rules/Built';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import GoodyHutRegistry from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import PlayerUnit from '@civ-clone/core-unit/Unit';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import World from '@civ-clone/core-world/World';
import Year from '@civ-clone/core-game-year/Year';
import built from '../Rules/World/built';
import { expect } from 'chai';
import patternedHut from '../lib/patterned';

// civ-clone/web-renderer#1630 and #655: v474.05's huts, where they stand (civd `MAP.C` ~587 `has_hut`) and what they
//  give (`UNITS.C` ~626 `enter_hut`).

// A square on an 80-column square map, measured as v474.05 measures (civ1-world's `civ1Distance`).
const map = {
  topology: () => ({
    logicalDelta: (x1: number, y1: number, x2: number, y2: number) => [
      x2 - x1,
      y2 - y1,
    ],
  }),
};

const square = (
  x: number,
  y: number,
  {
    land = true,
    terrain = new Grassland() as Terrain,
    value = 13,
  }: { land?: boolean; terrain?: Terrain; value?: number } = {}
): Tile =>
  ({
    x: () => x,
    y: () => y,
    map: () => map,
    // Straight-line, as today's rules measure.
    distanceFrom: (other: Tile): number =>
      Math.hypot(other.x() - x, other.y() - y),
    isLand: () => land,
    terrain: () => terrain,
    // For Civ1 Enhanced's any-outcome rules, which score the site as before.
    getSurroundingArea: () =>
      Object.assign([], {
        score: () => 200,
      }),
    // What civ1-world's `siteValue` would make of it.
    value: () => value,
  } as unknown as Tile);

const valueOf = (tile: Tile): number =>
  (tile as unknown as { value: () => number }).value();

describe('patterned huts (civ-clone/web-renderer#1630)', (): void => {
  describe('patternedHut', (): void => {
    it('picks a square of a block by the seed plus 8, out of 32', (): void => {
      // Block (0, 1): 11 + 8 + seed. Seed 0 is 19, past the block's 16 squares, so no hut; seed 13 is 32, & 31 is 0,
      //  so x & 3 = 0, y & 3 = 0; seed 14 moves it to 0, 1.
      expect(
        [0, 1, 2, 3].flatMap((x) =>
          [4, 5, 6, 7].filter((y) => patternedHut(x, y, 50, 0))
        )
      ).to.deep.equal([]);
      expect(patternedHut(0, 4, 50, 13)).true;
      expect(patternedHut(0, 5, 50, 13)).false;
      expect(patternedHut(0, 5, 50, 14)).true;
      // Block (1, 1): 13 + 11 + 8 = 32 with seed 0, so x & 3 = 0, y & 3 = 0.
      expect(patternedHut(4, 4, 50, 0)).true;
    });

    it('puts at most one hut in a block, in about one block in two, and none on the two rows at each pole', (): void => {
      let blocks = 0,
        withHut = 0;

      for (let seed = 0; seed < 64; seed++) {
        for (let blockX = 0; blockX < 20; blockX++) {
          for (let blockY = 0; blockY < 13; blockY++) {
            let huts = 0;

            for (let x = blockX * 4; x < blockX * 4 + 4; x++) {
              for (let y = blockY * 4; y < blockY * 4 + 4; y++) {
                if (patternedHut(x, y, 50, seed)) {
                  expect(y).to.be.within(2, 47);

                  huts++;
                }
              }
            }

            expect(huts).to.be.at.most(1);

            if (blockY > 0 && blockY < 12) {
              blocks++;
              withHut += huts;
            }
          }
        }
      }

      expect(withHut / blocks).to.equal(0.5);
    });
  });

  describe('when the world is built', (): void => {
    const build = (
      squares: Tile[],
      seed: number
    ): [GoodyHutRegistry, number] => {
      const goodyHutRegistry = new GoodyHutRegistry(),
        ruleRegistry = new RuleRegistry();
      let draws = 0;

      ruleRegistry.register(
        ...built(goodyHutRegistry, ruleRegistry, (): number => {
          draws++;

          return 0;
        })
      );

      ruleRegistry.process(Built, {
        entries: () => squares,
        height: () => 50,
        seed: () => seed,
      } as unknown as World);

      return [goodyHutRegistry, draws];
    };

    it('puts a hut on each land square the pattern picks, rolling nothing', (): void => {
      const squares: Tile[] = [];

      for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 12; y++) {
          squares.push(square(x, y));
        }
      }

      const [goodyHutRegistry, draws] = build(squares, 0);

      expect(
        goodyHutRegistry
          .entries()
          .map((hut: GoodyHut): string => `${hut.tile().x()},${hut.tile().y()}`)
      ).to.deep.equal(
        squares
          .filter((tile) => patternedHut(tile.x(), tile.y(), 50, 0))
          .map((tile) => `${tile.x()},${tile.y()}`)
      );
      expect(goodyHutRegistry.entries()).length.above(0);
      expect(draws).to.equal(0);
    });

    it('puts none on water', (): void => {
      const [goodyHutRegistry] = build([square(4, 4, { land: false })], 0);

      expect(patternedHut(4, 4, 50, 0)).true;
      expect(goodyHutRegistry.entries()).to.deep.equal([]);
    });
  });
});

describe('the four slots (civ-clone/web-renderer#655)', (): void => {
  const player = { civilization: () => ({}) } as unknown as Player,
    explorer = { player: () => player } as unknown as PlayerUnit;

  const slots = ({
    site = square(10, 10),
    cities = [] as [number, number][],
    ownCities = 0,
    turn = 10,
    year = -3000 as number | null,
    learnable = true,
    refused = false,
  } = {}): GoodyHutAction[] => {
    const ruleRegistry = new RuleRegistry(),
      hut = new GoodyHut(site, ruleRegistry),
      cityRegistry = {
        entries: () =>
          cities.map(([x, y]) => ({
            destroyed: () => false,
            tile: () => square(x, y),
          })),
        getByPlayer: () => new Array(ownCities).fill({}),
      } as unknown as CityRegistry,
      playerResearchRegistry = {
        getByPlayer: () => ({
          available: () => (learnable ? [{ repeatable: false }] : []),
        }),
      } as unknown as PlayerResearchRegistry;

    ruleRegistry.register(
      ...action(
        playerResearchRegistry,
        cityRegistry,
        ruleRegistry,
        { value: () => turn } as unknown as Turn,
        {
          value: () => {
            if (year === null) {
              throw new Error('no year');
            }

            return year;
          },
        } as unknown as Year,
        undefined,
        undefined,
        valueOf
      )
    );

    if (refused) {
      ruleRegistry.register(
        new CanFoundCity(
          new Effect(
            (tile: Tile, by: Player): boolean =>
              !(tile === site && by === player)
          )
        )
      );
    }

    return ruleRegistry.process(ActionRule, hut, explorer) as GoodyHutAction[];
  };

  const names = (actions: GoodyHutAction[]): string[] =>
    actions.map((action) => action.constructor.name);

  it('always offers all four, in order, so one roll picks each as often', (): void => {
    expect(names(slots({ ownCities: 1 }))).to.deep.equal([
      'City',
      'Advance',
      'Gold',
      'Barbarians',
    ]);
    expect(
      names(
        slots({
          site: square(10, 10, { land: true, terrain: new Desert() }),
          learnable: false,
        })
      )
    ).length(4);
  });

  describe('a tribe', (): void => {
    it('gives mercenaries when a city of anyone is nearer than 4, as v474.05 measures', (): void => {
      expect(TRIBE_FROM_CITIES).to.equal(4);
      // 3 across and 1 down is 3 by `map_dist`; 3 across and 2 down is 4.
      expect(slots({ cities: [[13, 11]] })[0]).instanceOf(Unit);
      expect(slots({ cities: [[13, 12]] })[0]).instanceOf(City);
    });

    it('gives mercenaries where a `CanFoundCity` rule refuses the player a city', (): void => {
      expect(slots({ refused: true })[0]).instanceOf(Unit);
      expect(slots({ refused: false })[0]).instanceOf(City);
    });

    it('gives gold on a poor site: worth under 13 as a city site, as v474.05 values it', (): void => {
      // Desert is worth 0 (civ1-world's `siteValue`), and v474.05 settles a tribe when the value `& 7` is over 4.
      expect(slots({ site: square(10, 10, { value: 0 }) })[0]).instanceOf(Gold);
      expect(slots({ site: square(10, 10, { value: 12 }) })[0]).instanceOf(
        Gold
      );
      expect(slots({ site: square(10, 10, { value: 13 }) })[0]).instanceOf(
        City
      );
      expect(slots({ site: square(10, 10, { value: 15 }) })[0]).instanceOf(
        City
      );
    });
  });

  describe('scrolls of ancient wisdom', (): void => {
    it('give an advance until 1000 AD, 1000 AD itself included', (): void => {
      expect(slots({ year: 1000 })[1]).instanceOf(Advance);
    });

    it('give gold after 1000 AD, on the first turn, or with nothing to learn', (): void => {
      expect(slots({ year: 1010 })[1]).instanceOf(Gold);
      expect(slots({ turn: 1 })[1]).instanceOf(Gold);
      expect(slots({ turn: 2 })[1]).instanceOf(Advance);
      expect(slots({ learnable: false })[1]).instanceOf(Gold);
    });

    it('give an advance in a game with no year', (): void => {
      expect(slots({ year: null })[1]).instanceOf(Advance);
    });
  });

  it('gives 50 gold', (): void => {
    expect(slots()[2]).instanceOf(Gold);
  });

  describe('barbarians', (): void => {
    it('are mercenaries before the player has a city, or near anyone’s', (): void => {
      expect(slots({ ownCities: 1 })[3]).instanceOf(Barbarians);
      expect(slots({ ownCities: 0 })[3]).instanceOf(Unit);
      expect(slots({ ownCities: 1, cities: [[13, 11]] })[3]).instanceOf(Unit);
      expect(slots({ ownCities: 1, cities: [[13, 12]] })[3]).instanceOf(
        Barbarians
      );
    });
  });

  it('measures from standing cities only', (): void => {
    const hut = { tile: () => square(10, 10) } as unknown as GoodyHut;

    expect(
      cityNearerThan(hut, 4, {
        entries: () => [{ destroyed: () => true, tile: () => square(10, 11) }],
      } as unknown as CityRegistry)
    ).false;
  });
});

describe("a hut's outcomes, in a game of their own", (): void => {
  // Each outcome is given the game's registries and random source, not the defaults (civ-clone/civ1-enhanced#24).
  const player = { civilization: () => ({}) } as unknown as Player,
    explorer = { player: () => player } as unknown as PlayerUnit,
    // A city of the player's at 11, 10: within 4 of the hut, so the tribe and the barbarians are mercenaries.
    near = {
      entries: () => [{ destroyed: () => false, tile: () => square(11, 10) }],
      getByPlayer: () => [{}],
    } as unknown as CityRegistry,
    // A city of the player's far away.
    far = {
      entries: () => [{ destroyed: () => false, tile: () => square(40, 40) }],
      getByPlayer: () => [{}],
    } as unknown as CityRegistry,
    playerResearchRegistry = {
      getByPlayer: () => ({ available: () => [{ repeatable: false }] }),
    } as unknown as PlayerResearchRegistry,
    playerTreasuryRegistry = {},
    rng = (): number => 0;

  const outcomes = (
    factory: (ruleRegistry: RuleRegistry) => ActionRule[],
    site: Tile = square(10, 10)
  ): [RuleRegistry, GoodyHutAction[]] => {
    const ruleRegistry = new RuleRegistry();

    ruleRegistry.register(...factory(ruleRegistry));

    return [
      ruleRegistry,
      ruleRegistry.process(
        ActionRule,
        new GoodyHut(site, ruleRegistry),
        explorer
      ) as GoodyHutAction[],
    ];
  };

  const expectOwn = (
    [ruleRegistry, actions]: [RuleRegistry, GoodyHutAction[]],
    expected: string[]
  ): void => {
    expect(names(actions)).deep.equal(expected);

    actions.forEach((action: any): void => {
      if (action instanceof City) {
        expect(action._cityRegistry).not.undefined;
        expect([near, far]).include(action._cityRegistry);
        expect(action._ruleRegistry).equal(ruleRegistry);
      }

      if (action instanceof Advance) {
        expect(action._playerResearchRegistry).equal(playerResearchRegistry);
        expect(action._randomNumberGenerator).equal(rng);
      }

      if (action instanceof Gold) {
        expect(action._playerTreasuryRegistry).equal(playerTreasuryRegistry);
      }

      if (action instanceof Unit) {
        expect(action._randomNumberGenerator).equal(rng);
        expect(action._ruleRegistry).equal(ruleRegistry);
      }

      if (action instanceof Barbarians) {
        expect(action._ruleRegistry).equal(ruleRegistry);
      }
    });
  };

  const names = (actions: GoodyHutAction[]): string[] =>
    actions.map((action) => action.constructor.name);

  const slots =
    (cityRegistry: CityRegistry, turn: number = 10) =>
    (ruleRegistry: RuleRegistry) =>
      action(
        playerResearchRegistry,
        cityRegistry,
        ruleRegistry,
        { value: () => turn } as unknown as Turn,
        { value: () => -3000 } as unknown as Year,
        playerTreasuryRegistry as never,
        rng,
        valueOf
      );

  const any = (cityRegistry: CityRegistry) => (ruleRegistry: RuleRegistry) =>
    getAnyOutcomeRules(
      playerResearchRegistry,
      cityRegistry,
      ruleRegistry,
      playerTreasuryRegistry as never,
      rng
    );

  it("v474.05's four slots", (): void => {
    expectOwn(outcomes(slots(far)), ['City', 'Advance', 'Gold', 'Barbarians']);
    expectOwn(outcomes(slots(near)), ['Unit', 'Advance', 'Gold', 'Unit']);
    // A poor site, and the first turn: the tribe and the scrolls are gold.
    expectOwn(outcomes(slots(far, 1), square(10, 10, { value: 0 })), [
      'Gold',
      'Gold',
      'Gold',
      'Barbarians',
    ]);
  });

  it('any outcome', (): void => {
    expectOwn(outcomes(any(far)), ['Advance', 'City', 'Gold', 'Barbarians']);
    // The stub square has no surroundings, so today's city check passes; the barbarians are mercenaries.
    expectOwn(outcomes(any(near)), ['Advance', 'City', 'Gold', 'Unit']);
  });

  it('the City given is built in the registry given, with the rules given', (): void => {
    const [ruleRegistry, [city]] = outcomes(slots(far)),
      performed: RuleRegistry[] = [],
      perform = BaseCity.prototype.perform;

    expect((city as any)._cityRegistry).equal(far);
    expect(City.transient).deep.equal(['_ruleRegistry']);

    BaseCity.prototype.perform = function (rules: RuleRegistry): void {
      performed.push(rules);
    };

    try {
      // As a hut performs it: with no rules of its own.
      city.perform();
    } finally {
      BaseCity.prototype.perform = perform;
    }

    expect(performed).deep.equal([ruleRegistry]);
  });
});

describe('a hut offers nothing to a unit that scatters it (civ-clone/web-renderer#1638)', (): void => {
  const offered = (
    factory: typeof action | typeof getAnyOutcomeRules,
    unit: PlayerUnit
  ): GoodyHutAction[] => {
    const ruleRegistry = new RuleRegistry(),
      cityRegistry = {
        entries: () => [],
        getByPlayer: () => [{}],
      } as unknown as CityRegistry,
      playerResearchRegistry = {
        getByPlayer: () => ({ available: () => [{ repeatable: false }] }),
      } as unknown as PlayerResearchRegistry;

    ruleRegistry.register(
      ...(factory as typeof action)(
        playerResearchRegistry,
        cityRegistry,
        ruleRegistry,
        { value: () => 10 } as unknown as Turn,
        { value: () => -3000 } as unknown as Year,
        undefined,
        undefined,
        valueOf
      )
    );

    return ruleRegistry.process(
      ActionRule,
      new GoodyHut(square(10, 10), ruleRegistry),
      unit
    ) as GoodyHutAction[];
  };

  const unitOf = (civilization: object, aircraft = false): PlayerUnit =>
    Object.assign(
      Object.create(aircraft ? Air.prototype : PlayerUnit.prototype),
      { player: () => ({ civilization: () => civilization }) }
    );

  [action, getAnyOutcomeRules].forEach((factory): void => {
    it(`${factory.name}: a barbarian or an aircraft is offered nothing, anyone else something`, (): void => {
      expect(offered(factory, unitOf(new Barbarian()))).to.deep.equal([]);
      expect(offered(factory, unitOf({}, true))).to.deep.equal([]);
      expect(offered(factory, unitOf({}))).length.above(0);
    });
  });
});
