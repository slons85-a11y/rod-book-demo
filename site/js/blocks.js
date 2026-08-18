/* Block renderers — enabled only if order contains block id */
(function (global) {
  function personLink(p, core) {
    if (!p) return '<span class="muted">—</span>';
    const label =
      (global.BookPersonName && global.BookPersonName.displayName(p, core || global.CORE_DATA)) ||
      p.name ||
      p.id;
    return `<a href="#/person/${p.id}">${escapeHtml(label)}</a>`;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const MONTHS_RU = {
    JAN: "января",
    FEB: "февраля",
    MAR: "марта",
    APR: "апреля",
    MAY: "мая",
    JUN: "июня",
    JUL: "июля",
    AUG: "августа",
    SEP: "сентября",
    OCT: "октября",
    NOV: "ноября",
    DEC: "декабря",
  };

  const DATE_PREFIX_RU = {
    ABT: "около",
    ABOUT: "около",
    CIR: "около",
    CIRCA: "около",
    CAL: "выч.",
    EST: "прибл.",
    BEF: "до",
    AFT: "после",
  };

  function formatDate(raw) {
    if (raw == null) return "";
    const s = String(raw).trim();
    if (!s) return "";

    const bet = s.match(/^BET\s+(.+)\s+AND\s+(.+)$/i);
    if (bet) return `между ${formatDate(bet[1])} и ${formatDate(bet[2])}`;
    const fromTo = s.match(/^FROM\s+(.+)\s+TO\s+(.+)$/i);
    if (fromTo) return `с ${formatDate(fromTo[1])} по ${formatDate(fromTo[2])}`;
    const prefixed = s.match(/^(ABT|ABOUT|CIR|CIRCA|CAL|EST|BEF|AFT)\s+(.+)$/i);
    if (prefixed) {
      return `${DATE_PREFIX_RU[prefixed[1].toUpperCase()]} ${formatDate(prefixed[2])}`;
    }

    const full = s.match(/^(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{3,4})$/i);
    if (full) return `${Number(full[1])} ${MONTHS_RU[full[2].toUpperCase()]} ${full[3]}`;
    const monthYear = s.match(/^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{3,4})$/i);
    if (monthYear) return `${MONTHS_RU[monthYear[1].toUpperCase()]} ${monthYear[2]}`;
    if (/^\d{3,4}$/.test(s)) return s;

    return s.replace(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/gi, (m) => MONTHS_RU[m.toUpperCase()] || m);
  }

  // Подписи демо: fixtures/demo-rod/vault/events/types.json (не fetch в runtime).
  const EVENT_TYPES_RU = {
    birth: "Рождение",
    death: "Смерть",
    baptism: "Крещение",
    christening: "Крещение",
    burial: "Погребение",
    marriage: "Брак",
    divorce: "Развод",
    event: "Событие",
    occupation: "Занятие",
    residence: "Проживание",
    confirmation: "Конфирмация",
    education: "Образование",
    census: "Перепись",
    relocation: "Переезд",
    military: "Армия",
    war: "Война",
    arrest: "Арест",
    person_event: "Событие персоны",
    family_event: "Событие семьи",
  };

  function formatEventType(type) {
    if (type == null) return "";
    const key = String(type).trim();
    if (!key) return "";
    return EVENT_TYPES_RU[key.toLowerCase()] || key;
  }

  function familyTitle(core, famOrId) {
    if (global.BookPersonName && typeof global.BookPersonName.familyTitle === "function") {
      return global.BookPersonName.familyTitle(core, famOrId);
    }
    return "Семья";
  }

  function familyLink(core, famOrId) {
    if (global.BookPersonName && typeof global.BookPersonName.familyLink === "function") {
      return global.BookPersonName.familyLink(core, famOrId);
    }
    return escapeHtml(familyTitle(core, famOrId));
  }

  function whoLink(core, personId, familyId) {
    const person = personId && core && core.people && core.people[personId];
    if (person) return personLink(person, core);
    if (familyId) return familyLink(core, familyId);
    return "";
  }

  function formatEventLabel(label, type, core) {
    if (label == null || String(label).trim() === "") return formatEventType(type);
    const s = String(label).trim();
    const m = s.match(/^([a-z_]+):\s*(.*)$/i);
    if (!m) return s;
    const ruType = formatEventType(m[1]);
    const rest = m[2];
    const fam = rest.match(/^family\s+(.+)$/i);
    if (fam) {
      const title = familyTitle(core || global.CORE_DATA, fam[1].trim());
      if (title) return ruType ? `${ruType} · ${title}` : title;
      return ruType;
    }
    return `${ruType}: ${rest}`;
  }

  function eventCardTitle(core, e) {
    if (!e) return "";
    if (e.family_id) {
      const typeRu = formatEventType(e.type);
      const title = familyTitle(core, e.family_id);
      return typeRu ? `${typeRu} · ${title}` : title;
    }
    return formatEventLabel(e.label, e.type, core) || e.id;
  }

  function getParents(core, person) {
    const parents = [];
    (person.famc || []).forEach((fid) => {
      const fam = core.families[fid];
      if (!fam) return;
      if (fam.husb && core.people[fam.husb]) parents.push(core.people[fam.husb]);
      if (fam.wife && core.people[fam.wife]) parents.push(core.people[fam.wife]);
    });
    return parents;
  }

  function getChildren(core, person) {
    const kids = [];
    (person.fams || []).forEach((fid) => {
      const fam = core.families[fid];
      if (!fam) return;
      (fam.children || []).forEach((cid) => {
        if (core.people[cid]) kids.push(core.people[cid]);
      });
    });
    return kids;
  }

  function placesArray(core) {
    const raw = core && core.places;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw).filter(Boolean);
  }

  function eventsArray(core) {
    const raw = core && core.events;
    if (!raw) return [];
    return Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw).filter(Boolean);
  }

  function findEventById(core, id) {
    if (!id) return null;
    return eventsArray(core).find((e) => e.id === id) || null;
  }

  function findPlaceByName(core, name) {
    if (!name) return null;
    const raw = (core && core.places) || {};
    if (!Array.isArray(raw) && raw[name]) return raw[name];
    return placesArray(core).find((p) => p.name === name) || null;
  }

  function compareEvents(a, b) {
    if (!a.date && !b.date) return String(a.label || a.id || "").localeCompare(String(b.label || b.id || ""), "ru");
    if (!a.date) return 1;
    if (!b.date) return -1;
    return String(a.date).localeCompare(String(b.date));
  }

  function getSpouses(core, person) {
    const spouses = [];
    (person.fams || []).forEach((fid) => {
      const fam = core.families[fid];
      if (!fam) return;
      const other = fam.husb === person.id ? fam.wife : fam.husb === person.id ? null : fam.husb;
      const sid = fam.husb === person.id ? fam.wife : fam.wife === person.id ? fam.husb : null;
      if (sid && core.people[sid]) spouses.push(core.people[sid]);
    });
    return spouses;
  }

  function renderAncestors(core, person, depth, maxDepth) {
    if (!person || depth > maxDepth) return "";
    const parents = getParents(core, person);
    if (!parents.length) return "";
    return (
      `<div class="tree-level">` +
      parents
        .map((p) => {
          return (
            `<div class="tree-node">${personLink(p)}` +
            `<span class="muted"> · ${escapeHtml(formatDate(p.birth_date) || "?")}</span>` +
            renderAncestors(core, p, depth + 1, maxDepth) +
            `</div>`
          );
        })
        .join("") +
      `</div>`
    );
  }

  function hasBlock(order, id) {
    return ((order && order.blocks) || []).some((b) => b && b.id === id);
  }

  function fmtDec(n) {
    if (n == null || n === "") return "—";
    return String(n).replace(".", ",");
  }

  function completenessRow(label, cell) {
    const n = (cell && cell.n) || 0;
    const of = (cell && cell.of) || 0;
    const pct = of ? Math.round((n * 100) / of) : 0;
    return `<li><span>${escapeHtml(label)}</span><span class="muted">${n} из ${of} (${pct}%)</span></li>`;
  }

  function genLabel(g) {
    if (g === 0) return "Корень";
    if (g < 0) return "Предки, колено " + Math.abs(g);
    return "Потомки, колено " + g;
  }

  function countList(items, nameKey, makeName) {
    if (!items || !items.length) return '<li class="empty">—</li>';
    return items
      .map((x) => {
        const name = makeName ? makeName(x) : escapeHtml(x[nameKey]);
        return `<li><span>${name}</span><span class="muted">${x.count}</span></li>`;
      })
      .join("");
  }

  function statsHeading(topic, title) {
    return `<h3><a href="#/stats/${topic}">${escapeHtml(title)} <span class="muted stats-go">график →</span></a></h3>`;
  }

  function chartWrap(svg) {
    return svg ? `<div class="stats-chart">${svg}</div>` : "";
  }

  function statsBack() {
    return `<p><a href="#/stats">← Статистика</a></p>`;
  }

  function chartsApi() {
    return window.BookStatsCharts || null;
  }

  function renderStats(snap, order) {
    const v = snap.volume || {};
    const sex = snap.sex || { M: 0, F: 0, U: 0 };
    const sexN = sex.U
      ? `${sex.M || 0} / ${sex.F || 0} / ${sex.U}`
      : `${sex.M || 0} / ${sex.F || 0}`;
    const sexL = sex.U ? "М / Ж / неизв." : "М / Ж";
    const d = snap.disclaimer || {};
    const sliceBit = d.subset || d.max_people
      ? ` срез до ${d.max_people || d.person_count} персон.`
      : ".";
    const disclaimer =
      `Цифры по этой книге.${sliceBit} Годы из дат приближённо. Нет даты смерти не значит, что человек жив.`;

    const c = snap.completeness || {};
    const completeness = `<ul class="list">
      ${completenessRow("с годом рождения", c.with_birth_year)}
      ${completenessRow("без года рождения", {
        n: (c.with_birth_year && c.with_birth_year.of || 0) - (c.with_birth_year && c.with_birth_year.n || 0),
        of: c.with_birth_year && c.with_birth_year.of,
      })}
      ${completenessRow("с годом смерти", c.with_death_year)}
      ${completenessRow("с местом рождения", c.with_birth_place)}
      ${completenessRow("без родителей в срезе", c.no_famc)}
      ${completenessRow("без своей семьи", c.no_fams)}
    </ul>`;

    const gens = snap.generations || {};
    let genHtml;
    if (!gens.ok) {
      genHtml = `<p class="empty">Корень не в этом срезе</p>`;
    } else {
      const rows = (gens.rows || [])
        .map((r) => `<tr><td>${escapeHtml(genLabel(r.g))}</td><td>${r.count}</td></tr>`)
        .join("");
      const unreach = gens.unreachable > 0
        ? `<p class="muted">${gens.unreachable} человек в срезе не связаны с корнем этим обходом</p>`
        : "";
      const fill = snap.ancestor_fill;
      const fillHtml = fill
        ? `<p>Заполнено <strong>${fill.occupied}</strong> из ${fill.slots} слотов предков (${fill.gens} колена вверх).</p>`
        : "";
      genHtml = `<p class="muted">${gens.distinct || 0} поколений от корня</p>
        <div class="stats-table-wrap"><table class="stats-table">
          <thead><tr><th>Поколение</th><th>Персон</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="2" class="empty">—</td></tr>'}</tbody>
        </table></div>
        ${unreach}${fillHtml}`;
    }

    const life = snap.lifespan || { n: 0 };
    let lifeHtml;
    if (life.n < 3 || life.mean == null) {
      lifeHtml = `<p class="empty">Мало полных дат жизни (n=${life.n || 0})</p>`;
    } else {
      const male = life.male && life.male.mean != null
        ? `мужчины: средн. ${fmtDec(life.male.mean)}, мед. ${life.male.median} (n=${life.male.n})`
        : life.male
          ? `мужчины: мало дат (n=${life.male.n})`
          : "";
      const female = life.female && life.female.mean != null
        ? `женщины: средн. ${fmtDec(life.female.mean)}, мед. ${life.female.median} (n=${life.female.n})`
        : life.female
          ? `женщины: мало дат (n=${life.female.n})`
          : "";
      lifeHtml = `<p>Полных жизней: <strong>${life.n}</strong>.
        Среднее ${fmtDec(life.mean)} лет, медиана ${life.median} лет.</p>
        <p class="muted">${[male, female].filter(Boolean).join(". ")}</p>`;
    }

    let fertHtml = "";
    const fert = snap.fertility;
    if (fert) {
      const b = fert.buckets || {};
      const meanBit = fert.mean_children_if_any != null
        ? `Среднее число детей в семьях с детьми: <strong>${fmtDec(fert.mean_children_if_any)}</strong>.`
        : "Нет семей с детьми в срезе.";
      const bucketRows = [
        ["0", "0 детей"],
        ["1", "1 ребёнок"],
        ["2", "2 детей"],
        ["3", "3 детей"],
        ["4", "4 детей"],
        ["5plus", "5 и более"],
      ]
        .map(([k, lab]) => `<li><span>${lab}</span><span class="muted">${b[k] || 0}</span></li>`)
        .join("");
      fertHtml = `<div class="stats-section">
        ${statsHeading("fertility", "Детность")}
        <p>${meanBit}</p>
        <ul class="list">${bucketRows}</ul>
      </div>`;
    }

    const surnames = (snap.surnames && snap.surnames.items) || [];
    const hasPlaces = hasBlock(order, "places");
    const places = snap.birth_places || [];
    const placeItems = places.length
      ? places
          .map((x) => {
            const label = escapeHtml(x.name);
            const name = hasPlaces && x.placeId
              ? `<a href="#/place/${encodeURIComponent(x.placeId)}">${label}</a>`
              : label;
            return `<li><span>${name}</span><span class="muted">${x.count}</span></li>`;
          })
          .join("")
      : '<li class="empty">—</li>';

    const names = snap.given_names || { M: [], F: [] };
    let occHtml = "";
    if (snap.occupations && snap.occupations.length) {
      occHtml = `<div class="stats-section">
        ${statsHeading("occupations", "Занятия")}
        <ul class="list">${countList(snap.occupations, "value")}</ul>
      </div>`;
    }

    let marrHtml = "";
    const marr = snap.marriages;
    if (marr && marr.families_with_marriage) {
      let ageBit = "";
      if (marr.age) {
        const bits = [];
        if (marr.age.median_husb != null) bits.push(`медиана возраста жениха ${marr.age.median_husb} лет`);
        if (marr.age.median_wife != null) bits.push(`невесты ${marr.age.median_wife} лет`);
        if (bits.length) ageBit = `<p class="muted">${bits.join(", ")}.</p>`;
      }
      marrHtml = `<div class="stats-section">
        ${statsHeading("marriages", "Браки")}
        <p>Семей с записью о браке: <strong>${marr.families_with_marriage}</strong>.</p>
        ${ageBit}
      </div>`;
    }

    const recordsLink = hasBlock(order, "records")
      ? `<p class="stats-records"><a href="#/records">Семейные рекорды</a></p>`
      : "";

    return `<div class="panel">
      <h2>Статистика</h2>
      <p class="muted stats-disclaimer">${escapeHtml(disclaimer)}</p>
      <div class="grid-stats">
        <a class="stat" href="#/stats/volume"><div class="n">${v.person_count || 0}</div><div class="muted">персон</div></a>
        <a class="stat" href="#/stats/volume"><div class="n">${v.family_count || 0}</div><div class="muted">семей</div></a>
        <a class="stat" href="#/stats/volume"><div class="n">${v.event_count || 0}</div><div class="muted">событий</div></a>
        <a class="stat" href="#/stats/volume"><div class="n">${v.place_count || 0}</div><div class="muted">мест</div></a>
        <a class="stat" href="#/stats/sex"><div class="n n--sex">${sexN}</div><div class="muted">${sexL}</div></a>
      </div>
      <div class="stats-section">
        ${statsHeading("completeness", "Полнота")}
        ${completeness}
      </div>
      <div class="stats-section">
        ${statsHeading("generations", "Поколения")}
        ${genHtml}
      </div>
      <div class="stats-split">
        <div class="stats-section">
          ${statsHeading("lifespan", "Срок жизни")}
          ${lifeHtml}
        </div>
        ${fertHtml}
      </div>
      <div class="stats-split">
        <div class="stats-section">
          ${statsHeading("surnames", "Частые фамилии (мужские и женские формы объединены)")}
          <ul class="list">${countList(surnames, "label")}</ul>
        </div>
        <div class="stats-section">
          ${statsHeading("names", "Имена")}
          <p class="muted">Мужские</p>
          <ul class="list">${countList(names.M, "name")}</ul>
          <p class="muted">Женские</p>
          <ul class="list">${countList(names.F, "name")}</ul>
        </div>
      </div>
      <div class="stats-section">
        ${statsHeading("places", "Места рождения")}
        <ul class="list">${placeItems}</ul>
      </div>
      ${occHtml}
      ${marrHtml}
      ${recordsLink}
    </div>`;
  }

  function renderStatsTopic(snap, order, topic) {
    const C = chartsApi();
    const titles = {
      volume: "Объём среза",
      sex: "Пол",
      completeness: "Полнота данных",
      generations: "Поколения",
      lifespan: "Срок жизни",
      fertility: "Детность",
      surnames: "Фамилии",
      names: "Имена",
      places: "Места рождения",
      occupations: "Занятия",
      marriages: "Браки",
    };
    const title = titles[topic];
    if (!title) {
      return `<div class="panel">${statsBack()}
        <h2>Статистика</h2>
        <p class="empty">Нет такого раздела.</p></div>`;
    }

    let body = "";
    if (topic === "volume") {
      const v = snap.volume || {};
      const items = [
        { label: "Персоны", value: v.person_count || 0 },
        { label: "Семьи", value: v.family_count || 0 },
        { label: "События", value: v.event_count || 0 },
        { label: "Места", value: v.place_count || 0 },
      ];
      body =
        (C ? chartWrap(C.hbars(items, { aria: "Объём среза" })) : "") +
        `<ul class="list">${items
          .map((it) => `<li><span>${escapeHtml(it.label)}</span><span class="muted">${it.value}</span></li>`)
          .join("")}</ul>`;
    } else if (topic === "sex") {
      const sex = snap.sex || { M: 0, F: 0, U: 0 };
      const items = [
        { label: "Мужчины", value: sex.M || 0 },
        { label: "Женщины", value: sex.F || 0 },
      ];
      if (sex.U) items.push({ label: "Не указан", value: sex.U });
      body =
        (C ? chartWrap(C.hbars(items, { aria: "Пол" })) : "") +
        `<p class="muted">М + Ж + неизв. = ${(sex.M || 0) + (sex.F || 0) + (sex.U || 0)}</p>`;
    } else if (topic === "completeness") {
      const c = snap.completeness || {};
      const of = (c.with_birth_year && c.with_birth_year.of) || 0;
      const items = [
        { label: "Год рождения", n: (c.with_birth_year && c.with_birth_year.n) || 0, of: of },
        { label: "Год смерти", n: (c.with_death_year && c.with_death_year.n) || 0, of: of },
        { label: "Место рождения", n: (c.with_birth_place && c.with_birth_place.n) || 0, of: of },
        { label: "Без родителей", n: (c.no_famc && c.no_famc.n) || 0, of: of },
        { label: "Без своей семьи", n: (c.no_fams && c.no_fams.n) || 0, of: of },
      ];
      body =
        (C ? chartWrap(C.tracks(items, { aria: "Полнота данных" })) : "") +
        `<ul class="list">${items
          .map((it) => completenessRow(it.label, { n: it.n, of: it.of }))
          .join("")}</ul>
         <p class="muted">Нет даты смерти не значит, что человек жив.</p>`;
    } else if (topic === "generations") {
      const gens = snap.generations || {};
      if (!gens.ok) {
        body = `<p class="empty">Корень не в этом срезе</p>`;
      } else {
        const items = (gens.rows || []).map((r) => ({
          label: r.g === 0 ? "0" : r.g < 0 ? "↑" + Math.abs(r.g) : "↓" + r.g,
          value: r.count,
        }));
        const fill = snap.ancestor_fill;
        const fillItems = fill
          ? [{ label: "Слоты предков", n: fill.occupied, of: fill.slots }]
          : [];
        body =
          `<p class="muted">${gens.distinct || 0} поколений от корня. ↑ предки, ↓ потомки.</p>` +
          (C ? chartWrap(C.vbars(items, { aria: "Персоны по поколениям" })) : "") +
          (fill && C ? chartWrap(C.tracks(fillItems, { aria: "Заполненность предков" })) : "") +
          `<div class="stats-table-wrap"><table class="stats-table">
            <thead><tr><th>Поколение</th><th>Персон</th></tr></thead>
            <tbody>${(gens.rows || [])
              .map((r) => `<tr><td>${escapeHtml(genLabel(r.g))}</td><td>${r.count}</td></tr>`)
              .join("")}</tbody>
          </table></div>` +
          (gens.unreachable > 0
            ? `<p class="muted">${gens.unreachable} человек в срезе не связаны с корнем этим обходом</p>`
            : "") +
          (fill
            ? `<p>Заполнено <strong>${fill.occupied}</strong> из ${fill.slots} слотов предков (${fill.gens} колена вверх).</p>`
            : "");
      }
    } else if (topic === "lifespan") {
      const life = snap.lifespan || { n: 0, hist: [] };
      if (!life.n) {
        body = `<p class="empty">Мало полных дат жизни (n=${life.n || 0})</p>`;
      } else {
        const hist = life.hist || [];
        const grouped = hist.map((b) => ({ label: b.label, a: b.male || 0, b: b.female || 0 }));
        const summary =
          life.mean == null
            ? `<p class="empty">Мало полных дат жизни для среднего (n=${life.n})</p>`
            : `<p>Полных жизней: <strong>${life.n}</strong>. Среднее ${fmtDec(life.mean)} лет, медиана ${life.median} лет.</p>`;
        body =
          summary +
          (C && hist.length
            ? chartWrap(
                C.groupedVbars(grouped, {
                  aLabel: "мужчины",
                  bLabel: "женщины",
                  aria: "Возраст смерти по интервалам",
                })
              )
            : "") +
          `<ul class="list">${hist
            .map((b) => `<li><span>${escapeHtml(b.label)} лет</span><span class="muted">${b.count}</span></li>`)
            .join("")}</ul>`;
      }
    } else if (topic === "fertility") {
      const fert = snap.fertility;
      if (!fert) {
        body = `<p class="empty">Нет семей в срезе.</p>`;
      } else {
        const b = fert.buckets || {};
        const items = [
          { label: "0", value: b["0"] || 0 },
          { label: "1", value: b["1"] || 0 },
          { label: "2", value: b["2"] || 0 },
          { label: "3", value: b["3"] || 0 },
          { label: "4", value: b["4"] || 0 },
          { label: "5+", value: b["5plus"] || 0 },
        ];
        const meanBit =
          fert.mean_children_if_any != null
            ? `Среднее число детей в семьях с детьми: <strong>${fmtDec(fert.mean_children_if_any)}</strong>.`
            : "Нет семей с детьми в срезе.";
        body =
          `<p>${meanBit}</p>` +
          (C ? chartWrap(C.vbars(items, { aria: "Семьи по числу детей" })) : "") +
          `<ul class="list">${items
            .map((it) => `<li><span>${escapeHtml(it.label)} дет.</span><span class="muted">${it.value}</span></li>`)
            .join("")}</ul>`;
      }
    } else if (topic === "surnames") {
      const items = ((snap.surnames && snap.surnames.items) || []).map((x) => ({
        label: x.label,
        value: x.count,
      }));
      body =
        `<p class="muted">Мужские и женские формы объединены.</p>` +
        (C && items.length ? chartWrap(C.hbars(items, { aria: "Частые фамилии", labelW: 200 })) : "") +
        `<ul class="list">${countList(snap.surnames && snap.surnames.items, "label")}</ul>`;
    } else if (topic === "names") {
      const names = snap.given_names || { M: [], F: [] };
      const m = (names.M || []).map((x) => ({ label: x.name, value: x.count }));
      const f = (names.F || []).map((x) => ({ label: x.name, value: x.count }));
      body =
        `<h3>Мужские</h3>` +
        (C && m.length ? chartWrap(C.hbars(m, { aria: "Мужские имена" })) : "") +
        `<ul class="list">${countList(names.M, "name")}</ul>` +
        `<h3>Женские</h3>` +
        (C && f.length ? chartWrap(C.hbars(f, { aria: "Женские имена" })) : "") +
        `<ul class="list">${countList(names.F, "name")}</ul>`;
    } else if (topic === "places") {
      const hasPlaces = hasBlock(order, "places");
      const places = snap.birth_places || [];
      const items = places.map((x) => ({ label: x.name, value: x.count }));
      const list = places.length
        ? places
            .map((x) => {
              const label = escapeHtml(x.name);
              const name =
                hasPlaces && x.placeId
                  ? `<a href="#/place/${encodeURIComponent(x.placeId)}">${label}</a>`
                  : label;
              return `<li><span>${name}</span><span class="muted">${x.count}</span></li>`;
            })
            .join("")
        : '<li class="empty">—</li>';
      body =
        (C && items.length ? chartWrap(C.hbars(items, { aria: "Места рождения", labelW: 220 })) : "") +
        `<ul class="list">${list}</ul>`;
    } else if (topic === "occupations") {
      const occ = snap.occupations;
      if (!occ || !occ.length) {
        body = `<p class="empty">Мало записей о занятиях.</p>`;
      } else {
        const items = occ.map((x) => ({ label: x.value, value: x.count }));
        body =
          (C ? chartWrap(C.hbars(items, { aria: "Занятия", labelW: 200 })) : "") +
          `<ul class="list">${countList(occ, "value")}</ul>`;
      }
    } else if (topic === "marriages") {
      const marr = snap.marriages;
      if (!marr || !marr.families_with_marriage) {
        body = `<p class="empty">Нет записей о браке.</p>`;
      } else {
        const hist = marr.hist || [];
        const grouped = hist.map((b) => ({ label: b.label, a: b.male || 0, b: b.female || 0 }));
        let ageBit = "";
        if (marr.age) {
          const bits = [];
          if (marr.age.median_husb != null) bits.push(`медиана возраста жениха ${marr.age.median_husb} лет`);
          if (marr.age.median_wife != null) bits.push(`невесты ${marr.age.median_wife} лет`);
          if (bits.length) ageBit = `<p class="muted">${bits.join(", ")}.</p>`;
        }
        body =
          `<p>Семей с записью о браке: <strong>${marr.families_with_marriage}</strong>.</p>${ageBit}` +
          (C && hist.some((b) => b.count)
            ? chartWrap(
                C.groupedVbars(grouped, {
                  aLabel: "женихи",
                  bLabel: "невесты",
                  aria: "Возраст в браке",
                })
              )
            : "");
      }
    }

    return `<div class="panel">
      ${statsBack()}
      <h2>${escapeHtml(title)}</h2>
      ${body}
    </div>`;
  }

  function renderDescendants(core, person, depth, maxDepth) {
    if (!person || depth > maxDepth) return "";
    const kids = getChildren(core, person);
    if (!kids.length) return "";
    return (
      `<div class="tree-level">` +
      kids
        .map((p) => {
          return (
            `<div class="tree-node">${personLink(p)}` +
            `<span class="muted"> · ${escapeHtml(formatDate(p.birth_date) || "?")}</span>` +
            renderDescendants(core, p, depth + 1, maxDepth) +
            `</div>`
          );
        })
        .join("") +
      `</div>`
    );
  }

  const Blocks = {
    tree(core, order, params) {
      const rootId = (params && params.id) || order.root_person_id || core.meta.root_person_id;
      const root = core.people[rootId];
      if (!root) {
        return `<div class="panel"><h2>Древо</h2><p class="empty">Корень не найден.</p></div>`;
      }
      const people = Object.values(core.people).sort((a, b) => a.name.localeCompare(b.name, "ru"));
      const options = people
        .map(
          (p) =>
            `<option value="${p.id}" ${p.id === rootId ? "selected" : ""}>${escapeHtml(
              (global.BookPersonName && global.BookPersonName.displayName(p, core)) || p.name
            )}</option>`
        )
        .join("");
      return `
        <div class="panel panel--tree">
          <h2>Древо</h2>
          <div class="toolbar toolbar-filters">
            <label>Корень
              <select id="tree-root">${options}</select>
            </label>
          </div>
          <p><strong>${escapeHtml(
            (global.BookPersonName && global.BookPersonName.displayName(root, core)) || root.name
          )}</strong>
            <span class="muted">${escapeHtml(formatDate(root.birth_date))} — ${escapeHtml(formatDate(root.death_date))}</span>
          </p>
          <div id="tree-viz" class="tree-viz-shell" data-root="${escapeHtml(rootId)}"></div>
          <details class="tree-outline">
            <summary>Список предков и потомков</summary>
            <h3>Предки</h3>
            ${renderAncestors(core, root, 1, 5) || '<p class="empty">Нет данных о предках в срезе.</p>'}
            <h3>Потомки</h3>
            ${renderDescendants(core, root, 1, 5) || '<p class="empty">Нет потомков в срезе.</p>'}
            <h3>Супруги</h3>
            <ul class="list">${getSpouses(core, root)
              .map((s) => `<li>${personLink(s)}</li>`)
              .join("") || '<li class="empty">—</li>'}</ul>
          </details>
        </div>`;
    },

    timeline(core, order, opts) {
      opts = opts || {};
      const line = opts.line || "all";
      let typesSel = Array.isArray(opts.types) ? opts.types.filter(Boolean) : [];
      if (!Array.isArray(opts.types) && opts.type && opts.type !== "all") {
        typesSel = [opts.type];
      }
      const dir = opts.dir === "desc" ? "desc" : "asc";
      const rootId = (order && order.root_person_id) || (core.meta && core.meta.root_person_id);
      const filtered = window.BookTimeline
        ? window.BookTimeline.filterEvents(core, { rootId: rootId, line: line, types: typesSel, dir: dir })
        : { events: eventsArray(core).filter((e) => e.date), types: [], rootMissing: false };
      const typeIds = window.BookTimeline && window.BookTimeline.orderedTypes
        ? window.BookTimeline.orderedTypes(filtered.types || [], formatEventType)
        : (filtered.types || []).slice();
      const allOn = typesSel.length === 0;
      const typeBoxes = typeIds
        .map((t) => {
          const checked = !allOn && typesSel.indexOf(t) !== -1;
          return `<label class="timeline-types__opt"><input type="checkbox" name="timeline-type" value="${escapeHtml(
            t
          )}" ${checked ? "checked" : ""}>${escapeHtml(formatEventType(t) || t)}</label>`;
        })
        .join("");
      const toolbar = `<div class="toolbar toolbar-filters">
          <label>Охват
            <select id="timeline-line">
              <option value="all" ${line === "all" ? "selected" : ""}>Все</option>
              <option value="axis" ${line === "axis" ? "selected" : ""}>Прямая линия</option>
              <option value="side" ${line === "side" ? "selected" : ""}>Боковые</option>
            </select>
          </label>
          <label>Направление
            <select id="timeline-dir">
              <option value="asc" ${dir === "asc" ? "selected" : ""}>Сначала старые</option>
              <option value="desc" ${dir === "desc" ? "selected" : ""}>Сначала новые</option>
            </select>
          </label>
        </div>
        <fieldset class="timeline-types">
          <legend>Тип</legend>
          <div class="timeline-types__list">
            <label class="timeline-types__opt"><input type="checkbox" id="timeline-type-all" ${
              allOn ? "checked" : ""
            }>Все типы</label>
            ${typeBoxes}
          </div>
        </fieldset>
        <p class="muted">Прямая линия — корень, предки и потомки</p>`;
      const items = filtered.events || [];
      let body;
      if (filtered.rootMissing && line === "axis") {
        body = `<p class="empty">Корень не в этом срезе</p>`;
      } else if (!items.length) {
        const datedAll = eventsArray(core).some((e) => e && e.date);
        body = datedAll
          ? `<p class="empty">Нет событий по выбранным фильтрам</p>`
          : `<p class="empty">Нет датированных событий.</p>`;
      } else {
        const parseParts = window.BookTimeline && window.BookTimeline.parseDateParts;
        const groups = [];
        items.forEach((e) => {
          const parts = parseParts ? parseParts(e.date) : null;
          const y = parts ? String(parts.y) : "";
          const last = groups[groups.length - 1];
          if (last && last.y === y) last.items.push(e);
          else groups.push({ y: y, items: [e] });
        });
        const sections = groups
          .map((g) => {
            const lis = g.items
              .map((e) => {
                const who = whoLink(core, e.person_id, e.family_id);
                const whoBit = who ? " · " + who : "";
                return `<li class="tl-event">${escapeHtml(formatEventType(e.type))}${whoBit}
                  ${e.place ? `<div class="muted">${escapeHtml(e.place)}</div>` : ""}</li>`;
              })
              .join("");
            return `<section class="tl-year">
              <h3 class="tl-year__mark">${escapeHtml(g.y || "без даты")}</h3>
              <ol class="tl-year__list">${lis}</ol>
            </section>`;
          })
          .join("");
        body = `<p class="muted">${items.length} событий</p><div class="tl-flow">${sections}</div>`;
      }
      return `<div class="panel"><h2>Лента времени</h2>${toolbar}${body}</div>`;
    },

    families(core, order, params) {
      if (params && params.id) {
        const fam = core.families[params.id];
        if (!fam) return `<div class="panel"><h2>Семья</h2><p class="empty">Не найдена.</p></div>`;
        const husb = fam.husb ? core.people[fam.husb] : null;
        const wife = fam.wife ? core.people[fam.wife] : null;
        const kids = (fam.children || []).map((id) => core.people[id]).filter(Boolean);
        const couple =
          window.BookMedia && window.BookMedia.coupleAvatars ? window.BookMedia.coupleAvatars(core, fam) : "";
        return `<div class="panel">
          <div class="card-head card-head--family">
            ${couple}
            <div class="card-head__text">
              <h2>${escapeHtml(familyTitle(core, fam))}</h2>
              <p>Супруги: ${personLink(husb)} · ${personLink(wife)}</p>
            </div>
          </div>
          <h3>Дети</h3>
          <ul class="list">${kids.map((k) => `<li>${personLink(k)} <span class="muted">${escapeHtml(formatDate(k.birth_date))}</span></li>`).join("") || '<li class="empty">—</li>'}</ul>
          <p><a href="#/families">← Все семьи</a></p>
        </div>`;
      }
      const list = Object.values(core.families)
        .map((fam) => {
          const couple =
            window.BookMedia && window.BookMedia.coupleAvatars ? window.BookMedia.coupleAvatars(core, fam) : "";
          return `<li class="list-row">${couple}
            <span class="list-row__body">${familyLink(core, fam)}
            <span class="muted">${(fam.children || []).length} дет.</span></span></li>`;
        })
        .join("");
      return `<div class="panel"><h2>Семьи</h2><ul class="list">${list}</ul></div>`;
    },

    stats(core, order, params) {
      if (!window.BookStats || typeof window.BookStats.compute !== "function") {
        return `<div class="panel"><h2>Статистика</h2><p class="empty">Модуль расчёта не загружен.</p></div>`;
      }
      const snap = window.BookStats.compute(core, {
        rootId: (order && order.root_person_id) || (core.meta && core.meta.root_person_id),
        order: order,
      });
      if (params && params.topic) {
        return renderStatsTopic(snap, order, params.topic);
      }
      return renderStats(snap, order);
    },

    places(core, order, params) {
      const list = placesArray(core);
      if (params && params.id) {
        const place = list.find((p) => p && p.id === params.id);
        if (!place) {
          return `<div class="panel"><h2>Место</h2><p class="empty">Не найдено.</p>
            <p><a href="#/places">← Все места</a></p></div>`;
        }
        const refRows = (place.refs || []).map((ref) => {
          const ev = findEventById(core, ref && ref.event_id);
          return {
            date: (ev && ev.date) || (ref && ref.date) || "",
            type: (ev && ev.type) || (ref && ref.type) || "",
            place: (ev && ev.place) || "",
            id: (ev && ev.id) || (ref && ref.event_id) || "",
            ref: ref,
            ev: ev,
          };
        });
        const sortedRefs =
          window.BookTimeline && typeof window.BookTimeline.sortEvents === "function"
            ? window.BookTimeline.sortEvents(refRows, "asc")
            : refRows;
        const refs = sortedRefs
          .map((row) => {
            const ref = row.ref;
            const ev = row.ev;
            const who = whoLink(core, ref && ref.person_id, ref && ref.family_id);
            const evLink = ev
              ? `<a href="#/event/${encodeURIComponent(ev.id)}">${escapeHtml(formatEventType(ev.type) || "событие")}</a>`
              : escapeHtml(formatEventType((ref && ref.type) || ""));
            return `<li><span>${evLink}${who ? " · " + who : ""}</span>
              <span class="muted">${escapeHtml(formatDate(ev && ev.date))}</span></li>`;
          })
          .join("");
        return `<div class="panel">
          ${window.BookMedia ? window.BookMedia.cardPhoto("place", place, place.name || place.id) : ""}
          <h2>${escapeHtml(place.name || place.id)}</h2>
          <p class="muted">${(place.refs || []).length} упоминаний</p>
          <h3>События</h3>
          <ul class="list">${refs || '<li class="empty">Нет связанных событий.</li>'}</ul>
          <p><a href="#/places">← Все места</a></p>
        </div>`;
      }
      if (!list.length) {
        return `<div class="panel"><h2>Места</h2><p class="empty">Нет мест в срезе.</p></div>`;
      }
      const rows = list
        .slice()
        .sort((a, b) => String(a.name || a.id || "").localeCompare(String(b.name || b.id || ""), "ru"))
        .map((p) => {
          const n = (p.refs || []).length;
          const av =
            window.BookMedia && window.BookMedia.listAvatar
              ? window.BookMedia.listAvatar("place", p, p.name || p.id)
              : "";
          return `<li class="list-row">${av}
            <span class="list-row__body"><a href="#/place/${encodeURIComponent(p.id)}">${escapeHtml(p.name || p.id)}</a>
            <span class="muted">${n} соб.</span></span></li>`;
        })
        .join("");
      return `<div class="panel"><h2>Места</h2>
        <p class="muted">${list.length} мест</p>
        <ul class="list">${rows}</ul></div>`;
    },

    events(core, order, params) {
      const items = eventsArray(core);
      if (params && params.id) {
        const e = findEventById(core, params.id);
        if (!e) {
          return `<div class="panel"><h2>Событие</h2><p class="empty">Не найдено.</p>
            <p><a href="#/events">← Все события</a></p></div>`;
        }
        const who = whoLink(core, e.person_id, e.family_id) || '<span class="muted">—</span>';
        const placeObj = findPlaceByName(core, e.place);
        const placeHtml = e.place
          ? placeObj
            ? `<a href="#/place/${encodeURIComponent(placeObj.id)}">${escapeHtml(e.place)}</a>`
            : escapeHtml(e.place)
          : '<span class="muted">место не указано</span>';
        return `<div class="panel">
          <h2>${escapeHtml(eventCardTitle(core, e))}</h2>
          <p><strong>${escapeHtml(formatEventType(e.type))}</strong>
            <span class="muted">${escapeHtml(formatDate(e.date) || "без даты")}</span></p>
          <p>Кто: ${who}</p>
          <p>Где: ${placeHtml}</p>
          <p><a href="#/events">← Все события</a></p>
        </div>`;
      }
      if (!items.length) {
        return `<div class="panel"><h2>События</h2><p class="empty">Нет событий в срезе.</p></div>`;
      }
      const dir = params && params.dir === "desc" ? "desc" : "asc";
      const sorted =
        window.BookTimeline && window.BookTimeline.sortEvents
          ? window.BookTimeline.sortEvents(items, dir)
          : items.slice().sort(compareEvents);
      const rows = sorted
        .map((e) => {
          const who = whoLink(core, e.person_id, e.family_id);
          return `<li>
            <span><a href="#/event/${encodeURIComponent(e.id)}">${escapeHtml(formatEventType(e.type) || e.id)}</a>
              ${who ? " · " + who : ""}
              ${e.place ? `<div class="muted">${escapeHtml(e.place)}</div>` : ""}</span>
            <span class="muted">${escapeHtml(formatDate(e.date) || "без даты")}</span>
          </li>`;
        })
        .join("");
      return `<div class="panel"><h2>События</h2>
        <div class="toolbar toolbar-filters">
          <label>Направление
            <select id="events-dir">
              <option value="asc" ${dir === "asc" ? "selected" : ""}>Сначала старые</option>
              <option value="desc" ${dir === "desc" ? "selected" : ""}>Сначала новые</option>
            </select>
          </label>
        </div>
        <p class="muted">${items.length} событий</p>
        <ul class="list">${rows}</ul></div>`;
    },

    map(core, order) {
      if (!window.BookMap || typeof window.BookMap.place !== "function") {
        return `<div class="panel"><h2>Карта</h2><p class="empty">Модуль карты не загружен.</p></div>`;
      }
      const snap = window.BookMap.place(core, window.BOOK_GAZETTEER);
      const st = snap.stats || {};
      const n = st.placesOnMap || 0;
      const m = st.placesTotal || 0;
      if (!m) {
        return `<div class="panel"><h2>Карта</h2><p class="empty">В этой книге нет мест.</p></div>`;
      }
      const legend =
        st.pinCount > 0
          ? `<p class="muted map-legend">Крупнее точка — больше родившихся. Пунктирный кружок — губерния или уезд.</p>`
          : "";
      const tail = snap.unmatched || [];
      const tailHtml = tail.length
        ? `<div class="map-tail"><h3>Не на карте (${tail.length})</h3>
            <ul class="list">${tail
              .map((p) => {
                const label = escapeHtml(p.name);
                const link = hasBlock(order, "places") && p.id
                  ? `<a href="#/place/${encodeURIComponent(p.id)}">${label}</a>`
                  : label;
                return `<li>${link}</li>`;
              })
              .join("")}</ul></div>`
        : "";
      return `<div class="panel">
        <h2>Карта</h2>
        <p class="muted">Схема по местам книги, не точная география.</p>
        <p class="muted">На карте ${n} из ${m} мест</p>
        ${legend}
        <div id="map-viz" class="map-viz-shell"></div>
        ${tailHtml}
      </div>`;
    },

    records(core, order) {
      if (!window.BookRecords || typeof window.BookRecords.compute !== "function") {
        return `<div class="panel"><h2>Семейные рекорды</h2><p class="empty">Модуль рекордов не загружен.</p></div>`;
      }
      const snap = window.BookRecords.compute(core);
      const extra = snap.extra || {};
      const people = core.people || {};

      function personCell(id) {
        const p = id && people[id];
        return p ? personLink(p) : '<span class="muted">—</span>';
      }
      function familyLabel(husbId, wifeId, familyId) {
        return familyLink(core, familyId);
      }
      function extraNote(n) {
        return n ? `<p class="muted">ещё ${n} с тем же результатом</p>` : "";
      }

      const life = snap.longest_life || [];
      const kids = snap.most_children || [];
      const marr = snap.longest_marriage || [];
      const old = snap.oldest_at_marriage;

      let sections = "";
      if (life.length) {
        const rows = life
          .map((r) => {
            const years = r.birthYear && r.deathYear ? `${escapeHtml(r.birthYear)} — ${escapeHtml(r.deathYear)}` : "";
            return `<li><span>${personCell(r.personId)}</span>
              <span class="muted">${r.age} лет${years ? " · " + years : ""}</span></li>`;
          })
          .join("");
        sections += `<div class="stats-section"><h3>Дольше всех жили</h3>
          <ul class="list">${rows}</ul>${extraNote(extra.longest_life)}</div>`;
      }
      if (kids.length) {
        const rows = kids
          .map(
            (r) =>
              `<li><span>${familyLabel(r.husbId, r.wifeId, r.familyId)}</span>
              <span class="muted">${r.childCount} дет.</span></li>`
          )
          .join("");
        sections += `<div class="stats-section"><h3>Самая многодетная семья</h3>
          <ul class="list">${rows}</ul>${extraNote(extra.most_children)}</div>`;
      }
      if (marr.length) {
        const rows = marr
          .map((r) => {
            const span = r.marrYear && r.endYear ? `${escapeHtml(r.marrYear)} — ${escapeHtml(r.endYear)}` : "";
            return `<li><span>${familyLabel(r.husbId, r.wifeId, r.familyId)}</span>
              <span class="muted">${r.years} лет${span ? " · " + span : ""}</span></li>`;
          })
          .join("");
        sections += `<div class="stats-section"><h3>Самый долгий брак</h3>
          <ul class="list">${rows}</ul>${extraNote(extra.longest_marriage)}</div>`;
      }
      if (old && (old.husb || old.wife)) {
        let inner = "";
        if (old.husb && old.husb.length) {
          inner += `<p class="muted">Жених</p><ul class="list">${old.husb
            .map(
              (r) =>
                `<li><span>${personCell(r.personId)}</span><span class="muted">${r.age} лет</span></li>`
            )
            .join("")}</ul>${extraNote(old.husbExtra)}`;
        }
        if (old.wife && old.wife.length) {
          inner += `<p class="muted">Невеста</p><ul class="list">${old.wife
            .map(
              (r) =>
                `<li><span>${personCell(r.personId)}</span><span class="muted">${r.age} лет</span></li>`
            )
            .join("")}</ul>${extraNote(old.wifeExtra)}`;
        }
        sections += `<div class="stats-section"><h3>Старшие в браке</h3>${inner}</div>`;
      }

      const statsLink = hasBlock(order, "stats")
        ? `<p><a href="#/stats">← Статистика</a></p>`
        : "";
      const body = sections
        ? sections
        : `<p class="empty">Недостаточно полных дат, чтобы назвать рекорды.</p>`;
      return `<div class="panel">
        <h2>Семейные рекорды</h2>
        <p class="muted">По этому срезу книги. Нет даты смерти не значит, что человек жив. Не архивные дела.</p>
        ${body}
        ${statsLink}
      </div>`;
    },

    churches(core, order, params) {
      if (!window.BookChurches || typeof window.BookChurches.list !== "function") {
        return `<div class="panel"><h2>Церкви</h2><p class="empty">Модуль церквей не загружен.</p></div>`;
      }
      const snap = window.BookChurches.list(core);
      const temples = snap.temples || [];
      const mapNote = hasBlock(order, "map")
        ? "Приходы по местам и обрядам книги. На карте храм не отдельная точка — см. населённый пункт."
        : "Приходы по местам и обрядам книги.";

      function templeHref(t) {
        const id = t.placeId || t.key;
        return `#/churches/${encodeURIComponent(id)}`;
      }

      if (params && params.id) {
        const raw = params.id;
        const temple = temples.find(
          (t) => t.placeId === raw || t.key === raw || t.placeId === decodeURIComponent(raw) || t.key === decodeURIComponent(raw)
        );
        if (!temple) {
          return `<div class="panel"><h2>Церковь</h2><p class="empty">Не найдена.</p>
            <p><a href="#/churches">← Все церкви</a></p></div>`;
        }
        const rites = (temple.rites || [])
          .map((r) => {
            const who = whoLink(core, r.personId, r.familyId);
            const whoBit = who ? " · " + who : "";
            return `<li><span>${escapeHtml(formatEventType(r.type))}${whoBit}</span>
              <span class="muted">${escapeHtml(formatDate(r.date) || "—")}</span></li>`;
          })
          .join("");
        const placeLink =
          hasBlock(order, "places") && temple.placeId
            ? `<p><a href="#/place/${encodeURIComponent(temple.placeId)}">Карточка места</a></p>`
            : "";
        return `<div class="panel">
          ${window.BookMedia ? window.BookMedia.cardPhoto("church", temple, temple.name) : ""}
          <h2>${escapeHtml(temple.name)}</h2>
          <p class="muted">${temple.riteCount} обрядов</p>
          <ul class="list">${rites || '<li class="empty">—</li>'}</ul>
          ${placeLink}
          <p><a href="#/churches">← Все церкви</a></p>
        </div>`;
      }

      if (!temples.length) {
        return `<div class="panel"><h2>Церкви</h2>
          <p class="muted">${escapeHtml(mapNote)}</p>
          <p class="empty">В срезе нет церквей и обрядов при храме.</p></div>`;
      }
      const rows = temples
        .map((t) => {
          const av =
            window.BookMedia && window.BookMedia.listAvatar
              ? window.BookMedia.listAvatar("church", t, t.name)
              : "";
          return `<li class="list-row">${av}
            <span class="list-row__body"><a href="${templeHref(t)}">${escapeHtml(t.name)}</a>
            <span class="muted">${t.riteCount} обрядов</span></span></li>`;
        })
        .join("");
      return `<div class="panel"><h2>Церкви</h2>
        <p class="muted">${escapeHtml(mapNote)}</p>
        <ul class="list">${rows}</ul></div>`;
    },
  };

  global.BookBlocks = Blocks;
  global.BookBlockUtils = {
    escapeHtml,
    personLink,
    formatDate,
    formatEventType,
    formatEventLabel,
    familyTitle,
    familyLink,
    getParents,
    getChildren,
    getSpouses,
    displayName: function (p, core) {
      return (global.BookPersonName && global.BookPersonName.displayName(p, core || global.CORE_DATA)) || (p && p.name) || "";
    },
  };
})(window);
