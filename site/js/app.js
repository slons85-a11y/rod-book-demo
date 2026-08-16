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
          ${has(order, "records") ? ` · <a href="#/records">Рекорды</a>` : ""}
          ${has(order, "churches") ? ` · <a href="#/churches">Церкви</a>` : ""}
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
