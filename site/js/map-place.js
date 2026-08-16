/* Match CORE places to gazetteer anchors. file://, no geocoder. */
(function (global) {
  function placesArray(core) {
    const raw = core && core.places;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (k) {
      return raw[k];
    }).filter(Boolean);
  }

  function peopleList(core) {
    const raw = (core && core.people) || {};
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map(function (id) {
      return raw[id];
    }).filter(Boolean);
  }

  function isCyrLetter(ch) {
    return /[0-9a-zа-я]/i.test(ch || "");
  }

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

  function isTemple(segment) {
    const s = normalize(segment);
    return /церковь|собор|храм|приход/.test(s);
  }

  function splitParts(name) {
    return String(name || "")
      .split(",")
      .map(function (p) {
        return p.trim();
      })
      .filter(Boolean);
  }

  function findAnchorForSegment(segment, gazetteer) {
    const seg = normalize(segment);
    if (!seg) return null;
    const anchors = (gazetteer && gazetteer.anchors) || [];
    let best = null;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const aliases = a.aliases || [];
      let hit = false;
      for (let j = 0; j < aliases.length; j++) {
        const al = normalize(aliases[j]);
        if (al && containsChunk(seg, al)) {
          hit = true;
          break;
        }
      }
      if (!hit) continue;
      if (!best) best = a;
      else if (best.kind === "region" && a.kind === "settlement") best = a;
    }
    return best;
  }

  function matchPlace(name, gazetteer) {
    const parts = splitParts(name);
    if (!parts.length) return null;
    let start = 0;
    if (isTemple(parts[0])) {
      if (parts.length < 2) return null;
      start = 1;
    }
    for (let i = start; i < parts.length; i++) {
      const hit = findAnchorForSegment(parts[i], gazetteer);
      if (hit) return hit;
    }
    return null;
  }

  function uniqueIds(list) {
    const seen = {};
    const out = [];
    (list || []).forEach(function (id) {
      if (!id || seen[id]) return;
      seen[id] = true;
      out.push(id);
    });
    return out;
  }

  function birthCountForPlace(people, placeName) {
    const name = String(placeName || "").trim();
    if (!name) return 0;
    let n = 0;
    people.forEach(function (p) {
      if (String(p.birth_place || "").trim() === name) n += 1;
    });
    return n;
  }

  function refsPeople(place) {
    const ids = [];
    (place.refs || []).forEach(function (ref) {
      if (ref && ref.person_id) ids.push(ref.person_id);
    });
    return uniqueIds(ids);
  }

  function pinRadiusStep(weight) {
    if (weight >= 20) return 3;
    if (weight >= 8) return 2;
    if (weight >= 3) return 1;
    return 0;
  }

  function place(core, gazetteer) {
    const gaz = gazetteer || { version: 1, anchors: [] };
    const places = placesArray(core);
    const people = peopleList(core);
    const groups = {};
    const unmatched = [];

    places.forEach(function (pl) {
      if (!pl) return;
      const hit = matchPlace(pl.name || "", gaz);
      if (!hit) {
        unmatched.push({ id: pl.id, name: pl.name || pl.id });
        return;
      }
      if (!groups[hit.id]) {
        groups[hit.id] = { anchor: hit, places: [] };
      }
      groups[hit.id].places.push(pl);
    });

    const birthByAnchor = {};
    const bornPeople = {};
    people.forEach(function (p) {
      const bp = String(p.birth_place || "").trim();
      if (!bp) return;
      const hit = matchPlace(bp, gaz);
      if (!hit) return;
      birthByAnchor[hit.id] = (birthByAnchor[hit.id] || 0) + 1;
      if (!bornPeople[hit.id]) bornPeople[hit.id] = [];
      bornPeople[hit.id].push(p);
    });

    const pins = Object.keys(groups).map(function (aid) {
      const g = groups[aid];
      const a = g.anchor;
      const placeIds = g.places.map(function (p) {
        return p.id;
      });
      const placeNames = g.places.map(function (p) {
        return { id: p.id, name: p.name || p.id };
      });
      let primary = g.places[0];
      let bestBirth = -1;
      let bestRefs = -1;
      g.places.forEach(function (pl) {
        const b = birthCountForPlace(people, pl.name);
        const r = (pl.refs || []).length;
        if (b > bestBirth || (b === bestBirth && r > bestRefs)) {
          bestBirth = b;
          bestRefs = r;
          primary = pl;
        }
      });
      let weight = birthByAnchor[aid] || 0;
      const weightSource = weight > 0 ? "births" : "refs";
      if (!weight) {
        const fromRefs = [];
        g.places.forEach(function (pl) {
          refsPeople(pl).forEach(function (id) {
            fromRefs.push(id);
          });
        });
        weight = uniqueIds(fromRefs).length;
      }
      const born = (bornPeople[aid] || []).slice().sort(function (x, y) {
        return String(x.name || "").localeCompare(String(y.name || ""), "ru");
      });
      return {
        anchorId: a.id,
        label: a.label,
        kind: a.kind || "settlement",
        lat: a.lat,
        lon: a.lon,
        weight: weight,
        weightSource: weightSource,
        placeIds: placeIds,
        primaryPlaceId: primary && primary.id,
        placeNames: placeNames,
        born: born.slice(0, 5).map(function (p) {
          return { id: p.id, name: p.name };
        }),
        radiusStep: pinRadiusStep(weight),
      };
    });

    pins.sort(function (a, b) {
      if (b.weight !== a.weight) return b.weight - a.weight;
      return String(a.label).localeCompare(String(b.label), "ru");
    });

    unmatched.sort(function (a, b) {
      return String(a.name).localeCompare(String(b.name), "ru");
    });

    const arcCounts = {};
    people.forEach(function (p) {
      const b = String(p.birth_place || "").trim();
      const d = String(p.death_place || "").trim();
      if (!b || !d) return;
      const from = matchPlace(b, gaz);
      const to = matchPlace(d, gaz);
      if (!from || !to || from.id === to.id) return;
      const key = from.id + "\t" + to.id;
      arcCounts[key] = (arcCounts[key] || 0) + 1;
    });
    const arcs = Object.keys(arcCounts).map(function (key) {
      const parts = key.split("\t");
      return { fromId: parts[0], toId: parts[1], count: arcCounts[key] };
    });

    return {
      pins: pins,
      unmatched: unmatched,
      arcs: arcs,
      stats: {
        placesTotal: places.length,
        placesOnMap: places.length - unmatched.length,
        pinCount: pins.length,
      },
    };
  }

  global.BookMap = {
    matchPlace: matchPlace,
    place: place,
    normalize: normalize,
  };
})(typeof window !== "undefined" ? window : this);
