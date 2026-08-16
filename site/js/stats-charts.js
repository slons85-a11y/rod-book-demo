/* SVG charts for #/stats/:topic. file://, no npm. */
(function (global) {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shortLabel(s, n) {
    s = String(s == null ? "" : s);
    n = n || 22;
    if (s.length <= n) return s;
    return s.slice(0, n - 1) + "…";
  }

  function hbars(items, opts) {
    opts = opts || {};
    items = items || [];
    if (!items.length) return "";
    const width = opts.width || 640;
    const rowH = 28;
    const labelW = opts.labelW || 170;
    const right = 48;
    const max = Math.max.apply(
      null,
      items.map(function (it) {
        return Number(it.value) || 0;
      }).concat([1])
    );
    const barMax = Math.max(48, width - labelW - right);
    const h = items.length * rowH + 6;
    const bars = items
      .map(function (it, i) {
        const val = Number(it.value) || 0;
        const y = i * rowH;
        const w = val > 0 ? Math.max(3, (val / max) * barMax) : 0;
        return (
          "<g>" +
          '<text class="stats-chart-label" x="0" y="' +
          (y + 18) +
          '">' +
          esc(shortLabel(it.label, opts.truncate || 24)) +
          "</text>" +
          '<rect class="stats-chart-bar" x="' +
          labelW +
          '" y="' +
          (y + 6) +
          '" width="' +
          w +
          '" height="16" rx="3"/>' +
          '<text class="stats-chart-n" x="' +
          (labelW + w + 6) +
          '" y="' +
          (y + 18) +
          '">' +
          esc(String(it.value)) +
          "</text>" +
          "</g>"
        );
      })
      .join("");
    return (
      '<svg class="stats-chart-svg" viewBox="0 0 ' +
      width +
      " " +
      h +
      '" role="img" aria-label="' +
      esc(opts.aria || "") +
      '">' +
      bars +
      "</svg>"
    );
  }

  function vbars(items, opts) {
    opts = opts || {};
    items = items || [];
    if (!items.length) return "";
    const width = opts.width || 640;
    const chartH = 180;
    const padL = 12;
    const padR = 12;
    const padT = 18;
    const padB = 40;
    const n = items.length;
    const max = Math.max.apply(
      null,
      items.map(function (it) {
        return Number(it.value) || 0;
      }).concat([1])
    );
    const gap = n > 8 ? 6 : 10;
    const innerW = width - padL - padR;
    const barW = Math.max(10, (innerW - gap * (n - 1)) / n);
    const h = padT + chartH + padB;
    const bars = items
      .map(function (it, i) {
        const val = Number(it.value) || 0;
        const bh = val > 0 ? Math.max(2, (val / max) * chartH) : 0;
        const x = padL + i * (barW + gap);
        const y = padT + chartH - bh;
        const lx = x + barW / 2;
        return (
          "<g>" +
          '<rect class="stats-chart-bar" x="' +
          x +
          '" y="' +
          y +
          '" width="' +
          barW +
          '" height="' +
          bh +
          '" rx="3"/>' +
          '<text class="stats-chart-n" text-anchor="middle" x="' +
          lx +
          '" y="' +
          (y - 4) +
          '">' +
          (val ? esc(String(val)) : "") +
          "</text>" +
          '<text class="stats-chart-label" text-anchor="middle" x="' +
          lx +
          '" y="' +
          (padT + chartH + 16) +
          '">' +
          esc(it.label) +
          "</text>" +
          "</g>"
        );
      })
      .join("");
    return (
      '<svg class="stats-chart-svg" viewBox="0 0 ' +
      width +
      " " +
      h +
      '" role="img" aria-label="' +
      esc(opts.aria || "") +
      '">' +
      bars +
      "</svg>"
    );
  }

  function groupedVbars(items, opts) {
    opts = opts || {};
    items = items || [];
    if (!items.length) return "";
    const width = opts.width || 640;
    const chartH = 180;
    const padL = 12;
    const padR = 12;
    const padT = 18;
    const padB = 52;
    const n = items.length;
    const max = Math.max.apply(
      null,
      items
        .map(function (it) {
          return Math.max(Number(it.a) || 0, Number(it.b) || 0);
        })
        .concat([1])
    );
    const gap = 12;
    const innerW = width - padL - padR;
    const groupW = Math.max(16, (innerW - gap * (n - 1)) / n);
    const barW = Math.max(6, (groupW - 4) / 2);
    const h = padT + chartH + padB;
    const bars = items
      .map(function (it, i) {
        const a = Number(it.a) || 0;
        const b = Number(it.b) || 0;
        const x0 = padL + i * (groupW + gap);
        function col(val, x, cls) {
          const bh = val > 0 ? Math.max(2, (val / max) * chartH) : 0;
          const y = padT + chartH - bh;
          return (
            '<rect class="' +
            cls +
            '" x="' +
            x +
            '" y="' +
            y +
            '" width="' +
            barW +
            '" height="' +
            bh +
            '" rx="2"/>'
          );
        }
        return (
          "<g>" +
          col(a, x0, "stats-chart-bar") +
          col(b, x0 + barW + 3, "stats-chart-bar stats-chart-bar--b") +
          '<text class="stats-chart-label" text-anchor="middle" x="' +
          (x0 + groupW / 2) +
          '" y="' +
          (padT + chartH + 16) +
          '">' +
          esc(it.label) +
          "</text>" +
          "</g>"
        );
      })
      .join("");
    const legend =
      '<g class="stats-chart-legend">' +
      '<rect class="stats-chart-bar" x="' +
      padL +
      '" y="' +
      (h - 22) +
      '" width="10" height="10" rx="2"/>' +
      '<text class="stats-chart-label" x="' +
      (padL + 16) +
      '" y="' +
      (h - 13) +
      '">' +
      esc(opts.aLabel || "A") +
      "</text>" +
      '<rect class="stats-chart-bar stats-chart-bar--b" x="' +
      (padL + 110) +
      '" y="' +
      (h - 22) +
      '" width="10" height="10" rx="2"/>' +
      '<text class="stats-chart-label" x="' +
      (padL + 126) +
      '" y="' +
      (h - 13) +
      '">' +
      esc(opts.bLabel || "B") +
      "</text>" +
      "</g>";
    return (
      '<svg class="stats-chart-svg" viewBox="0 0 ' +
      width +
      " " +
      h +
      '" role="img" aria-label="' +
      esc(opts.aria || "") +
      '">' +
      bars +
      legend +
      "</svg>"
    );
  }

  function tracks(items, opts) {
    opts = opts || {};
    items = items || [];
    if (!items.length) return "";
    const width = opts.width || 640;
    const rowH = 36;
    const labelW = opts.labelW || 190;
    const right = 72;
    const trackW = Math.max(80, width - labelW - right);
    const h = items.length * rowH + 4;
    const rows = items
      .map(function (it, i) {
        const n = Number(it.n) || 0;
        const of = Number(it.of) || 0;
        const pct = of ? Math.round((n * 100) / of) : 0;
        const y = i * rowH;
        const w = of ? Math.max(n ? 3 : 0, (n / of) * trackW) : 0;
        return (
          "<g>" +
          '<text class="stats-chart-label" x="0" y="' +
          (y + 20) +
          '">' +
          esc(it.label) +
          "</text>" +
          '<rect class="stats-chart-track" x="' +
          labelW +
          '" y="' +
          (y + 8) +
          '" width="' +
          trackW +
          '" height="16" rx="3"/>' +
          '<rect class="stats-chart-bar" x="' +
          labelW +
          '" y="' +
          (y + 8) +
          '" width="' +
          w +
          '" height="16" rx="3"/>' +
          '<text class="stats-chart-n" x="' +
          (labelW + trackW + 8) +
          '" y="' +
          (y + 20) +
          '">' +
          n +
          " / " +
          of +
          "</text>" +
          "</g>"
        );
      })
      .join("");
    return (
      '<svg class="stats-chart-svg" viewBox="0 0 ' +
      width +
      " " +
      h +
      '" role="img" aria-label="' +
      esc(opts.aria || "") +
      '">' +
      rows +
      "</svg>"
    );
  }

  global.BookStatsCharts = {
    hbars: hbars,
    vbars: vbars,
    groupedVbars: groupedVbars,
    tracks: tracks,
  };
})(typeof window !== "undefined" ? window : this);
