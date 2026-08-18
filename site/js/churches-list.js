/* Churches = rites at a temple place. Heuristic as map-place isTemple. */
(function (global) {
  const TEMPLE_WORDS = ["церковь", "собор", "храм", "приход", "church", "cathedral", "chapel"];
  const RITE_TYPES = { baptism: true, christening: true, burial: true, marriage: true };

  function isCyrLetter(ch) {
    return /[0-9a-zа-я]/i.test(ch || "");
  }

  /* как map-place: trim, lower, ё→е, с./г. */
  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/\u00a0/g, " ")
      .replace(/(^|[,\s])([сг])\.\s*/g, "$1$2 ")
      .replace(/[,;]+/g, ",")
      .replace(/\s*,\s*/g, ",")
      .replace(/\s+/g, " ")
      .replace(/^\s+|\s+$/g, "")
      .replace(/\.+$/g, "");
  }

  function containsChunk(segment, alias) {
    if (!segment || !alias) return false;
    if (segment === alias) return true;
    let i = 0;
    while ((i = segment.indexOf(alias, i)) !== -1) {
      const before = i === 0 || !isCyrLetter(segment.charAt(i - 1));
      const after = i + alias.length >= segment.length || !isCyrLetter(segment.charAt(i + alias.length));
      if (before && after) return true;
      i += 1;
    }
    return false;
  }

  function isTempleName(name) {
    const n = normalize(name);
    if (!n) return false;
    for (let i = 0; i < TEMPLE_WORDS.length; i++) {
      if (containsChunk(n, TEMPLE_WORDS[i])) return true;
    }
    return false;
  }

  function placesArray(core) {
    const raw = core && core.places;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (k) {
      return raw[k];
    }).filter(Boolean);
  }

  function eventsArray(core) {
    const raw = core && core.events;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (k) {
      return raw[k];
    }).filter(Boolean);
  }

  function collectEvents(core) {
    const out = [];
    const seen = {};
    function add(ev, personId) {
      if (!ev) return;
      const typ = String(ev.type || "").toLowerCase();
      if (!RITE_TYPES[typ]) return;
      const pid = personId || ev.person_id || null;
      const key = (ev.id || "") + "|" + typ + "|" + (ev.date || "") + "|" + (ev.place || "") + "|" + (pid || "");
      if (seen[key]) return;
      seen[key] = true;
      out.push({
        eventId: ev.id || null,
        type: typ,
        date: ev.date || "",
        place: ev.place || "",
        personId: pid,
        familyId: ev.family_id || null,
      });
    }
    eventsArray(core).forEach(function (ev) {
      add(ev, ev.person_id);
    });
    const people = (core && core.people) || {};
    Object.keys(people).forEach(function (id) {
      const p = people[id];
      (p.events || []).forEach(function (ev) {
        add(ev, p.id || id);
      });
    });
    return out;
  }

  function list(core) {
    const byKey = {};
    placesArray(core).forEach(function (pl) {
      if (!pl || !isTempleName(pl.name || "")) return;
      const key = pl.id || normalize(pl.name);
      byKey[key] = {
        key: key,
        placeId: pl.id || null,
        name: pl.name || key,
        rites: [],
      };
    });

    let unmatchedRites = 0;
    collectEvents(core).forEach(function (ev) {
      const typ = ev.type;
      const isMust = typ === "baptism" || typ === "christening" || typ === "burial";
      const isShouldMarr = typ === "marriage";
      if (!isMust && !isShouldMarr) return;
      if (!ev.personId && isMust) {
        /* нет персоны — пропуск */
      }
      if (isMust && !ev.personId) return;
      if (!isTempleName(ev.place)) {
        if (isMust) unmatchedRites += 1;
        return;
      }
      if (isShouldMarr && !isTempleName(ev.place)) return;
      const nkey = normalize(ev.place);
      let temple = null;
      Object.keys(byKey).forEach(function (k) {
        if (temple) return;
        const t = byKey[k];
        if (normalize(t.name) === nkey || (t.placeId && t.placeId === ev.place)) temple = t;
      });
      if (!temple) {
        temple = { key: nkey, placeId: null, name: ev.place, rites: [] };
        byKey[nkey] = temple;
      }
      if (isShouldMarr && !ev.personId) {
        /* брак может быть семейным — всё равно показать, если есть место-храм */
      }
      temple.rites.push({
        eventId: ev.eventId,
        id: ev.eventId || "",
        type: ev.type,
        date: ev.date,
        place: ev.place || "",
        personId: ev.personId,
        familyId: ev.familyId || null,
      });
    });

    const temples = Object.keys(byKey)
      .map(function (k) {
        const t = byKey[k];
        if (global.BookTimeline && typeof global.BookTimeline.sortEvents === "function") {
          t.rites = global.BookTimeline.sortEvents(t.rites, "asc");
        }
        t.riteCount = t.rites.length;
        return t;
      })
      .filter(function (t) {
        return t.riteCount > 0;
      })
      .sort(function (a, b) {
        if (b.riteCount !== a.riteCount) return b.riteCount - a.riteCount;
        return String(a.name).localeCompare(String(b.name), "ru");
      });

    return { temples: temples, unmatchedRites: unmatchedRites };
  }

  global.BookChurches = {
    list: list,
    isTempleName: isTempleName,
  };
})(typeof window !== "undefined" ? window : this);
