/* SVG settlement map + pan-zoom. file://, no tiles. */
(function (global) {
  const R_SETTLE = [8, 11, 14, 18];
  const R_REGION = [6, 8, 11, 14];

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

  function projectPins(pins) {
    if (!pins.length) return { nodes: [], box: { x: 0, y: 0, w: 400, h: 280 } };
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    pins.forEach(function (p) {
      minLon = Math.min(minLon, p.lon);
      maxLon = Math.max(maxLon, p.lon);
      minLat = Math.min(minLat, p.lat);
      maxLat = Math.max(maxLat, p.lat);
    });
    const spanLon = Math.max(0.8, maxLon - minLon);
    const spanLat = Math.max(0.5, maxLat - minLat);
    const pad = 70;
    const W = 920;
    const H = 520;
    const nodes = pins.map(function (p) {
      const x = pad + ((p.lon - minLon) / spanLon) * (W - pad * 2);
      const y = pad + ((maxLat - p.lat) / spanLat) * (H - pad * 2);
      return { pin: p, x: x, y: y, r: radiusOf(p) };
    });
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
    return {
      nodes: nodes,
      box: { x: minX, y: minY, w: Math.max(80, maxX - minX), h: Math.max(80, maxY - minY) },
    };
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

  function bindPanZoom(viewport, world, box) {
    const view = { x: 0, y: 0, k: 1 };
    fitView(view, box, viewport);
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
      fit: function () {
        fitView(view, box, viewport);
        applyView(world, view);
      },
      didMove: function () {
        return moved;
      },
    };
  }

  function renderSvg(model) {
    const nodes = model.nodes.slice().sort(function (a, b) {
      if (a.pin.kind !== b.pin.kind) return a.pin.kind === "region" ? -1 : 1;
      return b.r - a.r;
    });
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
          (n.r + 14) +
          '" text-anchor="middle">' +
          escapeHtml(n.pin.label) +
          "</text>" +
          "</g>"
        );
      })
      .join("");
    return (
      '<svg class="map-viz-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема расселения">' +
      '<rect class="map-viz-ground" x="-2000" y="-2000" width="6000" height="6000"></rect>' +
      '<g class="map-viz-world">' +
      pins +
      "</g></svg>"
    );
  }

  function panelHtml(pin, opts) {
    opts = opts || {};
    if (!pin) {
      return '<p class="muted">Выберите место на схеме.</p>';
    }
    const hasPlaces = !!opts.hasPlaces;
    const utils = global.BookBlockUtils || {};
    const personLink = utils.personLink;
    const places = (pin.placeNames || [])
      .map(function (pl) {
        const label = escapeHtml(pl.name);
        if (hasPlaces && pl.id) {
          return "<li><a href=\"#/place/" + encodeURIComponent(pl.id) + "\">" + label + "</a></li>";
        }
        return "<li>" + label + "</li>";
      })
      .join("");
    const born = (pin.born || [])
      .map(function (p) {
        if (personLink && global.CORE_DATA && global.CORE_DATA.people && global.CORE_DATA.people[p.id]) {
          return "<li>" + personLink(global.CORE_DATA.people[p.id]) + "</li>";
        }
        return "<li><a href=\"#/person/" + encodeURIComponent(p.id) + "\">" + escapeHtml(p.name) + "</a></li>";
      })
      .join("");
    const title = hasPlaces && pin.primaryPlaceId
      ? '<a href="#/place/' + encodeURIComponent(pin.primaryPlaceId) + '">' + escapeHtml(pin.label) + "</a>"
      : escapeHtml(pin.label);
    return (
      "<h3>" +
      title +
      "</h3>" +
      '<p class="muted">' +
      (pin.kind === "region" ? "губерния / уезд" : "населённый пункт") +
      " · вес " +
      pin.weight +
      "</p>" +
      "<h4>Места книги</h4>" +
      '<ul class="list">' +
      (places || '<li class="empty">—</li>') +
      "</ul>" +
      "<h4>Родились здесь</h4>" +
      '<ul class="list">' +
      (born || '<li class="empty">—</li>') +
      "</ul>"
    );
  }

  function render(el, snapshot, opts) {
    opts = opts || {};
    if (!el) return;
    snapshot = snapshot || { pins: [], unmatched: [], stats: {} };
    const pins = snapshot.pins || [];
    const model = projectPins(pins);
    const emptyMsg = pins.length
      ? ""
      : '<p class="empty map-viz-empty">Нет точек в справочнике</p>';

    el.innerHTML =
      '<div class="map-viz">' +
      '<div class="map-viz-toolbar">' +
      '<div class="map-viz-zoom">' +
      '<button type="button" class="tree-viz-btn" data-act="out" title="Мельче">−</button>' +
      '<button type="button" class="tree-viz-btn" data-act="fit" title="Вписать">⊡</button>' +
      '<button type="button" class="tree-viz-btn" data-act="in" title="Крупнее">+</button>' +
      "</div>" +
      '<span class="muted map-viz-hint">Перетаскивание — сдвиг. Масштаб — кнопки − ⊡ + или щипок. Клик по пину — карточка места.</span>' +
      "</div>" +
      '<div class="map-viz-body">' +
      (pins.length
        ? '<div class="map-viz-viewport" tabindex="0">' + renderSvg(model) + "</div>"
        : emptyMsg) +
      '<aside class="map-anchor-panel" id="map-anchor-panel"></aside>' +
      "</div>" +
      "</div>";

    const panel = el.querySelector("#map-anchor-panel");
    let selected = pins[0] || null;
    function show(pin) {
      selected = pin;
      el.querySelectorAll(".map-pin").forEach(function (g) {
        g.classList.toggle("is-selected", pin && g.getAttribute("data-anchor") === pin.anchorId);
      });
      if (panel) panel.innerHTML = panelHtml(pin, opts);
    }
    show(selected);

    if (!pins.length) return;

    const viewport = el.querySelector(".map-viz-viewport");
    const world = el.querySelector(".map-viz-world");
    const cam = bindPanZoom(viewport, world, model.box);
    el.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const act = btn.getAttribute("data-act");
        if (act === "in") cam.zoomIn();
        else if (act === "out") cam.zoomOut();
        else cam.fit();
      });
    });

    el.querySelectorAll(".map-pin").forEach(function (g) {
      g.addEventListener("click", function (e) {
        if (cam.didMove()) return;
        const id = g.getAttribute("data-anchor");
        const pin = pins.filter(function (p) {
          return p.anchorId === id;
        })[0];
        show(pin);
        if (opts.hasPlaces && pin && pin.primaryPlaceId) {
          e.preventDefault();
          location.hash = "#/place/" + encodeURIComponent(pin.primaryPlaceId);
        }
      });
    });

    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("print");
      const onPrint = function (mql) {
        if (mql.matches) cam.fit();
      };
      if (mq.addEventListener) mq.addEventListener("change", onPrint);
      else if (mq.addListener) mq.addListener(onPrint);
    }
  }

  global.BookMapViz = { render: render };
})(typeof window !== "undefined" ? window : this);
