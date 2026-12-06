import {
  GoodyHutRegistry,
  instance as goodyHutRegistryInstance,
} from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import { enterHut, onHut } from '@civ-clone/base-goody-hut/lib/entering';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import opensHuts from '../../lib/opensHuts';

export const getRules: (goodyHutRegistry?: GoodyHutRegistry) => Moved[] = (
  goodyHutRegistry: GoodyHutRegistry = goodyHutRegistryInstance
): Moved[] => [
  new Moved(
    new Criterion(opensHuts),
    new Criterion(onHut(goodyHutRegistry)),
    new Effect(enterHut(goodyHutRegistry))
  ),
  // A Barbarian or an aircraft scatters the hut: it's gone, and nobody gets anything (civ-clone/web-renderer#1638).
  new Moved(
    new Criterion((unit: Unit): boolean => !opensHuts(unit)),
    new Criterion(onHut(goodyHutRegistry)),
    new Effect((unit: Unit): void => {
      goodyHutRegistry.unregister(goodyHutRegistry.getByTile(unit.tile())!);
    })
  ),
];

export default getRules;
