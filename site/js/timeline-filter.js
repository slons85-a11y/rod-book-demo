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
    return Object.keys(seen).sort(function (a, b) {
      return String(a).localeCompare(String(b), "ru");
    });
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
    const type = opts.type || "all";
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
    if (type && type !== "all") {
      events = events.filter(function (e) {
        return e.type === type;
      });
    }
    events = events.slice().sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date));
    });
    return { events: events, types: types, rootMissing: false };
  }

  global.BookTimeline = {
    axisIds: axisIds,
    filterEvents: filterEvents,
  };
})(typeof window !== "undefined" ? window : this);
