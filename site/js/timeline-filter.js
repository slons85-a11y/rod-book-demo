/* Timeline coverage + type filters. file://, no npm. */
(function (global) {
  function eventsArray(core) {
    const raw = core && core.events;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (k) {
      return raw[k];
    }).filter(Boolean);
  }

  function datedEvents(core) {
    return eventsArray(core).filter(function (e) {
      return e && e.date;
    });
  }

  function uniqueTypes(events) {
    const seen = {};
    events.forEach(function (e) {
      if (e && e.type) seen[e.type] = true;
    });
    return Object.keys(seen);
  }

  const CORE_TYPE_ORDER = ["birth", "baptism", "marriage", "death", "burial"];

  function typeLabel(id, labels) {
    if (typeof labels === "function") {
      const s = labels(id);
      return s || id;
    }
    if (labels && typeof labels === "object") {
      const key = String(id);
      return labels[key] || labels[key.toLowerCase()] || id;
    }
    return id;
  }

  function orderedTypes(ids, labels) {
    const seen = {};
    const list = [];
    (ids || []).forEach(function (id) {
      if (!id || seen[id]) return;
      seen[id] = true;
      list.push(id);
    });
    const core = [];
    CORE_TYPE_ORDER.forEach(function (id) {
      if (seen[id]) core.push(id);
    });
    const rest = list.filter(function (id) {
      return CORE_TYPE_ORDER.indexOf(id) === -1;
    });
    rest.sort(function (a, b) {
      return String(typeLabel(a, labels)).localeCompare(String(typeLabel(b, labels)), "ru");
    });
    return core.concat(rest);
  }

  function selectedTypes(opts) {
    opts = opts || {};
    if (Array.isArray(opts.types)) {
      return opts.types.filter(Boolean);
    }
    if (opts.type && opts.type !== "all") return [opts.type];
    return [];
  }

  const MONTHS_NUM = {
    JAN: 1,
    FEB: 2,
    MAR: 3,
    APR: 4,
    MAY: 5,
    JUN: 6,
    JUL: 7,
    AUG: 8,
    SEP: 9,
    OCT: 10,
    NOV: 11,
    DEC: 12,
  };

  function firstDateBound(raw) {
    let s = String(raw || "").trim();
    if (!s) return "";
    const bet = s.match(/^BET\s+(.+)\s+AND\s+(.+)$/i);
    if (bet) s = bet[1].trim();
    const fromTo = s.match(/^FROM\s+(.+)\s+TO\s+(.+)$/i);
    if (fromTo) s = fromTo[1].trim();
    const pref = s.match(/^(ABT|ABOUT|CIR|CIRCA|CAL|EST|BEF|AFT)\s+(.+)$/i);
    if (pref) s = pref[2].trim();
    return s;
  }

  function parseDateParts(raw) {
    const s = firstDateBound(raw);
    if (!s) return null;
    const ym = s.match(/(\d{3,4})(?!.*\d)/);
    if (!ym) return null;
    const y = Number(ym[1]);
    let m = 0;
    let d = 0;
    const mon = s.match(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/i);
    if (mon) m = MONTHS_NUM[mon[1].toUpperCase()] || 0;
    const day = s.match(/^(\d{1,2})\b/);
    if (day && m) {
      const n = Number(day[1]);
      if (n >= 1 && n <= 31) d = n;
    }
    return { y: y, m: m, d: d };
  }

  function compareEventDates(a, b) {
    const pa = parseDateParts(a && a.date);
    const pb = parseDateParts(b && b.date);
    if (!pa && !pb) return 0;
    if (!pa) return 1;
    if (!pb) return -1;
    if (pa.y !== pb.y) return pa.y - pb.y;
    if (pa.m !== pb.m) return pa.m - pb.m;
    if (pa.d !== pb.d) return pa.d - pb.d;
    return 0;
  }

  function typeRank(type) {
    const i = CORE_TYPE_ORDER.indexOf(type);
    return i === -1 ? CORE_TYPE_ORDER.length : i;
  }

  function sortEvents(events, dir) {
    const dated = [];
    const undated = [];
    (events || []).forEach(function (e) {
      if (parseDateParts(e && e.date)) dated.push(e);
      else undated.push(e);
    });
    const sign = dir === "desc" ? -1 : 1;
    function tie(a, b) {
      const tr = typeRank(a && a.type) - typeRank(b && b.type);
      if (tr) return tr;
      const ida = String((a && a.id) || "");
      const idb = String((b && b.id) || "");
      if (ida || idb) {
        const c = ida.localeCompare(idb, "ru");
        if (c) return c;
      }
      const t = String((a && a.type) || "").localeCompare(String((b && b.type) || ""), "ru");
      if (t) return t;
      return String((a && a.place) || "").localeCompare(String((b && b.place) || ""), "ru");
    }
    dated.sort(function (a, b) {
      const c = compareEventDates(a, b);
      if (c) return sign * c;
      return tie(a, b);
    });
    undated.sort(tie);
    return dated.concat(undated);
  }

  function layoutApi() {
    return global.BookTreeLayout || {
      parentIds: function () { return []; },
      childIds: function () { return []; },
    };
  }

  function axisIds(core, rootId) {
    const people = (core && core.people) || {};
    const map = {};
    if (!rootId || !people[rootId]) {
      return { map: map, rootMissing: true };
    }
    const layout = layoutApi();
    function walk(startIds, neighbors) {
      const stack = startIds.slice();
      while (stack.length) {
        const id = stack.pop();
        if (!id || !people[id] || map[id]) continue;
        map[id] = true;
        neighbors(core, id).forEach(function (nid) {
          stack.push(nid);
        });
      }
    }
    map[rootId] = true;
    walk(layout.parentIds(core, rootId), layout.parentIds);
    walk(layout.childIds(core, rootId), layout.childIds);
    return { map: map, rootMissing: false };
  }

  function personSetForLine(core, rootId, line) {
    if (line === "all" || !line) return null;
    const axis = axisIds(core, rootId);
    if (line === "axis") {
      return { set: axis.map, rootMissing: axis.rootMissing };
    }
    const set = {};
    const people = (core && core.people) || {};
    Object.keys(people).forEach(function (id) {
      if (!axis.map[id]) set[id] = true;
    });
    return { set: set, rootMissing: false };
  }

  function eventInSet(core, e, set) {
    if (!e || !set) return true;
    if (e.person_id) return !!set[e.person_id];
    if (e.family_id) {
      const fam = core.families && core.families[e.family_id];
      if (!fam) return false;
      return !!(fam.husb && set[fam.husb]) || !!(fam.wife && set[fam.wife]);
    }
    return false;
  }

  function filterEvents(core, opts) {
    opts = opts || {};
    const line = opts.line || "all";
    const want = selectedTypes(opts);
    const rootId = opts.rootId;
    const dated = datedEvents(core);
    const types = uniqueTypes(dated);
    const cov = personSetForLine(core, rootId, line);
    if (cov && cov.rootMissing) {
      return { events: [], types: types, rootMissing: true };
    }
    let events = dated;
    if (cov && cov.set) {
      events = events.filter(function (e) {
        return eventInSet(core, e, cov.set);
      });
    }
    if (want.length) {
      const allow = {};
      want.forEach(function (t) {
        allow[t] = true;
      });
      events = events.filter(function (e) {
        return !!(e && allow[e.type]);
      });
    }
    events = sortEvents(events, opts.dir === "desc" ? "desc" : "asc");
    return { events: events, types: types, rootMissing: false };
  }

  global.BookTimeline = {
    axisIds: axisIds,
    filterEvents: filterEvents,
    orderedTypes: orderedTypes,
    CORE_TYPE_ORDER: CORE_TYPE_ORDER,
    parseDateParts: parseDateParts,
    compareEventDates: compareEventDates,
    sortEvents: sortEvents,
  };
})(typeof window !== "undefined" ? window : this);
