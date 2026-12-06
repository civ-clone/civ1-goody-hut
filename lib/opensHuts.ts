import Air from '@civ-clone/base-unit-type-air/Air';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/**
 * Whether a unit opens a hut it moves onto. In v474.05 a Barbarian or an aircraft gets nothing from one (`enter_hut`,
 * civd `UNITS.C` ~626, returns at once for owner 0 or domain 1), but the square is marked entered all the same
 * (`CONTROL.C` ~946), so the hut is scattered (civ-clone/web-renderer#1638).
 */
export const opensHuts = (unit: Unit): boolean =>
  !isBarbarian(unit.player()) && !(unit instanceof Air);

export default opensHuts;
