(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WordWorldVocabularySizeEstimator = api;
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  const sections = [[1, 2], [3, 5], [6, 9], [10, 14], [15, 20]];
  const groups = [[1, 2], [3, 4], [5, 7], [8, 10], [11, 13], [14, 16], [17, 20]];
  const groupOf = groups.flatMap(([lo, hi], index) => Array(hi - lo + 1).fill(index));
  const known = [.94, .04, .005, .015];
  const guesses = [.05, .30, .60, .95];
  const widths = [.65, 1.4, 2.6, 4.2];
  const widthPrior = [.24, .32, .28, .16];
  const flexibleShare = .25;
  const structures = [], flexible = [];
  // A weak frequency prior prevents sparse sections from all shrinking toward 50%.
  const groupPriors = groups.map(([lo, hi]) => {
    const center = (21.5 - (lo + hi) / 2) / 22;
    const weights = Array.from({ length: 11 }, (_, index) => {
      const p = (index + .5) / 11;
      return p ** (2 * center - 1) * (1 - p) ** (1 - 2 * center);
    });
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    return weights.map(weight => weight / total);
  });

  const responseRates = (base, change, knowledge) => base.map((rate, outcome) => rate + change[outcome] * knowledge);
  for (const guess of guesses) {
    const base = [guess / 4, 3 * guess / 4, .76 * (1 - guess), .24 * (1 - guess)];
    const change = known.map((rate, outcome) => rate - base[outcome]);
    const grid = Array.from({ length: 11 }, (_, index) => ({
      p: index / 10, rates: responseRates(base, change, index / 10)
    }));
    flexible.push({ base, change, grid, prior: flexibleShare / guesses.length });
    for (let location = -1; location <= 21; location++) {
      widths.forEach((width, index) => {
        const mastery = groupOf.map((_, band) => 1 / (1 + Math.exp((band + .5 - location) / width)));
        structures.push({
          base, change, mastery, mean: mastery.reduce((sum, p) => sum + p, 0),
          rates: mastery.map(p => responseRates(base, change, p)),
          prior: (1 - flexibleShare) * widthPrior[index] / (23 * guesses.length)
        });
      });
    }
  }

  // Conditional on guessing behavior, the flexible model learns each frequency section separately.
  function fitSection(grid, outcomes, prior) {
    let likelihood = 0, first = 0, second = 0;
    for (let i = 0; i < grid.length; i++) {
      const { p, rates } = grid[i];
      let weight = prior[i];
      for (const outcome of outcomes) weight *= rates[outcome];
      likelihood += weight;
      first += weight * p;
      second += weight * p * p;
    }
    const mean = first / likelihood;
    return { likelihood, mean, variance: Math.max(0, second / likelihood - mean * mean) };
  }

  function fit(observations) {
    const grouped = groups.map(() => []);
    for (const [band, outcome] of observations) grouped[groupOf[band]].push(outcome);
    const components = structures.map(structure => {
      let weight = structure.prior;
      for (const [band, outcome] of observations) weight *= structure.rates[band][outcome];
      return { structure, weight, mean: structure.mean, variance: 0 };
    });
    for (const structure of flexible) {
      const localFits = grouped.map((outcomes, i) => fitSection(structure.grid, outcomes, groupPriors[i]));
      let weight = structure.prior, mean = 0, variance = 0;
      localFits.forEach((group, i) => {
        const [lo, hi] = groups[i], bands = hi - lo + 1;
        weight *= group.likelihood;
        mean += bands * group.mean;
        variance += bands * bands * group.variance;
      });
      components.push({ structure, localFits, weight, mean, variance });
    }

    const mass = components.reduce((sum, c) => sum + c.weight, 0);
    const mean = components.reduce((sum, c) => sum + c.mean * c.weight, 0) / mass;
    let variance = 0, flexibleWeight = 0;
    const bandMastery = Array(20).fill(0);
    const likelihoods = new Float64Array(80), covariances = new Float64Array(80);
    for (const component of components) {
      const { structure, localFits } = component;
      const weight = component.weight / mass, delta = component.mean - mean;
      if (localFits) flexibleWeight += weight;
      variance += weight * (component.variance + delta * delta);
      for (let band = 0; band < 20; band++) {
        const group = groupOf[band];
        const local = localFits?.[group];
        const mastery = local ? local.mean : structure.mastery[band];
        bandMastery[band] += weight * mastery;
        const localCovariance = local ? (groups[group][1] - groups[group][0] + 1) * local.variance : 0;
        for (let outcome = 0; outcome < 4; outcome++) {
          const event = structure.base[outcome] + structure.change[outcome] * mastery;
          const index = band * 4 + outcome;
          likelihoods[index] += weight * event;
          covariances[index] += weight * (delta * event + structure.change[outcome] * localCovariance);
        }
      }
    }
    // Law of total variance: the expected reduction is the variance of the next posterior mean.
    const gain = groupOf.map((_, band) => {
      let value = 0;
      for (let outcome = 0; outcome < 4; outcome++) {
        const index = band * 4 + outcome;
        value += covariances[index] ** 2 / likelihoods[index];
      }
      return value;
    });
    return { mean, variance, gain, flexibleWeight, bandMastery };
  }

  return { fit, sections };
});
