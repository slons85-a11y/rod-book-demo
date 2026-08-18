/* SVG settlement map + pan-zoom. file://, no tiles. */
(function (global) {
  const R_SETTLE = [8, 11, 14, 18];
  const R_REGION = [6, 8, 11, 14];
  const CORE_DEG = 6;
  const PLATE = { west: 28, east: 56, south: 50, north: 62, W: 1120, H: 630 };
  const PLATE_REL = "media/map/map-backdrop-eu-ru-19c.svg";

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function radiusOf(pin) {
    const step = Math.max(0, Math.min(3, pin.radiusStep || 0));
    const table = pin.kind === "region" ? R_REGION : R_SETTLE;
    return table[step];
  }

  function median(nums) {
    const s = nums.slice().sort(function (a, b) {
      return a - b;
    });
    const n = s.length;
    if (!n) return 0;
    const mid = Math.floor(n / 2);
    if (n % 2) return s[mid];
    return (s[mid - 1] + s[mid]) / 2;
  }

  function splitCore(pins) {
    if (!pins.length) return { core: [], outliers: [] };
    const medLon = median(pins.map(function (p) {
      return p.lon;
    }));
    const medLat = median(pins.map(function (p) {
      return p.lat;
    }));
    const core = [];
    const outliers = [];
    pins.forEach(function (p) {
      const d = Math.hypot(p.lon - medLon, p.lat - medLat);
      if (d > CORE_DEG) outliers.push(p);
      else core.push(p);
    });
    if (!core.length) return { core: pins.slice(), outliers: [] };
    outliers.sort(function (a, b) {
      return String(a.label).localeCompare(String(b.label), "ru");
    });
    return { core: core, outliers: outliers };
  }

  function boxOfNodes(nodes) {
    if (!nodes.length) return { x: 0, y: 0, w: 400, h: 280 };
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    nodes.forEach(function (n) {
      minX = Math.min(minX, n.x - n.r - 8);
      minY = Math.min(minY, n.y - n.r - 8);
      maxX = Math.max(maxX, n.x + n.r + 8);
      maxY = Math.max(maxY, n.y + n.r + 28);
    });
    return { x: minX, y: minY, w: Math.max(80, maxX - minX), h: Math.max(80, maxY - minY) };
  }

  function boxAroundNode(n, sceneBox) {
    const side = Math.max(sceneBox.w, sceneBox.h);
    const field = Math.max(70, side * 0.1);
    return { x: n.x - field, y: n.y - field, w: field * 2, h: field * 2 };
  }

  function lonLatToXY(lon, lat) {
    const x = ((lon - PLATE.west) / (PLATE.east - PLATE.west)) * PLATE.W;
    const y = ((PLATE.north - lat) / (PLATE.north - PLATE.south)) * PLATE.H;
    return { x: x, y: y };
  }

  function plateHref() {
    const map = global.BOOK_MAP_SRC;
    if (map && map[PLATE_REL]) return map[PLATE_REL];
    return PLATE_REL;
  }

  function plateHtml() {
    const href = plateHref();
    return (
      '<g class="map-viz-plate" pointer-events="none">' +
      '<image href="' +
      escapeHtml(href) +
      '" xlink:href="' +
      escapeHtml(href) +
      '" x="0" y="0" width="' +
      PLATE.W +
      '" height="' +
      PLATE.H +
      '" preserveAspectRatio="none"></image></g>'
    );
  }

  function projectPins(pins) {
    const plateBox = { x: 0, y: 0, w: PLATE.W, h: PLATE.H };
    if (!pins.length) return { nodes: [], box: plateBox };
    const nodes = pins.map(function (p) {
      const xy = lonLatToXY(p.lon, p.lat);
      return { pin: p, x: xy.x, y: xy.y, r: radiusOf(p) };
    });
    return { nodes: nodes, box: boxOfNodes(nodes) };
  }

  function fitView(view, box, viewport) {
    const vw = Math.max(120, viewport.clientWidth);
    const vh = Math.max(120, viewport.clientHeight);
    const pad = 28;
    const k = Math.min(1.15, (vw - pad * 2) / Math.max(1, box.w), (vh - pad * 2) / Math.max(1, box.h));
    view.k = Math.max(0.12, k);
    view.x = (vw - box.w * view.k) / 2 - box.x * view.k;
    view.y = (vh - box.h * view.k) / 2 - box.y * view.k;
  }

  function applyView(world, view) {
    world.setAttribute("transform", "translate(" + view.x + "," + view.y + ") scale(" + view.k + ")");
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

  function bindPanZoom(viewport, world, startBox) {
    const view = { x: 0, y: 0, k: 1 };
    fitView(view, startBox, viewport);
    applyView(world, view);

    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;

    function zoomAt(mx, my, factor) {
      const wx = (mx - view.x) / view.k;
      const wy = (my - view.y) / view.k;
      view.k = Math.max(0.12, Math.min(3.2, view.k * factor));
      view.x = mx - wx * view.k;
      view.y = my - wy * view.k;
      applyView(world, view);
    }

    const isPinching = bindPinch(viewport, zoomAt, function () {
      moved = true;
      dragging = false;
      viewport.classList.remove("is-panning");
    });

    viewport.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      if (isPinching()) return;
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
      fitBox: function (box) {
        fitView(view, box, viewport);
        applyView(world, view);
      },
      getView: function () {
        return view;
      },
      didMove: function () {
        return moved;
      },
    };
  }

  function staggerCoreLabels(nodes) {
    const ordered = nodes.slice().sort(function (a, b) {
      return a.x - b.x;
    });
    ordered.forEach(function (n) {
      n.labelDy = n.r + 14;
    });
    for (let i = 1; i < ordered.length; i++) {
      const cur = ordered[i];
      let shifted = false;
      for (let j = 0; j < i; j++) {
        const prev = ordered[j];
        const dx = Math.abs(cur.x - prev.x);
        const dy = Math.abs(cur.labelDy - prev.labelDy);
        if (dx < 40 && dy < 14) {
          cur.labelDy += 14;
          shifted = true;
          break;
        }
      }
      if (shifted) continue;
    }
  }

  function pinInFrame(viewport, view, n) {
    if (!viewport || !view || !n) return false;
    const sx = n.x * view.k + view.x;
    const sy = n.y * view.k + view.y;
    const vw = Math.max(1, viewport.clientWidth);
    const vh = Math.max(1, viewport.clientHeight);
    const inBox = sx >= vw * 0.15 && sx <= vw * 0.85 && sy >= vh * 0.15 && sy <= vh * 0.85;
    return inBox && n.r * view.k >= 10;
  }

  function renderSvg(model, arcs, showArcs) {
    const nodes = model.nodes.slice().sort(function (a, b) {
      if (a.pin.kind !== b.pin.kind) return a.pin.kind === "region" ? -1 : 1;
      return b.r - a.r;
    });
    const byId = {};
    model.nodes.forEach(function (n) {
      byId[n.pin.anchorId] = n;
    });
    const STROKE = [1.75, 2.5, 3.5, 5];
    function arcStroke(count) {
      if (count >= 20) return STROKE[3];
      if (count >= 8) return STROKE[2];
      if (count >= 3) return STROKE[1];
      return STROKE[0];
    }
    const arcPaths = (arcs || [])
      .map(function (arc) {
        const a = byId[arc.fromId];
        const b = byId[arc.toId];
        if (!a || !b) return "";
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const sign = arc.fromId < arc.toId ? 1 : -1;
        const off = 16 * sign;
        const cx = mx + (-dy / len) * off;
        const cy = my + (dx / len) * off;
        return (
          '<path class="map-arc" d="M ' +
          a.x +
          " " +
          a.y +
          " Q " +
          cx +
          " " +
          cy +
          " " +
          b.x +
          " " +
          b.y +
          '" stroke-width="' +
          arcStroke(arc.count || 1) +
          '"></path>'
        );
      })
      .join("");
    const pins = nodes
      .map(function (n) {
        const kind = n.pin.kind === "region" ? "region" : "settlement";
        return (
          '<g class="map-pin map-pin--' +
          kind +
          '" data-anchor="' +
          escapeHtml(n.pin.anchorId) +
          '" transform="translate(' +
          n.x +
          "," +
          n.y +
          ')">' +
          '<circle class="map-pin__dot" r="' +
          n.r +
          '"></circle>' +
          '<text class="map-pin__label" y="' +
          (n.labelDy != null ? n.labelDy : n.r + 14) +
          '" text-anchor="middle">' +
          escapeHtml(n.pin.label) +
          "</text>" +
          "</g>"
        );
      })
      .join("");
    return (
      '<svg class="map-viz-svg" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Схема расселения">' +
      '<rect class="map-viz-ground" x="-2000" y="-2000" width="6000" height="6000"></rect>' +
      '<g class="map-viz-world">' +
      plateHtml() +
      '<g class="map-arcs"' +
      (showArcs ? "" : ' style="display:none"') +
      ">" +
      arcPaths +
      "</g>" +
      pins +
      "</g></svg>"
    );
  }

  function isTempleName(name) {
    const churches = global.BookChurches;
    if (churches && typeof churches.isTempleName === "function") {
      return churches.isTempleName(name);
    }
    const t = String(name || "").toLowerCase();
    return /(^|[\s,.;:()«»"'-])(церковь|собор|храм|приход|church|cathedral|chapel)([\s,.;:()«»"'-]|$)/i.test(
      t
    );
  }

  function ruTempleWord(n) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "храм";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "храма";
    return "храмов";
  }

  function weightLine(pin) {
    const n = pin.weight || 0;
    if (pin.weightSource === "births") {
      if (!n) return "нет родившихся в срезе";
      return n + " родившихся";
    }
    return n + " упоминаний";
  }

  function clusterLead(pin) {
    const names = pin.placeNames || [];
    if (names.length <= 1) return "";
    let temples = 0;
    names.forEach(function (pl) {
      if (isTempleName(pl.name)) temples += 1;
    });
    const towns = names.length - temples;
    if (towns === 1 && temples > 0) {
      return "В точку входят город и " + temples + " " + ruTempleWord(temples);
    }
    return names.length + " мест книги";
  }

  function panelHtml(pin, opts) {
    opts = opts || {};
    if (!pin) {
      return '<p class="muted">Выберите место на схеме.</p>';
    }
    const hasPlaces = !!opts.hasPlaces;
    const utils = global.BookBlockUtils || {};
    const personLink = utils.personLink;
    const names = pin.placeNames || [];
    const lead = clusterLead(pin);
    const placesList =
      names.length > 1
        ? "<h4>Места книги</h4><ul class=\"list\">" +
          names
            .map(function (pl) {
              const label = escapeHtml(pl.name);
              if (hasPlaces && pl.id) {
                return "<li><a href=\"#/place/" + encodeURIComponent(pl.id) + "\">" + label + "</a></li>";
              }
              return "<li>" + label + "</li>";
            })
            .join("") +
          "</ul>"
        : "";
    const born = (pin.born || [])
      .map(function (p) {
        if (personLink && global.CORE_DATA && global.CORE_DATA.people && global.CORE_DATA.people[p.id]) {
          return "<li>" + personLink(global.CORE_DATA.people[p.id]) + "</li>";
        }
        return "<li><a href=\"#/person/" + encodeURIComponent(p.id) + "\">" + escapeHtml(p.name) + "</a></li>";
      })
      .join("");
    const cta =
      hasPlaces && pin.primaryPlaceId
        ? '<p class="map-anchor-cta"><a href="#/place/' +
          encodeURIComponent(pin.primaryPlaceId) +
          '">Открыть карточку места</a></p>'
        : "";
    return (
      "<h3>" +
      escapeHtml(pin.label) +
      "</h3>" +
      '<p class="muted">' +
      (pin.kind === "region" ? "губерния / уезд" : "населённый пункт") +
      " · " +
      weightLine(pin) +
      "</p>" +
      (lead ? '<p class="muted">' + escapeHtml(lead) + "</p>" : "") +
      cta +
      placesList +
      "<h4>Родились здесь</h4>" +
      '<ul class="list">' +
      (born || '<li class="empty">—</li>') +
      "</ul>"
    );
  }

  function chipsHtml(outliers, pinCount) {
    if (!outliers.length || pinCount <= 2) return "";
    const btns = outliers
      .map(function (p) {
        return (
          '<button type="button" class="map-chip" data-chip="' +
          escapeHtml(p.anchorId) +
          '">' +
          escapeHtml(p.label) +
          "</button>"
        );
      })
      .join("");
    return (
      '<p class="muted map-viz-chips-label">Ещё на схеме</p>' +
      '<div class="map-viz-chips" role="group" aria-label="Ещё на схеме">' +
      btns +
      "</div>"
    );
  }

  function render(el, snapshot, opts) {
    opts = opts || {};
    if (!el) return;
    snapshot = snapshot || { pins: [], unmatched: [], stats: {} };
    const pins = snapshot.pins || [];
    const arcs = snapshot.arcs || [];
    const stats = snapshot.stats || {};
    const model = projectPins(pins);
    const split = splitCore(pins);
    const coreIds = {};
    split.core.forEach(function (p) {
      coreIds[p.anchorId] = true;
    });
    const coreNodes = model.nodes.filter(function (n) {
      return coreIds[n.pin.anchorId];
    });
    const coreBox = coreNodes.length ? boxOfNodes(coreNodes) : model.box;
    staggerCoreLabels(coreNodes);
    const emptyCopy =
      stats.placesTotal > 0
        ? "Эти названия не нашлись в справочнике схемы"
        : "В этой книге нет мест.";
    const coreBtn = split.outliers.length
      ? '<button type="button" class="map-viz-frame-btn" data-act="fit-core">Родные края</button>'
      : "";
    const arcPeople = arcs.reduce(function (n, a) {
      return n + (a.count || 0);
    }, 0);
    const arcsToggle = arcs.length
      ? '<label class="map-arcs-toggle"><input type="checkbox" id="map-arcs-on"> Переезды' +
        ' <span class="muted">' +
        arcPeople +
        " переездов</span></label>"
      : "";
    const arcsLegend =
      arcs.length
        ? '<p class="muted map-arcs-legend" hidden>Линия — родился в одном месте, умер в другом.</p>'
        : "";
    const listHtml = pins.length
      ? '<ul class="map-pin-list">' +
        pins
          .map(function (p) {
            return (
              '<li class="map-pin-list__item" data-list-anchor="' +
              escapeHtml(p.anchorId) +
              '"><button type="button">' +
              escapeHtml(p.label) +
              ' <span class="muted">' +
              escapeHtml(weightLine(p)) +
              "</span></button></li>"
            );
          })
          .join("") +
        "</ul>"
      : "";

    el.innerHTML =
      '<div class="map-viz">' +
      '<div class="map-viz-toolbar">' +
      '<div class="map-viz-zoom">' +
      '<button type="button" class="tree-viz-btn" data-act="out" title="Мельче">−</button>' +
      '<button type="button" class="tree-viz-btn" data-act="fit" title="Все места">⊡</button>' +
      '<button type="button" class="tree-viz-btn" data-act="in" title="Крупнее">+</button>' +
      "</div>" +
      coreBtn +
      '<button type="button" class="map-viz-frame-btn" data-act="fit">Все места</button>' +
      arcsToggle +
      '<span class="muted map-cam-status" id="map-cam-status"></span>' +
      '<span class="muted map-viz-hint">Клик — панель рядом. Масштаб — кнопки или щипок.</span>' +
      "</div>" +
      arcsLegend +
      chipsHtml(split.outliers, pins.length) +
      '<div class="map-viz-body">' +
      '<div class="map-viz-viewport' +
      (pins.length ? "" : " map-viz-viewport--empty") +
      '" tabindex="0">' +
      (pins.length ? renderSvg(model, arcs, false) : '<p class="empty map-viz-empty">' + emptyCopy + "</p>") +
      "</div>" +
      '<aside class="map-anchor-panel" id="map-anchor-panel"></aside>' +
      "</div>" +
      listHtml +
      "</div>";

    const panel = el.querySelector("#map-anchor-panel");
    const statusEl = el.querySelector("#map-cam-status");
    let selected = pins[0] || null;
    let camMode = pins.length ? "core" : "";

    function statusText() {
      if (!pins.length) return "";
      if (camMode === "all") return "Сейчас: все места";
      if (camMode === "focus" && selected) return "Сейчас: " + selected.label;
      return "Сейчас: родные края";
    }

    function show(pin) {
      selected = pin;
      el.querySelectorAll(".map-pin").forEach(function (g) {
        g.classList.toggle("is-selected", pin && g.getAttribute("data-anchor") === pin.anchorId);
      });
      el.querySelectorAll(".map-chip").forEach(function (btn) {
        btn.classList.toggle("is-selected", pin && btn.getAttribute("data-chip") === pin.anchorId);
      });
      el.querySelectorAll(".map-pin-list__item").forEach(function (row) {
        row.classList.toggle("is-selected", pin && row.getAttribute("data-list-anchor") === pin.anchorId);
      });
      if (panel) panel.innerHTML = panelHtml(pin, opts);
      if (statusEl) statusEl.textContent = statusText();
    }
    if (statusEl) statusEl.textContent = statusText();
    show(selected);

    if (!pins.length) return;

    const viewport = el.querySelector(".map-viz-viewport");
    const world = el.querySelector(".map-viz-world");
    const cam = bindPanZoom(viewport, world, coreBox);
    const nodeById = {};
    model.nodes.forEach(function (n) {
      nodeById[n.pin.anchorId] = n;
    });

    function maybeFitPin(pin) {
      const node = pin && nodeById[pin.anchorId];
      if (!node) return;
      if (pinInFrame(viewport, cam.getView(), node)) return;
      cam.fitBox(boxAroundNode(node, model.box));
      camMode = "focus";
      if (statusEl) statusEl.textContent = statusText();
    }

    function selectPin(pin, doFit) {
      show(pin);
      if (doFit) maybeFitPin(pin);
      if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 800px)").matches && panel) {
        panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }

    el.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const act = btn.getAttribute("data-act");
        if (act === "in") cam.zoomIn();
        else if (act === "out") cam.zoomOut();
        else if (act === "fit-core") {
          cam.fitBox(coreBox);
          camMode = "core";
          if (statusEl) statusEl.textContent = statusText();
        } else {
          cam.fitBox(model.box);
          camMode = "all";
          if (statusEl) statusEl.textContent = statusText();
        }
      });
    });

    el.querySelectorAll(".map-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-chip");
        const pin = pins.filter(function (p) {
          return p.anchorId === id;
        })[0];
        const node = nodeById[id];
        show(pin);
        if (node) {
          cam.fitBox(boxAroundNode(node, model.box));
          camMode = "focus";
          if (statusEl) statusEl.textContent = statusText();
        }
      });
    });

    el.querySelectorAll(".map-pin").forEach(function (g) {
      g.addEventListener("click", function () {
        if (cam.didMove()) return;
        const id = g.getAttribute("data-anchor");
        const pin = pins.filter(function (p) {
          return p.anchorId === id;
        })[0];
        selectPin(pin, true);
      });
    });

    el.querySelectorAll(".map-pin-list__item").forEach(function (row) {
      row.addEventListener("click", function () {
        const id = row.getAttribute("data-list-anchor");
        const pin = pins.filter(function (p) {
          return p.anchorId === id;
        })[0];
        selectPin(pin, true);
      });
    });

    const arcsOn = el.querySelector("#map-arcs-on");
    const arcsLayer = el.querySelector(".map-arcs");
    const arcsLegendEl = el.querySelector(".map-arcs-legend");
    if (arcsOn && arcsLayer) {
      arcsOn.addEventListener("change", function () {
        const on = !!arcsOn.checked;
        arcsLayer.style.display = on ? "" : "none";
        if (arcsLegendEl) arcsLegendEl.hidden = !on;
      });
    }

    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("print");
      const onPrint = function (mql) {
        if (mql.matches) cam.fitBox(model.box);
      };
      if (mq.addEventListener) mq.addEventListener("change", onPrint);
      else if (mq.addListener) mq.addListener(onPrint);
    }
  }

  global.BookMapViz = { render: render, splitCore: splitCore };
})(typeof window !== "undefined" ? window : this);
