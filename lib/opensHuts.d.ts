import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether a unit opens a hut it moves onto. In v474.05 a Barbarian or an aircraft gets nothing from one (`enter_hut`,
 * civd `UNITS.C` ~626, returns at once for owner 0 or domain 1), but the square is marked entered all the same
 * (`CONTROL.C` ~946), so the hut is scattered (civ-clone/web-renderer#1638).
 */
export declare const opensHuts: (unit: Unit) => boolean;
export default opensHuts;
