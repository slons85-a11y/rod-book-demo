/* SVG renderer + pan-zoom for BookTreeLayout. file://, no npm. */
(function (global) {
  const MODE_KEY = "bookTreeVizMode";
  const GENS_KEY = "bookTreeVizGens";
  const GENS_MIN = 2;
  const GENS_MAX = 8;
  const GENS_DEFAULT = 4;
  const MODES = [
    { id: "hourglass", label: "Песочные часы" },
    { id: "relatives", label: "Все родственники" },
  ];

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function yearOf(raw) {
    if (raw == null) return "";
    const m = String(raw).match(/(\d{3,4})(?!.*\d)/);
    return m ? m[1] : "";
  }

  function lifeSpan(p) {
    const a = yearOf(p && p.birth_date);
    const b = yearOf(p && p.death_date);
    if (a && b) return a + " — " + b;
    if (a) return a + " —";
    if (b) return "— " + b;
    return "";
  }

  function personWord(n) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "персона";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "персоны";
    return "персон";
  }

  function readMode() {
    try {
      const v = sessionStorage.getItem(MODE_KEY);
      if (v === "hourglass" || v === "relatives") return v;
    } catch (e) {}
    return "hourglass";
  }

  function writeMode(mode) {
    try {
      sessionStorage.setItem(MODE_KEY, mode);
    } catch (e) {}
  }

  function gensWord(n) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "поколение";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "поколения";
    return "поколений";
  }

  function clampGens(n) {
    const v = parseInt(n, 10);
    if (!isFinite(v)) return GENS_DEFAULT;
    return Math.max(GENS_MIN, Math.min(GENS_MAX, v));
  }

  function readGens() {
    try {
      return clampGens(sessionStorage.getItem(GENS_KEY));
    } catch (e) {}
    return GENS_DEFAULT;
  }

  function writeGens(n) {
    try {
      sessionStorage.setItem(GENS_KEY, String(clampGens(n)));
    } catch (e) {}
  }

  function layoutOptions(generations) {
    const gens = clampGens(generations);
    return { maxUp: gens, maxDown: gens, maxCousinGen: gens };
  }

  function bboxOf(nodes, m) {
    if (!nodes.length) return { x: 0, y: 0, w: m.CARD_W, h: m.CARD_H };
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    nodes.forEach(function (n) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + m.CARD_W);
      maxY = Math.max(maxY, n.y + m.CARD_H);
    });
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  function nodeByKey(nodes) {
    const map = {};
    nodes.forEach(function (n) {
      map[n.key] = n;
    });
    return map;
  }

  function familyPaths(link, map, m) {
    const parents = (link.parents || []).map(function (k) {
      return map[k];
    }).filter(Boolean);
    const children = (link.children || []).map(function (k) {
      return map[k];
    }).filter(Boolean);
    if (!parents.length || !children.length) return "";
    const joinX =
      parents.reduce(function (s, p) {
        return s + p.x + m.CARD_W / 2;
      }, 0) / parents.length;
    const startY =
      parents.length >= 2
        ? Math.max.apply(
            null,
            parents.map(function (p) {
              return p.y + m.CARD_H / 2;
            })
          )
        : parents[0].y + m.CARD_H;
    const cMids = children.map(function (c) {
      return { x: c.x + m.CARD_W / 2, y: c.y };
    });
    const barY =
      (Math.max.apply(
        null,
        parents.map(function (p) {
          return p.y + m.CARD_H;
        })
      ) +
        Math.min.apply(
          null,
          cMids.map(function (c) {
            return c.y;
          })
        )) /
      2;
    const xs = cMids
      .map(function (c) {
        return c.x;
      })
      .concat([joinX]);
    const parts = ["M" + joinX + " " + startY + " V" + barY, "M" + Math.min.apply(null, xs) + " " + barY + " H" + Math.max.apply(null, xs)];
    cMids.forEach(function (c) {
      parts.push("M" + c.x + " " + barY + " V" + c.y);
    });
    return parts.join(" ");
  }

  function spousePath(link, map, m) {
    const a = map[link.a];
    const b = map[link.b];
    if (!a || !b) return "";
    const left = a.x <= b.x ? a : b;
    const right = a.x <= b.x ? b : a;
    const y = left.y + m.CARD_H / 2;
    return "M" + (left.x + m.CARD_W) + " " + y + " H" + right.x;
  }

  function cardClass(p, node) {
    const sex = p && p.sex === "F" ? "f" : p && p.sex === "M" ? "m" : "u";
    let cls = "tree-card tree-card--" + sex;
    if (node.focus) cls += " is-focus";
    if (node.spouse) cls += " is-spouse";
    return cls;
  }

  function renderSvg(core, model) {
    const m = model.metrics || global.BookTreeLayout.METRICS;
    const map = nodeByKey(model.nodes);

    const familyD = [];
    const spouseD = [];
    const spouseDrawn = {};
    function addSpouseLine(a, b) {
      if (!a || !b || a === b) return;
      const k = a < b ? a + "|" + b : b + "|" + a;
      if (spouseDrawn[k]) return;
      spouseDrawn[k] = true;
      const d = spousePath({ a: a, b: b }, map, m);
      if (d) spouseD.push(d);
    }
    (model.links || []).forEach(function (link) {
      if (link.kind === "family") {
        const d = familyPaths(link, map, m);
        if (d) familyD.push(d);
        const parents = link.parents || [];
        for (let i = 0; i < parents.length; i++) {
          for (let j = i + 1; j < parents.length; j++) {
            addSpouseLine(parents[i], parents[j]);
          }
        }
      } else if (link.kind === "spouse") {
        addSpouseLine(link.a, link.b);
      }
    });

    const cards = model.nodes
      .map(function (node) {
        const p = core.people[node.id];
        if (!p) return "";
        const surname = escapeHtml(
          (global.BookPersonName && global.BookPersonName.displaySurnameLine(p, core)) || p.surname || ""
        );
        const given = escapeHtml(p.given || p.name || "");
        const dates = escapeHtml(lifeSpan(p));
        const label = escapeHtml(
          (global.BookPersonName && global.BookPersonName.displayName(p, core)) || p.name || node.id
        );
        return (
          '<g class="' +
          cardClass(p, node) +
          '" data-id="' +
          escapeHtml(node.id) +
          '" transform="translate(' +
          node.x +
          "," +
          node.y +
          ')">' +
          "<title>" +
          label +
          ". Клик — корень схемы</title>" +
          '<rect class="tree-card__bg" x="0" y="0" width="' +
          m.CARD_W +
          '" height="' +
          m.CARD_H +
          '" rx="8" ry="8"></rect>' +
          '<text class="tree-card__surname" x="12" y="22">' +
          surname +
          "</text>" +
          '<text class="tree-card__given" x="12" y="42">' +
          given +
          "</text>" +
          '<text class="tree-card__dates" x="12" y="58">' +
          dates +
          "</text>" +
          '<a class="tree-card__profile" href="#/person/' +
          encodeURIComponent(node.id) +
          '"><text x="' +
          (m.CARD_W - 10) +
          '" y="70" text-anchor="end">профиль</text></a>' +
          "</g>"
        );
      })
      .join("");

    return (
      '<svg class="tree-viz-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Генеалогическое древо">' +
      '<g class="tree-viz-world">' +
      '<path class="tree-edge tree-edge--family" d="' +
      escapeHtml(familyD.join(" ")) +
      '"></path>' +
      '<path class="tree-edge tree-edge--spouse" d="' +
      escapeHtml(spouseD.join(" ")) +
      '"></path>' +
      cards +
      "</g></svg>"
    );
  }

  function fitView(view, box, viewport) {
    const vw = Math.max(120, viewport.clientWidth);
    const vh = Math.max(120, viewport.clientHeight);
    const pad = 28;
    const k = Math.min(1.05, (vw - pad * 2) / Math.max(1, box.w), (vh - pad * 2) / Math.max(1, box.h));
    view.k = Math.max(0.12, k);
    view.x = (vw - box.w * view.k) / 2 - box.x * view.k;
    view.y = (vh - box.h * view.k) / 2 - box.y * view.k;
  }

  function applyView(world, view) {
    world.setAttribute("transform", "translate(" + view.x + "," + view.y + ") scale(" + view.k + ")");
  }

  function initialView(view, box, viewport, nodes, m, rootId) {
    if (viewport.clientWidth < 720) {
      fitView(view, box, viewport);
      return;
    }
    const vw = Math.max(120, viewport.clientWidth);
    const vh = Math.max(120, viewport.clientHeight);
    const tooWide = box.w > vw * 1.35 || box.h > vh * 1.35;
    const focus = (nodes || []).filter(function (n) {
      return n.focus || n.id === rootId;
    })[0];
    if (tooWide && focus) {
      view.k = 1;
      view.x = vw / 2 - (focus.x + m.CARD_W / 2);
      view.y = vh / 2 - (focus.y + m.CARD_H / 2);
      return;
    }
    fitView(view, box, viewport);
  }

  function bindPinch(viewport, zoomAt, onPinch) {
    let pinching = false;
    let lastDist = 0;
    function dist(a, b) {
      const dx = a.clientX - b.clientX;
      const dy = a.clientY - b.clientY;
      return Math.sqrt(dx * dx + dy * dy) || 1;
    }
    viewport.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches.length < 2) return;
        e.preventDefault();
        pinching = true;
        lastDist = dist(e.touches[0], e.touches[1]);
        if (onPinch) onPinch();
      },
      { passive: false }
    );
    viewport.addEventListener(
      "touchmove",
      function (e) {
        if (!pinching || e.touches.length < 2) return;
        e.preventDefault();
        const d = dist(e.touches[0], e.touches[1]);
        const factor = d / lastDist;
        lastDist = d;
        const rect = viewport.getBoundingClientRect();
        const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
        const my = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
        zoomAt(mx, my, factor);
      },
      { passive: false }
    );
    function endPinch(e) {
      if (!e.touches || e.touches.length < 2) pinching = false;
    }
    viewport.addEventListener("touchend", endPinch);
    viewport.addEventListener("touchcancel", function () {
      pinching = false;
    });
    return function isPinching() {
      return pinching;
    };
  }

  function bindPanZoom(viewport, world, box, m, nodes, rootId) {
    const view = { x: 0, y: 0, k: 1 };
    initialView(view, box, viewport, nodes, m, rootId);
    applyView(world, view);

    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let cardId = null;

    function zoomAt(mx, my, factor) {
      const wx = (mx - view.x) / view.k;
      const wy = (my - view.y) / view.k;
      view.k = Math.max(0.12, Math.min(2.8, view.k * factor));
      view.x = mx - wx * view.k;
      view.y = my - wy * view.k;
      applyView(world, view);
    }

    const isPinching = bindPinch(viewport, zoomAt, function () {
      moved = true;
      dragging = false;
      cardId = null;
      viewport.classList.remove("is-panning");
    });

    viewport.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      if (isPinching()) return;
      const profile = e.target.closest && e.target.closest(".tree-card__profile");
      if (profile) return;
      const card = e.target.closest && e.target.closest(".tree-card");
      cardId = card ? card.getAttribute("data-id") : null;
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add("is-panning");
    });
    viewport.addEventListener("pointermove", function (e) {
      if (!dragging || isPinching()) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (!moved && dx * dx + dy * dy > 25) moved = true;
      if (moved) {
        view.x += dx;
        view.y += dy;
        applyView(world, view);
      }
      lastX = e.clientX;
      lastY = e.clientY;
    });
    function endPan(e) {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-panning");
      if (!moved && cardId) {
        location.hash = "#/tree/" + cardId;
      }
      cardId = null;
      if (e && viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
        viewport.releasePointerCapture(e.pointerId);
      }
    }
    viewport.addEventListener("pointerup", endPan);
    viewport.addEventListener("pointercancel", endPan);
    viewport.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        const rect = viewport.getBoundingClientRect();
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor);
      },
      { passive: false }
    );

    return {
      zoomIn: function () {
        zoomAt(viewport.clientWidth / 2, viewport.clientHeight / 2, 1.2);
      },
      zoomOut: function () {
        zoomAt(viewport.clientWidth / 2, viewport.clientHeight / 2, 1 / 1.2);
      },
      fit: function () {
        fitView(view, box, viewport);
        applyView(world, view);
      },
    };
  }

  function render(el, core, options) {
    options = options || {};
    if (!el) return;
    const Layout = global.BookTreeLayout;
    if (!Layout) {
      el.innerHTML = '<p class="empty">Нет модуля раскладки древа.</p>';
      return;
    }
    const rootId = options.rootId;
    if (!rootId || !core || !core.people || !core.people[rootId]) {
      el.innerHTML = '<p class="empty">Корень схемы не найден.</p>';
      return;
    }
    const mode = options.mode || readMode();
    writeMode(mode === "relatives" ? "relatives" : "hourglass");
    const generations = clampGens(options.generations != null ? options.generations : readGens());
    writeGens(generations);
    const model = Layout.layout(core, rootId, mode, layoutOptions(generations));
    const m = model.metrics || Layout.METRICS;
    const n = model.nodes.length;
    const modeBtns = MODES.map(function (item) {
      const on = item.id === mode ? " is-active" : "";
      return (
        '<button type="button" class="tree-viz-mode' +
        on +
        '" data-mode="' +
        item.id +
        '">' +
        escapeHtml(item.label) +
        "</button>"
      );
    }).join("");
    let gensOpts = "";
    for (let g = GENS_MIN; g <= GENS_MAX; g++) {
      gensOpts +=
        '<option value="' +
        g +
        '"' +
        (g === generations ? " selected" : "") +
        ">" +
        g +
        " " +
        gensWord(g) +
        "</option>";
    }

    el.innerHTML =
      '<div class="tree-viz">' +
      '<div class="tree-viz-toolbar">' +
      '<div class="tree-viz-modes" role="tablist" aria-label="Вид схемы">' +
      modeBtns +
      "</div>" +
      '<label class="tree-viz-gens">Поколений ' +
      '<select id="tree-gens" aria-label="Число поколений">' +
      gensOpts +
      "</select></label>" +
      '<div class="tree-viz-zoom">' +
      '<button type="button" class="tree-viz-btn" data-act="out" title="Мельче">−</button>' +
      '<button type="button" class="tree-viz-btn" data-act="fit" title="Вписать">⊡</button>' +
      '<button type="button" class="tree-viz-btn" data-act="in" title="Крупнее">+</button>' +
      "</div>" +
      '<span class="muted tree-viz-count">На схеме: ' +
      n +
      " " +
      personWord(n) +
      "</span>" +
      "</div>" +
      (n
        ? '<div class="tree-viz-viewport" tabindex="0">' + renderSvg(core, model) + "</div>"
        : '<p class="empty">Некого показать на схеме.</p>') +
      '<p class="tree-viz-hint muted">Перетаскивание — сдвиг. Масштаб — кнопки − ⊡ + или щипок. Карточка — новый корень, «профиль» — персона.</p>' +
      "</div>";

    if (!n) {
      bindControls(el, core, rootId);
      return;
    }
    const viewport = el.querySelector(".tree-viz-viewport");
    const world = el.querySelector(".tree-viz-world");
    const box = bboxOf(model.nodes, m);
    const cam = bindPanZoom(viewport, world, box, m, model.nodes, model.rootId);
    el.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const act = btn.getAttribute("data-act");
        if (act === "in") cam.zoomIn();
        else if (act === "out") cam.zoomOut();
        else cam.fit();
      });
    });
    bindControls(el, core, rootId);
  }

  function bindControls(el, core, rootId) {
    el.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        render(el, core, {
          rootId: rootId,
          mode: btn.getAttribute("data-mode"),
          generations: readGens(),
        });
      });
    });
    const gensSel = el.querySelector("#tree-gens");
    if (gensSel) {
      gensSel.addEventListener("change", function () {
        render(el, core, {
          rootId: rootId,
          mode: readMode(),
          generations: clampGens(gensSel.value),
        });
      });
    }
  }

  global.BookTreeViz = {
    render: render,
    modes: MODES,
  };
})(typeof window !== "undefined" ? window : this);
