
const fs = require('fs');
const vm = require('vm');
const path = process.argv[1];
const files = [
  'site/data/core.js',
  'site/order.js',
  'site/js/tree-layout.js',
  'site/js/stats-compute.js',
];
const ctx = { console, window: {} };
ctx.window = ctx;
ctx.global = ctx;
vm.createContext(ctx);
for (const f of files) {
  vm.runInContext(fs.readFileSync(require('path').join(path, f), 'utf8'), ctx, { filename: f });
}
const core = ctx.CORE_DATA || ctx.window.CORE_DATA;
const order = ctx.ORDER || ctx.window.ORDER;
const BookStats = ctx.BookStats || ctx.window.BookStats;
const snap = BookStats.compute(core, { rootId: order.root_person_id, order });
const petrov = (snap.surnames.items || []).find(x => /Петров/.test(x.label));
const out = {
  volume: snap.volume,
  sex: snap.sex,
  sexSum: snap.sex.M + snap.sex.F + snap.sex.U,
  birth: snap.completeness.with_birth_year,
  gensOk: snap.generations.ok,
  gensRows: snap.generations.rows,
  gensSum: (snap.generations.rows||[]).reduce((s,r)=>s+r.count,0),
  unreachable: snap.generations.unreachable,
  distinct: snap.generations.distinct,
  life: { n: snap.lifespan.n, mean: snap.lifespan.mean, median: snap.lifespan.median, male: snap.lifespan.male, female: snap.lifespan.female },
  fertBuckets: snap.fertility && snap.fertility.buckets,
  fertSum: snap.fertility && Object.values(snap.fertility.buckets).reduce((a,b)=>a+b,0),
  fertMean: snap.fertility && snap.fertility.mean_children_if_any,
  petrov: petrov,
  topSurnames: snap.surnames.items.slice(0,5),
  places: snap.birth_places,
  namesM: snap.given_names.M.slice(0,3),
  namesF: snap.given_names.F.slice(0,3),
  occ: snap.occupations && snap.occupations.slice(0,5),
  marr: snap.marriages,
  fill: snap.ancestor_fill,
  disc: snap.disclaimer,
  yearOfSample: BookStats.yearOf('18 DEC 1891'),
  keyPetrova: BookStats.surnameKey('Петрова'),
  keyPetrov: BookStats.surnameKey('Петров'),
};
console.log(JSON.stringify(out, null, 2));
