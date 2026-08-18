/* Display names: married women get (maiden surname) in parentheses. */
(function (global) {
  function surnameKey(surname) {
    const s = String(surname || "").trim().toLowerCase();
    if (!s) return "";
    if (/ская$/.test(s)) return s.replace(/ская$/, "ский");
    if (/цкая$/.test(s)) return s.replace(/цкая$/, "цкий");
    if (/[оеё]ва$/.test(s)) return s.slice(0, -1);
    if (/[иы]на$/.test(s)) return s.slice(0, -1);
    return s;
  }

  function feminineSurname(surname) {
    const s = String(surname || "").trim();
    if (!s) return "";
    if (/[ая]$/i.test(s) && !/[оеё]ва$/i.test(s) && !/[иы]на$/i.test(s)) {
      // already looks feminine (кроме -ова/-ина handled below as female)
    }
    if (/ская$/i.test(s) || /цкая$/i.test(s) || /[оеё]ва$/i.test(s) || /[иы]на$/i.test(s) || /ая$/i.test(s)) {
      return s;
    }
    if (/ский$/i.test(s)) return s.replace(/ский$/i, "ская");
    if (/цкий$/i.test(s)) return s.replace(/цкий$/i, "цкая");
    if (/ой$/i.test(s)) return s.replace(/ой$/i, "ая");
    if (/ий$/i.test(s)) return s.replace(/ий$/i, "ая");
    if (/ын$/i.test(s) || /ин$/i.test(s) || /ов$/i.test(s) || /ев$/i.test(s) || /ёв$/i.test(s)) {
      return s + "а";
    }
    return s;
  }

  function fatherOf(core, person) {
    if (!core || !person || !person.famc || !person.famc.length) return null;
    const fam = core.families && core.families[person.famc[0]];
    if (!fam || !fam.husb) return null;
    return (core.people && core.people[fam.husb]) || null;
  }

  function firstHusband(core, person) {
    if (!core || !person || !person.fams || !person.fams.length) return null;
    for (let i = 0; i < person.fams.length; i++) {
      const fam = core.families && core.families[person.fams[i]];
      if (!fam) continue;
      const hid = fam.husb;
      if (hid && core.people && core.people[hid]) return core.people[hid];
    }
    return null;
  }

  function maidenSurname(person, core) {
    if (!person) return "";
    if (person.maiden_surname) return String(person.maiden_surname).trim();
    if (String(person.sex || "").toUpperCase() !== "F") return "";

    const father = fatherOf(core, person);
    if (father && father.surname) {
      return feminineSurname(father.surname);
    }

    const husb = firstHusband(core, person);
    if (husb && husb.surname && person.surname) {
      const married = feminineSurname(husb.surname);
      if (surnameKey(person.surname) !== surnameKey(married)) {
        // в файле записана девичья, замужняя не подставлена
        return String(person.surname).trim();
      }
    }
    return "";
  }

  function marriedSurname(person, core) {
    if (!person || String(person.sex || "").toUpperCase() !== "F") return "";
    const husb = firstHusband(core, person);
    if (!husb || !husb.surname) return "";
    return feminineSurname(husb.surname);
  }

  /**
   * Женщины: «Имя Отчество Фамилия (Девичья)» когда девичья известна и отличается
   * от отображаемой фамилии. Если в данных девичья как основная, а муж другая линия —
   * показываем замужнюю + (девичья).
   */
  function displayName(person, core) {
    if (!person) return "";
    const base = person.name || person.id || "";
    if (String(person.sex || "").toUpperCase() !== "F") return base;

    const maiden = maidenSurname(person, core);
    if (!maiden) return base;

    const married = marriedSurname(person, core);
    const curKey = surnameKey(person.surname);
    const maidenKey = surnameKey(maiden);
    const marriedKey = surnameKey(married);

    if (married && marriedKey && maidenKey && marriedKey !== maidenKey) {
      if (curKey === maidenKey) {
        const given = (person.given || "").trim();
        if (given) return given + " " + married + " (" + maiden + ")";
        return married + " (" + maiden + ")";
      }
      if (curKey === marriedKey) {
        return base + " (" + maiden + ")";
      }
    }

    if (maidenKey && curKey && maidenKey !== curKey) {
      return base + " (" + maiden + ")";
    }

    return base;
  }

  function displaySurnameLine(person, core) {
    if (!person) return "";
    if (String(person.sex || "").toUpperCase() !== "F") return person.surname || "";
    const maiden = maidenSurname(person, core);
    const married = marriedSurname(person, core);
    const cur = person.surname || "";
    const curKey = surnameKey(cur);
    const maidenKey = surnameKey(maiden);
    const marriedKey = surnameKey(married);

    if (married && marriedKey && maidenKey && marriedKey !== maidenKey) {
      if (curKey === maidenKey) return married + " (" + maiden + ")";
      if (curKey === marriedKey) return cur + " (" + maiden + ")";
    }
    if (maidenKey && curKey && maidenKey !== curKey) return cur + " (" + maiden + ")";
    return cur;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function givenOf(person) {
    if (!person) return "";
    const g = String(person.given || "").trim();
    if (g) return g;
    const name = String(person.name || "").trim();
    const sur = String(person.surname || "").trim();
    if (sur && name) {
      const escaped = sur.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const stripped = name.replace(new RegExp("\\s+" + escaped + "$", "i"), "").trim();
      if (stripped && stripped !== name) return stripped;
    }
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return parts.slice(0, -1).join(" ");
    return name || person.id || "";
  }

  function pluralSurname(surname) {
    const s = String(surname || "").trim();
    if (!s) return s;
    if (/ский$/i.test(s)) return s.replace(/ский$/i, "ские");
    if (/цкий$/i.test(s)) return s.replace(/цкий$/i, "цкие");
    if (/ская$/i.test(s)) return s.replace(/ская$/i, "ские");
    if (/цкая$/i.test(s)) return s.replace(/цкая$/i, "цкие");
    if (/[оеё]ва$/i.test(s) || /[иы]на$/i.test(s)) return s.slice(0, -1) + "ы";
    if (/ов$/i.test(s) || /ев$/i.test(s) || /ёв$/i.test(s) || /ин$/i.test(s) || /ын$/i.test(s)) {
      return s + "ы";
    }
    return s;
  }

  function wifeFamilySurname(wife, husb, core) {
    const m = marriedSurname(wife, core);
    if (m) return m;
    if (husb && husb.surname) return feminineSurname(husb.surname);
    return (wife && wife.surname) || "";
  }

  function resolveFam(core, famOrId) {
    if (!famOrId) return null;
    if (typeof famOrId === "object") return famOrId;
    return (core && core.families && core.families[famOrId]) || null;
  }

  function familyList(core) {
    const raw = core && core.families;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map((k) => raw[k]).filter(Boolean);
  }

  function eventsList(core) {
    const raw = core && core.events;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.keys(raw).map((k) => raw[k]).filter(Boolean);
  }

  function yearOfDate(raw) {
    if (global.BookStats && typeof global.BookStats.yearOf === "function") {
      return global.BookStats.yearOf(raw) || "";
    }
    if (raw == null) return "";
    const m = String(raw).match(/(\d{3,4})(?!.*\d)/);
    return m ? m[1] : "";
  }

  function marriageYearOf(core, fam) {
    function fromList(list) {
      if (!list) return "";
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e) continue;
        const t = String(e.type || "").toLowerCase();
        if (t !== "marriage" && t !== "marr") continue;
        const y = yearOfDate(e.date);
        if (y) return y;
      }
      return "";
    }
    const y = fromList(fam && fam.events);
    if (y) return y;
    const fid = fam && fam.id;
    if (!fid) return "";
    return fromList(eventsList(core).filter((e) => e && e.family_id === fid));
  }

  function joinName(given, surname) {
    return [given, surname].filter(Boolean).join(" ");
  }

  function familyTitleBase(core, fam) {
    if (!fam) return "Семья";
    const husb = fam.husb && core && core.people && core.people[fam.husb];
    const wife = fam.wife && core && core.people && core.people[fam.wife];
    if (husb && wife) {
      const wifeSur = wifeFamilySurname(wife, husb, core);
      if (surnameKey(husb.surname) === surnameKey(wifeSur)) {
        return joinName(givenOf(husb) + " и " + givenOf(wife), pluralSurname(husb.surname));
      }
      return joinName(givenOf(husb), husb.surname) + " и " + joinName(givenOf(wife), wifeSur);
    }
    if (husb) return displayName(husb, core) || husb.name || husb.id || "Семья";
    if (wife) return displayName(wife, core) || wife.name || wife.id || "Семья";
    return "Семья";
  }

  const titleCache = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  function titlesMap(core) {
    if (!core) return {};
    if (titleCache && titleCache.has(core)) return titleCache.get(core);
    const map = {};
    const rows = familyList(core).map((fam) => ({ fam: fam, base: familyTitleBase(core, fam) }));
    const counts = {};
    rows.forEach((row) => {
      counts[row.base] = (counts[row.base] || 0) + 1;
    });
    rows.forEach((row) => {
      let title = row.base;
      if (counts[row.base] > 1) {
        const y = marriageYearOf(core, row.fam);
        if (y) title = row.base + ", " + y;
      }
      if (row.fam && row.fam.id) map[row.fam.id] = title;
    });
    if (titleCache) titleCache.set(core, map);
    return map;
  }

  function familyTitle(core, famOrId) {
    const fam = resolveFam(core, famOrId);
    if (!fam) return "Семья";
    const map = titlesMap(core);
    if (fam.id && map[fam.id]) return map[fam.id];
    return familyTitleBase(core, fam);
  }

  function familyLink(core, famOrId) {
    const fam = resolveFam(core, famOrId);
    const title = familyTitle(core, famOrId);
    if (!fam || !fam.id) return escapeHtml(title);
    return (
      '<a class="family-link" href="#/family/' +
      encodeURIComponent(fam.id) +
      '">' +
      escapeHtml(title) +
      "</a>"
    );
  }

  global.BookPersonName = {
    surnameKey,
    feminineSurname,
    maidenSurname,
    marriedSurname,
    displayName,
    displaySurnameLine,
    givenOf,
    pluralSurname,
    familyTitle,
    familyLink,
  };
})(window);
