/* Named positive extrema from CORE. Same date rules as BookStats. */
(function (global) {
  function yearOf(raw) {
    if (global.BookStats && typeof global.BookStats.yearOf === "function") {
      return global.BookStats.yearOf(raw);
    }
    if (raw == null) return "";
    const m = String(raw).match(/(\d{3,4})(?!.*\d)/);
    return m ? m[1] : "";
  }

  function yearNum(raw) {
    const y = yearOf(raw);
    return y ? Number(y) : null;
  }

  function fullLifeAge(p) {
    if (global.BookStats && typeof global.BookStats.fullLifeAge === "function") {
      return global.BookStats.fullLifeAge(p);
    }
    if (!p) return null;
    const b = yearNum(p.birth_date);
    const d = yearNum(p.death_date);
    if (b == null || d == null) return null;
    const age = d - b;
    if (age < 0 || age > 120) return null;
    return age;
  }

  function peopleMap(core) {
    return (core && core.people) || {};
  }

  function familiesMap(core) {
    return (core && core.families) || {};
  }

  function topTied(rows, scoreKey, idKey) {
    if (!rows.length) return { items: [], extra: 0 };
    let max = -Infinity;
    rows.forEach(function (r) {
      if (r[scoreKey] > max) max = r[scoreKey];
    });
    const tied = rows.filter(function (r) {
      return r[scoreKey] === max;
    });
    tied.sort(function (a, b) {
      if (b[scoreKey] !== a[scoreKey]) return b[scoreKey] - a[scoreKey];
      return String(a[idKey] || "").localeCompare(String(b[idKey] || ""), "ru");
    });
    return { items: tied.slice(0, 3), extra: Math.max(0, tied.length - 3) };
  }

  function longestLife(people) {
    const rows = [];
    Object.keys(people).forEach(function (id) {
      const p = people[id];
      const age = fullLifeAge(p);
      if (age == null) return;
      rows.push({
        personId: p.id || id,
        name: p.name || id,
        age: age,
        birthYear: yearOf(p.birth_date),
        deathYear: yearOf(p.death_date),
      });
    });
    return topTied(rows, "age", "personId");
  }

  function mostChildren(families) {
    const rows = [];
    Object.keys(families).forEach(function (id) {
      const fam = families[id];
      const n = (fam.children || []).length;
      if (n < 1) return;
      rows.push({
        familyId: fam.id || id,
        childCount: n,
        husbId: fam.husb || null,
        wifeId: fam.wife || null,
      });
    });
    return topTied(rows, "childCount", "familyId");
  }

  function marriageYear(fam) {
    const evs = fam.events || [];
    for (let i = 0; i < evs.length; i++) {
      const ev = evs[i];
      if (!ev || String(ev.type || "").toLowerCase() !== "marriage") continue;
      const y = yearNum(ev.date);
      if (y != null) return y;
    }
    return null;
  }

  function longestMarriage(core, families, people) {
    const rows = [];
    Object.keys(families).forEach(function (id) {
      const fam = families[id];
      if (!fam.husb || !fam.wife) return;
      const husb = people[fam.husb];
      const wife = people[fam.wife];
      if (!husb || !wife) return;
      const my = marriageYear(fam);
      const dh = yearNum(husb.death_date);
      const dw = yearNum(wife.death_date);
      if (my == null || dh == null || dw == null) return;
      const endYear = Math.min(dh, dw);
      const years = endYear - my;
      if (years < 1 || years > 80) return;
      rows.push({
        familyId: fam.id || id,
        years: years,
        marrYear: String(my),
        endYear: String(endYear),
        husbId: fam.husb,
        wifeId: fam.wife,
      });
    });
    return topTied(rows, "years", "familyId");
  }

  function oldestAtMarriage(families, people) {
    const husbRows = [];
    const wifeRows = [];
    Object.keys(families).forEach(function (id) {
      const fam = families[id];
      const my = marriageYear(fam);
      if (my == null) return;
      function pushRole(pid, dest) {
        const p = pid && people[pid];
        if (!p) return;
        const by = yearNum(p.birth_date);
        if (by == null) return;
        const age = my - by;
        if (age < 12 || age > 80) return;
        dest.push({
          personId: p.id || pid,
          name: p.name || pid,
          age: age,
          familyId: fam.id || id,
          marrYear: String(my),
        });
      }
      pushRole(fam.husb, husbRows);
      pushRole(fam.wife, wifeRows);
    });
    const h = topTied(husbRows, "age", "personId");
    const w = topTied(wifeRows, "age", "personId");
    if (!h.items.length && !w.items.length) return null;
    return {
      husb: h.items.length ? h.items : null,
      wife: w.items.length ? w.items : null,
      husbExtra: h.extra,
      wifeExtra: w.extra,
    };
  }

  function compute(core) {
    const people = peopleMap(core);
    const families = familiesMap(core);
    const life = longestLife(people);
    const kids = mostChildren(families);
    const marr = longestMarriage(core, families, people);
    return {
      longest_life: life.items,
      most_children: kids.items,
      longest_marriage: marr.items,
      oldest_at_marriage: oldestAtMarriage(families, people),
      extra: {
        longest_life: life.extra,
        most_children: kids.extra,
        longest_marriage: marr.extra,
      },
    };
  }

  global.BookRecords = {
    compute: compute,
    yearOf: yearOf,
  };
})(typeof window !== "undefined" ? window : this);
