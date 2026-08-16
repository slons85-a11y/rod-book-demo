(function () {
  var C = window.DESIGN_CATALOG;
  if (!C) {
    document.body.innerHTML = "<p>Не открылась страница выбора. Откройте файл index.html из той же папки.</p>";
    return;
  }

  var state = {
    direction_id: "dir-usadba",
    mood_id: "usadba",
    palette_id: "manor-ink",
    typeface_id: "para-usadba",
    density_id: "kniga",
    notes: ""
  };

  var SWATCH_KEYS = ["--bg", "--ink", "--accent", "--accent2", "--line", "--card"];

  function byId(id) {
    return document.getElementById(id);
  }

  function find(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function matchingDirection() {
    for (var i = 0; i < C.directions.length; i++) {
      var d = C.directions[i];
      if (
        d.mood_id === state.mood_id &&
        d.palette_id === state.palette_id &&
        d.typeface_id === state.typeface_id &&
        d.density_id === state.density_id
      ) {
        return d.id;
      }
    }
    return "";
  }

  function applyCss(el, css) {
    if (!css) return;
    Object.keys(css).forEach(function (key) {
      el.style.setProperty(key, css[key]);
    });
  }

  function titles() {
    return {
      mood: find(C.moods, state.mood_id),
      palette: find(C.palettes, state.palette_id),
      typeface: find(C.typefaces, state.typeface_id),
      density: find(C.densities, state.density_id),
      direction: find(C.directions, state.direction_id)
    };
  }

  function letterText() {
    var t = titles();
    var lines = ["Выбор оформления книги рода", ""];
    if (t.direction) {
      lines.push("Направление: " + t.direction.title_ru + ".");
    } else {
      lines.push("Свой набор, не из готовых направлений.");
    }
    lines.push("Настроение: " + t.mood.title_ru + ".");
    lines.push("Цвета: " + t.palette.title_ru + ".");
    lines.push("Шрифты: " + t.typeface.title_ru + ".");
    lines.push("Плотность страниц: " + t.density.title_ru + ".");
    if (state.notes) {
      lines.push("");
      lines.push("Пожелания:");
      lines.push(state.notes);
    }
    return lines.join("\n");
  }

  function setStatus(msg) {
    byId("status").textContent = msg || "";
  }

  function copyText(text, okMsg) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(area);
      return ok;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          setStatus(okMsg);
        },
        function () {
          setStatus(fallback() ? okMsg : "Скопируйте текст из поля вручную.");
        }
      );
      return;
    }
    setStatus(fallback() ? okMsg : "Скопируйте текст из поля вручную.");
  }

  function renderDirections() {
    var host = byId("directions");
    host.innerHTML = "";
    C.directions.forEach(function (dir) {
      var pal = find(C.palettes, dir.palette_id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card" + (state.direction_id === dir.id ? " is-on" : "");
      btn.setAttribute("aria-pressed", state.direction_id === dir.id ? "true" : "false");
      var strip = document.createElement("div");
      strip.className = "strip";
      ["--bg", "--accent", "--accent2", "--ink"].forEach(function (k) {
        var i = document.createElement("i");
        i.style.background = pal.css[k];
        strip.appendChild(i);
      });
      btn.appendChild(strip);
      var h = document.createElement("h3");
      h.textContent = dir.title_ru;
      btn.appendChild(h);
      var p = document.createElement("p");
      p.className = "hint";
      p.textContent = dir.when_to_choose;
      btn.appendChild(p);
      btn.addEventListener("click", function () {
        state.direction_id = dir.id;
        state.mood_id = dir.mood_id;
        state.palette_id = dir.palette_id;
        state.typeface_id = dir.typeface_id;
        state.density_id = dir.density_id;
        renderAll();
      });
      host.appendChild(btn);
    });
  }

  function makeCard(opts) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card" + (opts.on ? " is-on" : "");
    btn.setAttribute("aria-pressed", opts.on ? "true" : "false");
    if (opts.lead) btn.appendChild(opts.lead);
    var h = document.createElement("h3");
    h.textContent = opts.title;
    btn.appendChild(h);
    var p = document.createElement("p");
    p.className = "hint";
    p.textContent = opts.hint;
    btn.appendChild(p);
    btn.addEventListener("click", opts.onClick);
    return btn;
  }

  function renderMoods() {
    var host = byId("moods");
    host.innerHTML = "";
    C.moods.forEach(function (m) {
      host.appendChild(
        makeCard({
          on: state.mood_id === m.id,
          title: m.title_ru,
          hint: m.when_to_choose,
          onClick: function () {
            state.mood_id = m.id;
            state.direction_id = matchingDirection();
            renderAll();
          }
        })
      );
    });
  }

  function renderPalettes() {
    var host = byId("palettes");
    host.innerHTML = "";
    C.palettes.forEach(function (pal) {
      var lead = document.createElement("div");
      lead.className = "swatches";
      SWATCH_KEYS.forEach(function (k) {
        var b = document.createElement("b");
        b.style.background = pal.css[k];
        lead.appendChild(b);
      });
      host.appendChild(
        makeCard({
          on: state.palette_id === pal.id,
          title: pal.title_ru,
          hint: pal.when_to_choose,
          lead: lead,
          onClick: function () {
            state.palette_id = pal.id;
            state.direction_id = matchingDirection();
            renderAll();
          }
        })
      );
    });
  }

  function renderTypefaces() {
    var host = byId("typefaces");
    host.innerHTML = "";
    C.typefaces.forEach(function (tf) {
      var lead = document.createElement("div");
      lead.className = "type-sample";
      lead.style.fontFamily = tf.css["--font-display"];
      lead.textContent = "Аа — книга рода";
      host.appendChild(
        makeCard({
          on: state.typeface_id === tf.id,
          title: tf.title_ru,
          hint: tf.when_to_choose,
          lead: lead,
          onClick: function () {
            state.typeface_id = tf.id;
            state.direction_id = matchingDirection();
            renderAll();
          }
        })
      );
    });
  }

  function renderDensities() {
    var host = byId("densities");
    host.innerHTML = "";
    var gaps = { vozduh: 10, kniga: 6, spravochnik: 3 };
    C.densities.forEach(function (dn) {
      var lead = document.createElement("div");
      lead.className = "dens-bars";
      lead.style.gap = (gaps[dn.id] || 6) + "px";
      for (var i = 0; i < 3; i++) {
        var s = document.createElement("span");
        s.style.width = 70 + i * 10 + "%";
        lead.appendChild(s);
      }
      host.appendChild(
        makeCard({
          on: state.density_id === dn.id,
          title: dn.title_ru,
          hint: dn.when_to_choose,
          lead: lead,
          onClick: function () {
            state.density_id = dn.id;
            state.direction_id = matchingDirection();
            renderAll();
          }
        })
      );
    });
  }

  function renderPreview() {
    var el = byId("preview");
    var pal = find(C.palettes, state.palette_id);
    var tf = find(C.typefaces, state.typeface_id);
    var dn = find(C.densities, state.density_id);
    el.style.cssText = "";
    applyCss(el, pal.css);
    applyCss(el, tf.css);
    applyCss(el, dn.css);
    if (!tf.css["--font-meta"]) {
      el.style.setProperty("--font-meta", tf.css["--font-body"]);
    }
  }

  function renderOutput() {
    byId("out-letter").value = letterText();
  }

  function renderAll() {
    renderDirections();
    renderMoods();
    renderPalettes();
    renderTypefaces();
    renderDensities();
    renderPreview();
    renderOutput();
  }

  byId("notes").addEventListener("input", function (e) {
    state.notes = e.target.value;
    renderOutput();
  });

  byId("btn-copy").addEventListener("click", function () {
    var area = byId("out-letter");
    renderOutput();
    copyText(area.value, "Текст скопирован — вставьте его в письмо.");
    area.focus();
    area.select();
  });

  renderAll();
})();
