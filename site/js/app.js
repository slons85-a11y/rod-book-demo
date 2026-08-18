(function () {
  const { escapeHtml, personLink, formatDate, formatEventType, displayName, familyLink } = window.BookBlockUtils;

  function enabledIds(order) {
    return new Set((order.blocks || []).map((b) => b.id));
  }

  function has(order, id) {
    return enabledIds(order).has(id);
  }

  function parseRoute() {
    const raw = (location.hash || "#/").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    if (!parts.length) return { name: "home", params: {} };
    const name = parts[0];
    if (name === "person" && parts[1]) return { name: "person", params: { id: parts[1] } };
    if (name === "family" && parts[1]) return { name: "family", params: { id: parts[1] } };
    if (name === "tree" && parts[1]) return { name: "tree", params: { id: parts[1] } };
    if (name === "place" && parts[1]) return { name: "place", params: { id: decodeURIComponent(parts[1]) } };
    if (name === "event" && parts[1]) return { name: "event", params: { id: decodeURIComponent(parts[1]) } };
    if (name === "stats" && parts[1]) return { name: "stats", params: { topic: decodeURIComponent(parts[1]) } };
    if (name === "churches" && parts[1]) return { name: "churches", params: { id: decodeURIComponent(parts[1]) } };
    return { name, params: {} };
  }

  function buildNav(order) {
    const nav = document.getElementById("nav");
    const ids = enabledIds(order);
    const catalog = window.CATALOG_NAV || {};
    const orderIds = ["home", "people_index", "search", "families", "tree", "timeline", "events", "places", "churches", "stats", "records", "map", "paths", "media"];
    const route = parseRoute();
    nav.innerHTML = orderIds
      .filter((id) => ids.has(id) && catalog[id] && catalog[id].nav_label)
      .map((id) => {
        const item = catalog[id];
        const active =
          (id === "home" && route.name === "home") ||
          (id === "people_index" && (route.name === "people" || route.name === "person")) ||
          (id === "families" && (route.name === "families" || route.name === "family")) ||
          (id === "search" && route.name === "search") ||
          (id === "tree" && route.name === "tree") ||
          (id === "timeline" && route.name === "timeline") ||
          (id === "events" && (route.name === "events" || route.name === "event")) ||
          (id === "places" && (route.name === "places" || route.name === "place")) ||
          (id === "stats" && route.name === "stats") ||
          (id === "records" && route.name === "records") ||
          (id === "churches" && route.name === "churches") ||
          (id === "map" && route.name === "map");
        return `<a href="${item.route}" class="${active ? "active" : ""}">${escapeHtml(item.nav_label)}</a>`;
      })
      .join("");
  }

  function eventYearSpan(core) {
    const yearOf = window.BookStats && window.BookStats.yearOf;
    if (!yearOf) return "";
    const raw = core && core.events;
    const events = Array.isArray(raw) ? raw : Object.keys(raw || {}).map((k) => raw[k]);
    let min = null;
    let max = null;
    events.forEach((e) => {
      const n = Number(yearOf(e && e.date));
      if (!n) return;
      if (min == null || n < min) min = n;
      if (max == null || n > max) max = n;
    });
    if (min == null) return "";
    return min === max ? String(min) : min + "–" + max;
  }

  function clipText(s, n) {
    const t = String(s || "").trim();
    if (t.length <= n) return t;
    const cut = t.slice(0, n);
    const sp = cut.lastIndexOf(" ");
    return (sp > n * 0.6 ? cut.slice(0, sp) : cut).trim() + "…";
  }

  function homePassport(core, order, root) {
    const m = core.meta || {};
    const pills = [];
    if (m.person_count != null) pills.push(m.person_count + " персон");
    if (m.family_count != null) pills.push(m.family_count + " семей");
    if (m.event_count != null) pills.push(m.event_count + " событий");
    if (m.place_count != null) pills.push(m.place_count + " мест");
    if (root) pills.push("Корень: " + displayName(root, core));
    const years = eventYearSpan(core);
    if (years) pills.push("Годы: " + years);
    if (has(order, "stats") && window.BookStats && typeof window.BookStats.compute === "function") {
      const snap = window.BookStats.compute(core, {
        rootId: order.root_person_id || (core.meta && core.meta.root_person_id),
        order: order,
      });
      const top = snap && snap.surnames && snap.surnames.items && snap.surnames.items[0];
      if (top && top.label) pills.push("Чаще всех: " + top.label);
    }
    if (!pills.length) return "";
    return `<div class="home-passport">${pills.map((t) => `<span class="pill">${escapeHtml(t)}</span>`).join("")}</div>`;
  }

  function homeTeasers(core, order, root) {
    const bits = [];
    if (has(order, "records") && window.BookRecords && typeof window.BookRecords.compute === "function") {
      const snap = window.BookRecords.compute(core);
      const row = snap && snap.longest_life && snap.longest_life[0];
      if (row) {
        const p = core.people && core.people[row.personId];
        const name = (p && displayName(p, core)) || row.name || "";
        bits.push(
          `<p class="home-tease__line">${escapeHtml(name)}, ${row.age} лет
            <a href="#/records">Рекорды →</a></p>`
        );
      }
    }
    if (has(order, "editorial_person")) {
      let who = root && root.editorial && Array.isArray(root.editorial.paragraphs) && root.editorial.paragraphs[0] ? root : null;
      if (!who) {
        const people = Object.values(core.people || {});
        who = people.find((p) => p && p.editorial && p.editorial.paragraphs && p.editorial.paragraphs[0]) || null;
      }
      const para = who && who.editorial && who.editorial.paragraphs && who.editorial.paragraphs[0];
      if (para) {
        bits.push(
          `<p class="home-tease__line">${escapeHtml(clipText(para, 280))}
            <a href="#/person/${encodeURIComponent(who.id)}">Читать</a></p>`
        );
      }
    }
    if (!bits.length) return "";
    return `<div class="home-tease">${bits.join("")}</div>`;
  }

  function homeEntries(core, order, root) {
    const hasTree = has(order, "tree");
    const hasMap = has(order, "map");
    const items = [];
    function push(id, href, title, hint) {
      if (!has(order, id) || items.length >= 4) return;
      items.push({ href: href, title: title, hint: hint || "" });
    }
    if (!hasTree && !hasMap) {
      push("people_index", "#/people", "Люди", core.meta.person_count != null ? core.meta.person_count + " персон" : "");
      push("search", "#/search", "Поиск", "");
    } else {
      push("people_index", "#/people", "Люди", core.meta.person_count != null ? core.meta.person_count + " персон" : "");
      push("tree", "#/tree", "Древо", root ? "от " + displayName(root, core) : "");
      push("timeline", "#/timeline", "Лента", core.meta.event_count != null ? core.meta.event_count + " событий" : "");
      if (hasMap) {
        push("map", "#/map", "Карта", core.meta.place_count != null ? core.meta.place_count + " мест" : "");
      } else {
        push("places", "#/places", "Места", core.meta.place_count != null ? core.meta.place_count + " мест" : "");
      }
    }
    if (!items.length) return "";
    const cards = items
      .map(
        (it) =>
          `<a class="home-entry" href="${it.href}"><span class="home-entry__title">${escapeHtml(it.title)}</span>${
            it.hint ? `<span class="home-entry__hint">${escapeHtml(it.hint)}</span>` : ""
          }</a>`
      )
      .join("");
    return `<nav class="home-entries">${cards}</nav>`;
  }

  function renderHome(core, order) {
    const root = core.people[order.root_person_id || core.meta.root_person_id];
    const plate = window.BookMedia ? window.BookMedia.cardPhoto("place", {}, "") : "";
    return `
      <section class="home">
        <div class="home-cover">
          <div class="home-cover__main">
            <h1 class="home-cover__title">${escapeHtml(core.meta.title || "Книга рода")}</h1>
            ${homePassport(core, order, root)}
            <div class="home-copy">
              <p>Это готовый экземпляр для родственников: открывается без программы и без интернета.</p>
              <p>Правки — в настольной родословной; сайт собирают заново из нового файла.</p>
              <p>Не обязательно ждать конца всего поиска — достаточно спелой ветки.</p>
            </div>
          </div>
          <div class="home-cover__plate">${plate}</div>
        </div>
        ${homeTeasers(core, order, root)}
        ${homeEntries(core, order, root)}
      </section>`;
  }

  function renderPeople(core, query) {
    const q = (query || "").trim().toLowerCase();
    let people = Object.values(core.people).sort((a, b) => a.name.localeCompare(b.name, "ru"));
    if (q) {
      people = people.filter((p) => {
        const label = (displayName(p, core) || "").toLowerCase();
        const maiden =
          (window.BookPersonName && window.BookPersonName.maidenSurname(p, core)) ||
          p.maiden_surname ||
          "";
        return (
          label.includes(q) ||
          (p.name || "").toLowerCase().includes(q) ||
          (p.surname || "").toLowerCase().includes(q) ||
          String(maiden).toLowerCase().includes(q) ||
          (p.birth_place || "").toLowerCase().includes(q)
        );
      });
    }
    return `
      <div class="panel">
        <h2>Люди</h2>
        <div class="toolbar">
          <input type="search" id="people-filter" placeholder="Фильтр по имени…" value="${escapeHtml(query || "")}">
          <span class="muted">${people.length} из ${core.meta.person_count}</span>
        </div>
        <ul class="list">
          ${people
            .map((p) => {
              const av =
                window.BookMedia && window.BookMedia.listAvatar
                  ? window.BookMedia.listAvatar("person", p, displayName(p, core))
                  : "";
              return `<li class="list-row">${av}
              <span class="list-row__body">
                <span>${personLink(p)}</span>
                <span class="muted">${escapeHtml(formatDate(p.birth_date) || "—")} · ${escapeHtml(p.birth_place || "")}</span>
              </span>
            </li>`;
            })
            .join("")}
        </ul>
      </div>`;
  }

  function renderPersonBio(p, order) {
    if (!has(order, "editorial_person")) return "";
    const ed = p && p.editorial;
    const paras = ed && Array.isArray(ed.paragraphs) ? ed.paragraphs.filter(Boolean) : [];
    if (!paras.length) return "";
    const html = paras.map((t) => `<p>${escapeHtml(t)}</p>`);
    let body;
    if (ed.length === "long" && html.length > 1) {
      body =
        html[0] +
        `<details class="person-bio-more"><summary>Читать далее</summary>${html.slice(1).join("")}</details>`;
    } else {
      body = html.join("");
    }
    return `<section class="person-bio"><h3>О человеке</h3>${body}</section>`;
  }

  function renderPerson(core, order, id) {
    const p = core.people[id];
    if (!p) return `<div class="panel"><h2>Персона</h2><p class="empty">Не найдена.</p></div>`;
    const eventRows = [];
    const seenEv = {};
    function pushEvent(e, familyId) {
      if (!e) return;
      const key = String(e.type || "") + "|" + String(e.date || "") + "|" + String(e.place || "") + "|" + String(familyId || "");
      if (seenEv[key]) return;
      seenEv[key] = true;
      eventRows.push({ e: e, familyId: familyId || null });
    }
    (p.events || []).forEach((e) => pushEvent(e, null));
    (p.fams || []).forEach((fid) => {
      const fam = core.families && core.families[fid];
      (fam && fam.events ? fam.events : []).forEach((e) => pushEvent(e, fid));
    });
    const sortedRows =
      window.BookTimeline && typeof window.BookTimeline.sortEvents === "function"
        ? window.BookTimeline.sortEvents(
            eventRows.map((row) => ({
              date: row.e.date,
              type: row.e.type,
              place: row.e.place,
              id: row.e.id,
              e: row.e,
              familyId: row.familyId,
            })),
            "asc"
          )
        : eventRows;
    const events = sortedRows
      .map((row) => {
        const e = row.e || row;
        const who = row.familyId ? familyLink(core, row.familyId) : "";
        return `<li><strong>${escapeHtml(formatEventType(e.type))}</strong>${who ? " · " + who : ""} ${escapeHtml(formatDate(e.date))}
          <span class="muted">${escapeHtml(e.place || e.value || "")}</span></li>`;
      })
      .join("");
    const fams = (p.fams || []).map((fid) => `<li>${familyLink(core, fid)}</li>`).join("");
    return `
      <div class="panel">
        <div class="card-head card-head--person">
          ${window.BookMedia ? window.BookMedia.cardPhoto("person", p, displayName(p, core)) : ""}
          <div class="card-head__text">
            <h2>${escapeHtml(displayName(p, core))}</h2>
            <p class="muted">${escapeHtml(p.sex)} · ${escapeHtml(formatDate(p.birth_date) || "?")} — ${escapeHtml(formatDate(p.death_date))}</p>
            <p>${escapeHtml(p.birth_place || "")}</p>
          </div>
        </div>
        ${renderPersonBio(p, order)}
        <p><a href="#/tree/${p.id}">Открыть древо от этой персоны</a></p>
        <h3>События</h3>
        <ul class="list">${events || '<li class="empty">—</li>'}</ul>
        <h3>Семьи</h3>
        <ul class="list">${fams || '<li class="empty">—</li>'}</ul>
        <p><a href="#/people">← К списку</a></p>
      </div>`;
  }

  function renderSearch(core, query) {
    return `
      <div class="panel">
        <h2>Поиск</h2>
        <div class="toolbar">
          <input type="search" id="search-input" placeholder="Имя, фамилия, место…" value="${escapeHtml(query || "")}">
        </div>
      </div>
      ${query ? renderPeople(core, query) : '<p class="empty">Введите запрос.</p>'}`;
  }

  function renderStub(title) {
    return `<div class="panel"><h2>${escapeHtml(title)}</h2><p class="empty">Раздел пока недоступен.</p></div>`;
  }

  function render(core, order) {
    const route = parseRoute();
    const app = document.getElementById("app");
    buildNav(order);

    if (route.name === "home") {
      app.innerHTML = renderHome(core, order);
      return;
    }
    if (route.name === "people") {
      if (!has(order, "people_index")) {
        app.innerHTML = renderStub("Люди");
        return;
      }
      app.innerHTML = renderPeople(core, "");
      wirePeopleFilter(core, app);
      return;
    }
    if (route.name === "person") {
      app.innerHTML = renderPerson(core, order, route.params.id);
      return;
    }
    if (route.name === "search") {
      if (!has(order, "search")) {
        app.innerHTML = renderStub("Поиск");
        return;
      }
      let q = "";
      app.innerHTML = renderSearch(core, q);
      wireSearch(core, app);
      return;
    }
    if (route.name === "tree") {
      if (!has(order, "tree")) {
        app.innerHTML = renderStub("Древо");
        return;
      }
      app.innerHTML = window.BookBlocks.tree(core, order, route.params);
      const sel = document.getElementById("tree-root");
      if (sel) {
        sel.addEventListener("change", () => {
          location.hash = "#/tree/" + sel.value;
        });
      }
      const mount = document.getElementById("tree-viz");
      if (mount && window.BookTreeViz) {
        const rootId = (route.params && route.params.id) || sel && sel.value || order.root_person_id || core.meta.root_person_id;
        window.BookTreeViz.render(mount, core, { rootId: rootId });
      }
      return;
    }
    if (route.name === "timeline") {
      if (!has(order, "timeline")) {
        app.innerHTML = renderStub("Лента");
        return;
      }
      app.innerHTML = window.BookBlocks.timeline(core, order, { line: "all", types: [], dir: "asc" });
      wireTimeline(core, order, app);
      return;
    }
    if (route.name === "families") {
      if (!has(order, "families")) {
        app.innerHTML = renderStub("Семьи");
        return;
      }
      app.innerHTML = window.BookBlocks.families(core, order, {});
      return;
    }
    if (route.name === "family") {
      if (!has(order, "families")) {
        app.innerHTML = renderStub("Семьи");
        return;
      }
      app.innerHTML = window.BookBlocks.families(core, order, { id: route.params.id });
      return;
    }
    if (route.name === "stats") {
      if (!has(order, "stats")) {
        app.innerHTML = renderStub("Статистика");
        return;
      }
      app.innerHTML = window.BookBlocks.stats(core, order, { topic: route.params.topic });
      return;
    }
    if (route.name === "places") {
      if (!has(order, "places")) {
        app.innerHTML = renderStub("Места");
        return;
      }
      app.innerHTML = window.BookBlocks.places(core, order, {});
      return;
    }
    if (route.name === "place") {
      if (!has(order, "places")) {
        app.innerHTML = renderStub("Места");
        return;
      }
      app.innerHTML = window.BookBlocks.places(core, order, { id: route.params.id });
      return;
    }
    if (route.name === "events") {
      if (!has(order, "events")) {
        app.innerHTML = renderStub("События");
        return;
      }
      app.innerHTML = window.BookBlocks.events(core, order, { dir: "asc" });
      wireEvents(core, order, app);
      return;
    }
    if (route.name === "event") {
      if (!has(order, "events")) {
        app.innerHTML = renderStub("События");
        return;
      }
      app.innerHTML = window.BookBlocks.events(core, order, { id: route.params.id });
      return;
    }
    if (route.name === "map") {
      if (!has(order, "map")) {
        app.innerHTML = renderStub("Карта");
        return;
      }
      app.innerHTML = window.BookBlocks.map(core, order);
      const mount = document.getElementById("map-viz");
      if (mount && window.BookMapViz && window.BookMap) {
        const snap = window.BookMap.place(core, window.BOOK_GAZETTEER);
        window.BookMapViz.render(mount, snap, { hasPlaces: has(order, "places") });
      }
      return;
    }
    if (route.name === "records") {
      if (!has(order, "records")) {
        app.innerHTML = renderStub("Семейные рекорды");
        return;
      }
      app.innerHTML = window.BookBlocks.records(core, order);
      return;
    }
    if (route.name === "churches") {
      if (!has(order, "churches")) {
        app.innerHTML = renderStub("Церкви");
        return;
      }
      app.innerHTML = window.BookBlocks.churches(core, order, { id: route.params.id });
      return;
    }
    app.innerHTML = renderStub(route.name);
  }

  function wirePeopleFilter(core, app) {
    const input = document.getElementById("people-filter");
    if (!input) return;
    input.addEventListener("input", () => {
      const v = input.value;
      app.innerHTML = renderPeople(core, v);
      wirePeopleFilter(core, app);
      const again = document.getElementById("people-filter");
      if (again) {
        again.focus();
        const len = again.value.length;
        again.setSelectionRange(len, len);
      }
    });
  }

  function wireTimeline(core, order, app) {
    const lineSel = document.getElementById("timeline-line");
    const allBox = document.getElementById("timeline-type-all");
    const typeBoxes = Array.prototype.slice.call(document.querySelectorAll('input[name="timeline-type"]'));
    if (!lineSel) return;

    function currentTypes() {
      if (allBox && allBox.checked) return [];
      const picked = typeBoxes.filter((b) => b.checked).map((b) => b.value);
      return picked;
    }

    function currentDir() {
      const dirSel = document.getElementById("timeline-dir");
      return dirSel && dirSel.value === "desc" ? "desc" : "asc";
    }

    function currentState() {
      return { line: lineSel.value || "all", types: currentTypes(), dir: currentDir() };
    }

    function redraw(next) {
      app.innerHTML = window.BookBlocks.timeline(core, order, next);
      wireTimeline(core, order, app);
    }

    lineSel.addEventListener("change", function () {
      redraw(currentState());
    });
    const dirSel = document.getElementById("timeline-dir");
    if (dirSel) {
      dirSel.addEventListener("change", function () {
        redraw(currentState());
      });
    }

    if (allBox) {
      allBox.addEventListener("change", function () {
        if (allBox.checked) {
          typeBoxes.forEach((b) => {
            b.checked = false;
          });
          redraw({ line: lineSel.value || "all", types: [], dir: currentDir() });
          return;
        }
        allBox.checked = true;
      });
    }

    typeBoxes.forEach((box) => {
      box.addEventListener("change", function () {
        const picked = typeBoxes.filter((b) => b.checked).map((b) => b.value);
        if (!picked.length) {
          if (allBox) allBox.checked = true;
          redraw({ line: lineSel.value || "all", types: [], dir: currentDir() });
          return;
        }
        if (allBox) allBox.checked = false;
        redraw({ line: lineSel.value || "all", types: picked, dir: currentDir() });
      });
    });
  }

  function wireEvents(core, order, app) {
    const dirSel = document.getElementById("events-dir");
    if (!dirSel) return;
    dirSel.addEventListener("change", function () {
      app.innerHTML = window.BookBlocks.events(core, order, { dir: dirSel.value === "desc" ? "desc" : "asc" });
      wireEvents(core, order, app);
    });
  }

  function wireSearch(core, app) {
    const input = document.getElementById("search-input");
    if (!input) return;
    input.addEventListener("input", () => {
      app.innerHTML = renderSearch(core, input.value);
      wireSearch(core, app);
      const again = document.getElementById("search-input");
      if (again) {
        again.focus();
        const len = again.value.length;
        again.setSelectionRange(len, len);
      }
    });
  }

  function boot() {
    const core = window.CORE_DATA;
    const order = window.ORDER;
    if (!core || !order) {
      document.getElementById("app").innerHTML =
        '<div class="panel"><p class="empty">Нет CORE_DATA или ORDER. Сначала: python tools/import_gedcom.py</p></div>';
      return;
    }
    document.getElementById("brand-title").textContent = core.meta.title || "Книга рода";
    document.getElementById("brand-sub").textContent = "Офлайн-книга рода";
    render(core, order);
    window.addEventListener("hashchange", () => render(core, order));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
