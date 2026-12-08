(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WordWorldStudyVocabulary = api;
})(typeof window === 'undefined' ? null : window, function() {
  'use strict';
  const probability = n => Number.isFinite(n) && n >= 0 && n <= 1;
  const spelling = word => word.toLowerCase().replace(/’/g, "'");

  function profile(report, answers = []) {
    if (!Number.isFinite(report?.estimate) || report.estimate < 0 || report.estimate > 20000 ||
        !Array.isArray(report.range) || report.range.length !== 2 || !report.range.every(Number.isFinite) ||
        report.range[0] > report.estimate || report.range[1] < report.estimate) return null;
    const width = Math.max(1.1, (report.range[1] - report.range[0]) / 3200);
    const sections = Array.isArray(report.sections) ? report.sections : [];
    const bands = Array.isArray(report.bandMastery) && report.bandMastery.length === 20 && report.bandMastery.every(probability)
      ? report.bandMastery : Array.from({length:20}, (_, i) => {
        const base = 1 / (1 + Math.exp((i + .5 - report.estimate / 1000) / width));
        const section = sections.find(row => row && row.lo <= i + 1 && row.hi >= i + 1 &&
          row.n >= 5 && probability(row.correct / row.n));
        return section ? base * .8 + .2 * Math.max(0, (section.correct / section.n - .25) / .75) : base;
      });
    return {
      bands,
      evidence:new Map(answers.filter(row => typeof row.word === 'string' && typeof row.correct === 'boolean')
        .map(row => [spelling(row.word), row.correct]))
    };
  }

  function order(catalog, index, learner) {
    if (!learner) return catalog;
    const rows = catalog.map((word, rank) => {
      const id = spelling(word.word);
      const band = Object.hasOwn(index, id) ? index[id] : null;
      let mastery = learner.bands[band - 1];
      const observed = learner.evidence.get(id);
      if (observed !== undefined) mastery = observed ? .97 : (mastery ?? .6) * .46;
      const adjustment = probability(mastery)
        ? .65 * Math.max(0, mastery - .56) + .22 * Math.max(0, .35 - mastery) -
          .34 * (1 - Math.min(1, Math.abs(mastery - .48) / .55))
        : 0;
      return {word, rank, score:rank / catalog.length + adjustment};
    });
    rows.sort((a, b) => a.score - b.score || a.rank - b.rank);
    return rows.map(row => row.word);
  }

  return {profile, order};
});
