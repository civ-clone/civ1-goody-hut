import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { City as BaseCity } from '@civ-clone/base-goody-hut-city/City';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Unit from '@civ-clone/core-unit/Unit';

// A tribe that settles as one of your cities, built with its game's rules: a hut performs its action with no rules of
//  its own, so base-goody-hut-city's would build the city with the default registry's (civ-clone/civ1-goody-hut#6).
export class City extends BaseCity {
  static readonly transient = ['_ruleRegistry'];
  private _ruleRegistry: RuleRegistry;

  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    cityRegistry: CityRegistry = cityRegistryInstance,
    ruleRegistry: RuleRegistry = ruleRegistryInstance
  ) {
    super(goodyHut, unit, cityRegistry);

    this._ruleRegistry = ruleRegistry;
  }

  perform(ruleRegistry: RuleRegistry = this._ruleRegistry): void {
    super.perform(ruleRegistry);
  }
}

export default City;
