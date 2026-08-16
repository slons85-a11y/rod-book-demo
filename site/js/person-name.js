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

  global.BookPersonName = {
    surnameKey,
    feminineSurname,
    maidenSurname,
    marriedSurname,
    displayName,
    displaySurnameLine,
  };
})(window);
