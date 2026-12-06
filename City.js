'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.City = void 0;
const CityRegistry_1 = require('@civ-clone/core-city/CityRegistry');
const RuleRegistry_1 = require('@civ-clone/core-rule/RuleRegistry');
const City_1 = require('@civ-clone/base-goody-hut-city/City');
// A tribe that settles as one of your cities, built with its game's rules: a hut performs its action with no rules of
//  its own, so base-goody-hut-city's would build the city with the default registry's (civ-clone/civ1-goody-hut#6).
class City extends City_1.City {
  constructor(
    goodyHut,
    unit,
    cityRegistry = CityRegistry_1.instance,
    ruleRegistry = RuleRegistry_1.instance
  ) {
    super(goodyHut, unit, cityRegistry);
    this._ruleRegistry = ruleRegistry;
  }
  perform(ruleRegistry = this._ruleRegistry) {
    super.perform(ruleRegistry);
  }
}
exports.City = City;
City.transient = ['_ruleRegistry'];
exports.default = City;
//# sourceMappingURL=City.js.map
