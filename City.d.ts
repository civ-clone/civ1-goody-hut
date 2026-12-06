import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { City as BaseCity } from '@civ-clone/base-goody-hut-city/City';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Unit from '@civ-clone/core-unit/Unit';
export declare class City extends BaseCity {
  static readonly transient: string[];
  private _ruleRegistry;
  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    cityRegistry?: CityRegistry,
    ruleRegistry?: RuleRegistry
  );
  perform(ruleRegistry?: RuleRegistry): void;
}
export default City;
