/* Client-side stats snapshot from CORE. file://, no npm. */
(function (global) {
  function yearOf(raw) {
    if (raw == null) return "";
    const m = String(raw).match(/(\d{3,4})(?!.*\d)/);
    return m ? m[1] : "";
  }

  function yearNum(raw) {
    const y = yearOf(raw);
    return y ? Number(y) : null;
  }

  function sizeOf(x) {
    if (!x) return 0;
    if (Array.isArray(x)) return x.length;
    return Object.keys(x).length;
  }

  function peopleList(core) {
    const raw = (core && core.people) || {};
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (id) {
      return raw[id];
    }).filter(Boolean);
  }

  function familiesList(core) {
    const raw = (core && core.families) || {};
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (id) {
      return raw[id];
    }).filter(Boolean);
  }

  function layoutApi() {
    return global.BookTreeLayout || {
      parentIds: function () { return []; },
      childIds: function () { return []; },
      spouseIds: function () { return []; },
    };
  }

  function fullLifeAge(p) {
    if (!p) return null;
    const b = yearNum(p.birth_date);
    const d = yearNum(p.death_date);
    if (b == null || d == null) return null;
    const age = d - b;
    if (age < 0 || age > 120) return null;
    return age;
  }

  function mean1(arr) {
    if (!arr.length) return null;
    let s = 0;
    for (let i = 0; i < arr.length; i++) s += arr[i];
    return Math.round((s / arr.length) * 10) / 10;
  }

  function medianInt(arr) {
    if (!arr.length) return null;
    const s = arr.slice().sort(function (a, b) { return a - b; });
    const mid = Math.floor(s.length / 2);
    if (s.length % 2) return s[mid];
    return Math.round((s[mid - 1] + s[mid]) / 2);
  }

  const LIFE_BUCKETS = [
    { label: "0–19", lo: 0, hi: 19 },
    { label: "20–39", lo: 20, hi: 39 },
    { label: "40–59", lo: 40, hi: 59 },
    { label: "60–79", lo: 60, hi: 79 },
    { label: "80+", lo: 80, hi: 120 },
  ];

  const MARR_BUCKETS = [
    { label: "12–19", lo: 12, hi: 19 },
    { label: "20–24", lo: 20, hi: 24 },
    { label: "25–29", lo: 25, hi: 29 },
    { label: "30–39", lo: 30, hi: 39 },
    { label: "40+", lo: 40, hi: 80 },
  ];

  function makeHist(defs) {
    return defs.map(function (b) {
      return { label: b.label, count: 0, male: 0, female: 0 };
    });
  }

  function bumpHist(hist, defs, age, series) {
    for (let i = 0; i < defs.length; i++) {
      if (age >= defs[i].lo && age <= defs[i].hi) {
        hist[i].count += 1;
        if (series === "M" || series === "husb") hist[i].male += 1;
        if (series === "F" || series === "wife") hist[i].female += 1;
        return;
      }
    }
  }

  function groupLife(ages) {
    const n = ages.length;
    if (!n) return null;
    if (n < 3) return { n: n, mean: null, median: null };
    return { n: n, mean: mean1(ages), median: medianInt(ages) };
  }

  function surnameKey(surname) {
    const s = String(surname || "").trim().toLowerCase();
    if (!s) return "";
    if (/ская$/.test(s)) return s.replace(/ская$/, "ский");
    if (/цкая$/.test(s)) return s.replace(/цкая$/, "цкий");
    if (/[оеё]ва$/.test(s)) return s.slice(0, -1);
    if (/[иы]на$/.test(s)) return s.slice(0, -1);
    return s;
  }

  function firstGiven(given) {
    const s = String(given || "").trim();
    if (!s) return "";
    return s.split(/\s+/)[0];
  }

  function sexOf(p) {
    const s = p && p.sex ? String(p.sex).toUpperCase() : "";
    if (s === "M" || s === "F") return s;
    return "U";
  }

  function topN(entries, n, labelKey) {
    entries.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return String(a[labelKey] || "").localeCompare(String(b[labelKey] || ""), "ru");
    });
    return entries.slice(0, n);
  }

  function generationsFromRoot(core, rootId) {
    const people = (core && core.people) || {};
    const ids = Object.keys(people);
    if (!rootId || !people[rootId]) {
      return { ok: false, byId: {}, rows: [], unreachable: ids.length, distinct: 0 };
    }
    const layout = layoutApi();
    const byId = {};
    const q = [{ id: rootId, g: 0 }];
    byId[rootId] = 0;
    let qi = 0;
    function tryVisit(nid, ng) {
      if (!nid || !people[nid]) return;
      if (Object.prototype.hasOwnProperty.call(byId, nid)) {
        const old = byId[nid];
        if (Math.abs(ng) < Math.abs(old)) {
          byId[nid] = ng;
          q.push({ id: nid, g: ng });
        }
        return;
      }
      byId[nid] = ng;
      q.push({ id: nid, g: ng });
    }
    while (qi < q.length) {
      const cur = q[qi++];
      if (cur.g !== byId[cur.id]) continue;
      const g = cur.g;
      layout.parentIds(core, cur.id).forEach(function (pid) { tryVisit(pid, g - 1); });
      layout.childIds(core, cur.id).forEach(function (cid) { tryVisit(cid, g + 1); });
      layout.spouseIds(core, cur.id).forEach(function (sid) { tryVisit(sid, g); });
    }
    const counts = {};
    Object.keys(byId).forEach(function (id) {
      const g = byId[id];
      counts[g] = (counts[g] || 0) + 1;
    });
    const gs = Object.keys(counts).map(Number).sort(function (a, b) { return a - b; });
    const rows = gs.map(function (g) {
      return { g: g, count: counts[g] };
    });
    return {
      ok: true,
      byId: byId,
      rows: rows,
      unreachable: ids.length - Object.keys(byId).length,
      distinct: rows.length,
    };
  }

  function ancestorFill(core, rootId) {
    const people = (core && core.people) || {};
    if (!rootId || !people[rootId]) return null;
    const layout = layoutApi();
    const seen = {};
    let frontier = [rootId];
    for (let gen = 1; gen <= 4; gen++) {
      const next = [];
      const nextSeen = {};
      frontier.forEach(function (id) {
        layout.parentIds(core, id).forEach(function (pid) {
          if (!pid || !people[pid]) return;
          seen[pid] = true;
          if (!nextSeen[pid]) {
            nextSeen[pid] = true;
            next.push(pid);
          }
        });
      });
      frontier = next;
    }
    return { occupied: Object.keys(seen).length, slots: 30, gens: 4 };
  }

  function computeSurnames(people) {
    const lines = {};
    people.forEach(function (p) {
      const form = String(p.surname || "").trim();
      if (!form) return;
      const key = surnameKey(form);
      if (!key) return;
      if (!lines[key]) lines[key] = { forms: {}, count: 0 };
      lines[key].count += 1;
      lines[key].forms[form] = (lines[key].forms[form] || 0) + 1;
    });
    const items = Object.keys(lines).map(function (key) {
      const line = lines[key];
      const forms = Object.keys(line.forms).sort(function (a, b) {
        return a.localeCompare(b, "ru");
      });
      return {
        label: forms.join(" / "),
        count: line.count,
        merged: forms.length > 1,
      };
    });
    return { items: topN(items, 12, "label") };
  }

  function computeGivenNames(people) {
    const buckets = { M: {}, F: {} };
    people.forEach(function (p) {
      const sx = sexOf(p);
      if (sx !== "M" && sx !== "F") return;
      const name = firstGiven(p.given);
      if (!name) return;
      buckets[sx][name] = (buckets[sx][name] || 0) + 1;
    });
    function toList(map) {
      const items = Object.keys(map).map(function (name) {
        return { name: name, count: map[name] };
      });
      return topN(items, 8, "name");
    }
    return { M: toList(buckets.M), F: toList(buckets.F) };
  }

  function computeBirthPlaces(people, core) {
    const counts = {};
    people.forEach(function (p) {
      const name = String(p.birth_place || "").trim();
      if (!name) return;
      counts[name] = (counts[name] || 0) + 1;
    });
    const places = (core && core.places) || {};
    const items = Object.keys(counts).map(function (name) {
      const rec = !Array.isArray(places) ? places[name] : null;
      return {
        name: name,
        count: counts[name],
        placeId: rec && rec.id ? rec.id : null,
      };
    });
    return topN(items, 8, "name");
  }

  function computeOccupations(people) {
    const counts = {};
    let filled = 0;
    people.forEach(function (p) {
      (p.events || []).forEach(function (ev) {
        if (!ev || String(ev.type || "").toLowerCase() !== "occupation") return;
        const value = String(ev.value || "").trim();
        if (!value) return;
        filled += 1;
        counts[value] = (counts[value] || 0) + 1;
      });
    });
    if (filled < 3) return null;
    const items = Object.keys(counts).map(function (value) {
      return { value: value, count: counts[value] };
    });
    return topN(items, 8, "value");
  }

  function computeFertility(families) {
    if (!families.length) return null;
    const buckets = { "0": 0, "1": 0, "2": 0, "3": 0, "4": 0, "5plus": 0 };
    const withKids = [];
    families.forEach(function (fam) {
      const n = (fam.children || []).length;
      if (n >= 5) buckets["5plus"] += 1;
      else buckets[String(n)] += 1;
      if (n >= 1) withKids.push(n);
    });
    return {
      mean_children_if_any: withKids.length ? mean1(withKids) : null,
      buckets: buckets,
    };
  }

  function computeMarriages(core, families) {
    const people = (core && core.people) || {};
    let familiesWith = 0;
    const husbAges = [];
    const wifeAges = [];
    const hist = makeHist(MARR_BUCKETS);
    families.forEach(function (fam) {
      const marr = (fam.events || []).filter(function (ev) {
        return ev && String(ev.type || "").toLowerCase() === "marriage";
      });
      if (!marr.length) return;
      familiesWith += 1;
      let my = null;
      for (let i = 0; i < marr.length; i++) {
        const y = yearNum(marr[i].date);
        if (y != null) {
          my = y;
          break;
        }
      }
      if (my == null) return;
      function ageAt(pid, dest, series) {
        const p = pid && people[pid];
        if (!p) return;
        const by = yearNum(p.birth_date);
        if (by == null) return;
        const age = my - by;
        if (age < 12 || age > 80) return;
        dest.push(age);
        bumpHist(hist, MARR_BUCKETS, age, series);
      }
      ageAt(fam.husb, husbAges, "husb");
      ageAt(fam.wife, wifeAges, "wife");
    });
    let age = null;
    if (husbAges.length >= 5 || wifeAges.length >= 5) {
      age = {
        n: husbAges.length + wifeAges.length,
        median_husb: husbAges.length >= 5 ? medianInt(husbAges) : null,
        median_wife: wifeAges.length >= 5 ? medianInt(wifeAges) : null,
      };
    }
    return { families_with_marriage: familiesWith, age: age, hist: hist };
  }

  function compute(core, opts) {
    opts = opts || {};
    const order = opts.order || {};
    const people = peopleList(core);
    const families = familiesList(core);
    const personCount = people.length;
    const familyCount = families.length;
    const rootId = opts.rootId || order.root_person_id || (core.meta && core.meta.root_person_id);

    const sex = { M: 0, F: 0, U: 0 };
    let withBirthYear = 0;
    let withDeathYear = 0;
    let withBirthPlace = 0;
    let noFamc = 0;
    let noFams = 0;
    const lifeAll = [];
    const lifeM = [];
    const lifeF = [];
    const lifeHist = makeHist(LIFE_BUCKETS);

    people.forEach(function (p) {
      const sx = sexOf(p);
      sex[sx] += 1;
      if (yearOf(p.birth_date)) withBirthYear += 1;
      if (yearOf(p.death_date)) withDeathYear += 1;
      if (String(p.birth_place || "").trim()) withBirthPlace += 1;
      if (!(p.famc && p.famc.length)) noFamc += 1;
      if (!(p.fams && p.fams.length)) noFams += 1;
      const age = fullLifeAge(p);
      if (age == null) return;
      lifeAll.push(age);
      bumpHist(lifeHist, LIFE_BUCKETS, age, sx);
      if (sx === "M") lifeM.push(age);
      if (sx === "F") lifeF.push(age);
    });

    const gens = generationsFromRoot(core, rootId);
    const meta = (core && core.meta) || {};

    return {
      volume: {
        person_count: personCount,
        family_count: familyCount,
        event_count: sizeOf(core && core.events),
        place_count: sizeOf(core && core.places),
      },
      sex: sex,
      completeness: {
        with_birth_year: { n: withBirthYear, of: personCount },
        with_death_year: { n: withDeathYear, of: personCount },
        with_birth_place: { n: withBirthPlace, of: personCount },
        no_famc: { n: noFamc, of: personCount },
        no_fams: { n: noFams, of: personCount },
      },
      generations: gens,
      lifespan: {
        n: lifeAll.length,
        mean: lifeAll.length >= 3 ? mean1(lifeAll) : null,
        median: lifeAll.length >= 3 ? medianInt(lifeAll) : null,
        male: groupLife(lifeM),
        female: groupLife(lifeF),
        hist: lifeHist,
      },
      fertility: computeFertility(families),
      surnames: computeSurnames(people),
      birth_places: computeBirthPlaces(people, core),
      given_names: computeGivenNames(people),
      occupations: computeOccupations(people),
      marriages: computeMarriages(core, families),
      ancestor_fill: gens.ok ? ancestorFill(core, rootId) : null,
      disclaimer: {
        subset: !!meta.subset,
        max_people: meta.max_people || null,
        person_count: personCount,
      },
    };
  }

  global.BookStats = {
    yearOf: yearOf,
    compute: compute,
    generationsFromRoot: generationsFromRoot,
    fullLifeAge: fullLifeAge,
    surnameKey: surnameKey,
  };
})(typeof window !== "undefined" ? window : this);
