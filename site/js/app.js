(function () {
  const { escapeHtml, personLink, formatDate, formatEventType, displayName } = window.BookBlockUtils;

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
          (id === "map" && route.name === "map");
        return `<a href="${item.route}" class="${active ? "active" : ""}">${escapeHtml(item.nav_label)}</a>`;
      })
      .join("");
  }

  function renderHome(core, order) {
    const root = core.people[order.root_person_id || core.meta.root_person_id];
    return `
      <section class="hero">
        <h1>${escapeHtml(core.meta.title || "Книга рода")}</h1>
        <p>Офлайн-книга рода: люди, семьи, древо, места и события — открывается без интернета.</p>
        <div class="meta-row">
          <span class="pill">${core.meta.person_count} персон</span>
          <span class="pill">${core.meta.family_count} семей</span>
          <span class="pill">${core.meta.event_count} событий</span>
          ${root ? `<span class="pill">Корень: ${escapeHtml(displayName(root, core))}</span>` : ""}
        </div>
        <p style="margin-top:1.25rem">
          <a href="#/people">К списку людей →</a>
          ${has(order, "tree") ? ` · <a href="#/tree">Древо</a>` : ""}
          ${has(order, "timeline") ? ` · <a href="#/timeline">Лента</a>` : ""}
          ${has(order, "events") ? ` · <a href="#/events">События</a>` : ""}
          ${has(order, "places") ? ` · <a href="#/places">Места</a>` : ""}
          ${has(order, "map") ? ` · <a href="#/map">Карта</a>` : ""}
        </p>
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
            .map(
              (p) => `<li>
              <span>${personLink(p)}</span>
              <span class="muted">${escapeHtml(formatDate(p.birth_date) || "—")} · ${escapeHtml(p.birth_place || "")}</span>
            </li>`
            )
            .join("")}
        </ul>
      </div>`;
  }

  function renderPerson(core, id) {
    const p = core.people[id];
    if (!p) return `<div class="panel"><h2>Персона</h2><p class="empty">Не найдена.</p></div>`;
    const events = (p.events || [])
      .map(
        (e) =>
          `<li><strong>${escapeHtml(formatEventType(e.type))}</strong> ${escapeHtml(formatDate(e.date))}
          <span class="muted">${escapeHtml(e.place || e.value || "")}</span></li>`
      )
      .join("");
    const fams = (p.fams || [])
      .map((fid) => `<li><a href="#/family/${fid}">Семья ${escapeHtml(fid)}</a></li>`)
      .join("");
    return `
      <div class="panel">
        <h2>${escapeHtml(displayName(p, core))}</h2>
        <p class="muted">${escapeHtml(p.sex)} · ${escapeHtml(formatDate(p.birth_date) || "?")} — ${escapeHtml(formatDate(p.death_date))}</p>
        <p>${escapeHtml(p.birth_place || "")}</p>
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
      app.innerHTML = renderPerson(core, route.params.id);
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
      app.innerHTML = window.BookBlocks.timeline(core, order, { line: "all", type: "all" });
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
      app.innerHTML = window.BookBlocks.events(core, order, {});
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
    const typeSel = document.getElementById("timeline-type");
    if (!lineSel || !typeSel) return;
    function onChange() {
      const next = { line: lineSel.value || "all", type: typeSel.value || "all" };
      app.innerHTML = window.BookBlocks.timeline(core, order, next);
      wireTimeline(core, order, app);
    }
    lineSel.addEventListener("change", onChange);
    typeSel.addEventListener("change", onChange);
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
