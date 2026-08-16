/* Layouts for #/tree: hourglass + relatives. No npm. Data from CORE_DATA. */
(function (global) {
  const CARD_W = 190;
  const CARD_H = 76;
  const GAP_X = 28;
  const GAP_Y = 96;
  const SPOUSE_GAP = 14;
  const SLOT = CARD_W + GAP_X;
  const ROW = CARD_H + GAP_Y;

  const METRICS = { CARD_W, CARD_H, GAP_X, GAP_Y, SPOUSE_GAP, SLOT, ROW };

  function personOf(core, id) {
    return (core && core.people && core.people[id]) || null;
  }

  function parentIds(core, id) {
    const out = [];
    const seen = {};
    const p = personOf(core, id);
    if (!p) return out;
    (p.famc || []).forEach(function (fid) {
      const fam = core.families && core.families[fid];
      if (!fam) return;
      ["husb", "wife"].forEach(function (role) {
        const pid = fam[role];
        if (pid && personOf(core, pid) && !seen[pid]) {
          seen[pid] = true;
          out.push(pid);
        }
      });
    });
    return out;
  }

  function spouseIds(core, id) {
    const out = [];
    const seen = {};
    const p = personOf(core, id);
    if (!p) return out;
    (p.fams || []).forEach(function (fid) {
      const fam = core.families && core.families[fid];
      if (!fam) return;
      const other = fam.husb === id ? fam.wife : fam.wife === id ? fam.husb : fam.husb || fam.wife;
      if (other && other !== id && personOf(core, other) && !seen[other]) {
        seen[other] = true;
        out.push(other);
      }
    });
    return out;
  }

  function childIds(core, id) {
    const out = [];
    const seen = {};
    const p = personOf(core, id);
    if (!p) return out;
    (p.fams || []).forEach(function (fid) {
      const fam = core.families && core.families[fid];
      if (!fam) return;
      (fam.children || []).forEach(function (cid) {
        if (cid && personOf(core, cid) && !seen[cid]) {
          seen[cid] = true;
          out.push(cid);
        }
      });
    });
    return out;
  }

  function familiesAsParent(core, id) {
    const p = personOf(core, id);
    if (!p) return [];
    return (p.fams || [])
      .map(function (fid) {
        return core.families && core.families[fid];
      })
      .filter(Boolean);
  }

  function otherSpouse(fam, id) {
    if (!fam) return null;
    if (fam.husb === id) return fam.wife || null;
    if (fam.wife === id) return fam.husb || null;
    return fam.husb || fam.wife || null;
  }

  function round(n) {
    return Math.round(n * 10) / 10;
  }

  function makeNode(key, id, x, y, gen, extra) {
    const n = { key: key, id: id, x: round(x), y: round(y), gen: gen };
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        n[k] = extra[k];
      });
    }
    return n;
  }

  /* ---------- hourglass ---------- */

  function measureAnc(node) {
    if (!node.parents.length) {
      node.leafs = 1;
      return 1;
    }
    let sum = 0;
    node.parents.forEach(function (p) {
      sum += measureAnc(p);
    });
    node.leafs = Math.max(1, sum);
    return node.leafs;
  }

  function buildAnc(core, pid, gen, depth, maxUp, path) {
    const node = { pid: pid, gen: gen, path: path, parents: [] };
    if (depth < maxUp) {
      node.parents = parentIds(core, pid).map(function (pp, i) {
        return buildAnc(core, pp, gen - 1, depth + 1, maxUp, path + "." + i);
      });
    }
    return node;
  }

  function buildDown(core, pid, gen, depth, maxDown, path) {
    const spouses = spouseIds(core, pid);
    const kids = [];
    if (depth < maxDown) {
      childIds(core, pid).forEach(function (cid) {
        kids.push(buildDown(core, cid, gen + 1, depth + 1, maxDown, path + "/" + cid));
      });
    }
    const coupleW = CARD_W + spouses.length * (CARD_W + SPOUSE_GAP);
    let kidsW = 0;
    kids.forEach(function (k, i) {
      kidsW += k.width;
      if (i) kidsW += GAP_X;
    });
    return {
      pid: pid,
      gen: gen,
      path: path,
      spouses: spouses,
      kids: kids,
      coupleW: coupleW,
      width: Math.max(CARD_W, coupleW, kidsW),
    };
  }

  function placeDown(block, left, out) {
    const y = block.gen * ROW;
    const center = left + block.width / 2;
    const coupleLeft = center - block.coupleW / 2;
    const personKey = "d:" + block.path;
    const personNode = makeNode(personKey, block.pid, coupleLeft, y, block.gen, {
      focus: block.gen === 0,
    });
    out.nodes.push(personNode);
    block.nodeKey = personKey;
    const spouseKeys = {};
    block.spouses.forEach(function (sid, i) {
      const key = personKey + ":s:" + sid;
      const x = coupleLeft + (i + 1) * (CARD_W + SPOUSE_GAP);
      out.nodes.push(makeNode(key, sid, x, y, block.gen, { spouse: true, spouseOf: block.pid }));
      spouseKeys[sid] = key;
      out.links.push({ kind: "spouse", a: personKey, b: key });
    });

    let kidsW = 0;
    block.kids.forEach(function (k, i) {
      kidsW += k.width;
      if (i) kidsW += GAP_X;
    });
    let kleft = center - kidsW / 2;
    const childKeyById = {};
    block.kids.forEach(function (kid) {
      placeDown(kid, kleft, out);
      childKeyById[kid.pid] = kid.nodeKey;
      kleft += kid.width + GAP_X;
    });

    const core = out.core;
    familiesAsParent(core, block.pid).forEach(function (fam) {
      const parents = [personKey];
      const sp = otherSpouse(fam, block.pid);
      if (sp && spouseKeys[sp]) parents.push(spouseKeys[sp]);
      const children = [];
      (fam.children || []).forEach(function (cid) {
        if (childKeyById[cid]) children.push(childKeyById[cid]);
      });
      if (children.length) out.links.push({ kind: "family", parents: parents, children: children });
    });
  }

  function placeAnc(node, left, out, focusKey) {
    const width = node.leafs * SLOT;
    const cx = left + width / 2;
    if (node.gen < 0) {
      const key = "a:" + node.path;
      out.nodes.push(makeNode(key, node.pid, cx - CARD_W / 2, node.gen * ROW, node.gen));
      node.key = key;
    }
    let l = left;
    node.parents.forEach(function (p) {
      placeAnc(p, l, out, focusKey);
      l += p.leafs * SLOT;
    });
    if (node.parents.length) {
      const childKey = node.gen === 0 ? focusKey : node.key;
      const parentKeys = node.parents.map(function (p) {
        return p.key;
      }).filter(Boolean);
      if (childKey && parentKeys.length) {
        out.links.push({ kind: "family", parents: parentKeys, children: [childKey] });
      }
      if (parentKeys.length >= 2) {
        out.links.push({ kind: "spouse", a: parentKeys[0], b: parentKeys[1] });
      }
    }
  }

  function pairKey(a, b) {
    return a < b ? a + "|" + b : b + "|" + a;
  }

  function ensureSpouseLinks(out) {
    const seen = {};
    out.links.forEach(function (link) {
      if (link.kind === "spouse" && link.a && link.b) seen[pairKey(link.a, link.b)] = true;
    });
    out.links.forEach(function (link) {
      if (link.kind !== "family" || !link.parents || link.parents.length < 2) return;
      const parents = link.parents;
      for (let i = 0; i < parents.length; i++) {
        for (let j = i + 1; j < parents.length; j++) {
          const k = pairKey(parents[i], parents[j]);
          if (seen[k]) continue;
          seen[k] = true;
          out.links.push({ kind: "spouse", a: parents[i], b: parents[j] });
        }
      }
    });
  }

  function layoutHourglass(core, rootId, options) {
    options = options || {};
    const maxUp = options.maxUp == null ? 4 : options.maxUp;
    const maxDown = options.maxDown == null ? 3 : options.maxDown;
    const root = personOf(core, rootId);
    if (!root) return { nodes: [], links: [], mode: "hourglass", rootId: rootId };

    const down = buildDown(core, rootId, 0, 0, maxDown, rootId);
    const out = { nodes: [], links: [], core: core };
    placeDown(down, 0, out);
    const focusNode = out.nodes.filter(function (n) {
      return n.key === "d:" + rootId;
    })[0];
    const focusCenter = focusNode.x + CARD_W / 2;

    const anc = buildAnc(core, rootId, 0, 0, maxUp, "r");
    measureAnc(anc);
    const coupleSlots = Math.max(1, Math.ceil(down.coupleW / SLOT));
    anc.leafs = Math.max(anc.leafs, coupleSlots);
    const ancWidth = anc.leafs * SLOT;
    placeAnc(anc, focusCenter - ancWidth / 2, out, focusNode.key);
    ensureSpouseLinks(out);

    return {
      nodes: out.nodes,
      links: out.links,
      mode: "hourglass",
      rootId: rootId,
      metrics: METRICS,
    };
  }

  /* ---------- relatives ---------- */

  function collectRelatives(core, rootId, options) {
    const maxUp = options.maxUp == null ? 4 : options.maxUp;
    const maxDown = options.maxDown == null ? 3 : options.maxDown;
    const maxCousinGen = options.maxCousinGen == null ? 1 : options.maxCousinGen;
    const genOf = {};
    const line = {};
    const ancSlot = {};

    function add(id, g) {
      if (!id || !personOf(core, id)) return;
      if (genOf[id] == null) genOf[id] = g;
    }

    function walkAnc(id, g, depth, slot, span) {
      if (!id || !personOf(core, id) || depth > maxUp) return;
      add(id, g);
      line[id] = true;
      if (ancSlot[id] == null) ancSlot[id] = slot + span / 2;
      const pars = parentIds(core, id);
      if (!pars.length || depth >= maxUp) return;
      const part = span / pars.length;
      pars.forEach(function (pid, i) {
        walkAnc(pid, g - 1, depth + 1, slot + i * part, part);
      });
    }
    walkAnc(rootId, 0, 0, 0, 1);

    function walkDesc(id, g, depth) {
      if (!id || !personOf(core, id) || depth > maxDown) return;
      add(id, g);
      childIds(core, id).forEach(function (cid) {
        walkDesc(cid, g + 1, depth + 1);
      });
    }
    walkDesc(rootId, 0, 0);

    function walkSide(id, g) {
      if (!id || !personOf(core, id) || g > maxCousinGen) return;
      add(id, g);
      childIds(core, id).forEach(function (cid) {
        walkSide(cid, g + 1);
      });
    }

    Object.keys(line).forEach(function (id) {
      if (id === rootId) return;
      const g = genOf[id];
      childIds(core, id).forEach(function (cid) {
        if (line[cid]) return;
        walkSide(cid, g + 1);
      });
    });

    Object.keys(genOf).forEach(function (id) {
      const g = genOf[id];
      spouseIds(core, id).forEach(function (sid) {
        add(sid, g);
      });
    });

    return { genOf: genOf, ancSlot: ancSlot };
  }

  function clusterSpouses(row, core) {
    const byId = {};
    row.forEach(function (n) {
      byId[n.id] = n;
    });
    const used = {};
    const out = [];
    row.forEach(function (n) {
      if (used[n.id]) return;
      out.push(n);
      used[n.id] = true;
      spouseIds(core, n.id).forEach(function (sid) {
        if (byId[sid] && !used[sid]) {
          out.push(byId[sid]);
          used[sid] = true;
        }
      });
    });
    return out;
  }

  function layoutRelatives(core, rootId, options) {
    options = options || {};
    const root = personOf(core, rootId);
    if (!root) return { nodes: [], links: [], mode: "relatives", rootId: rootId };

    const collected = collectRelatives(core, rootId, options);
    const genOf = collected.genOf;
    const ids = Object.keys(genOf);
    if (!ids.length) return { nodes: [], links: [], mode: "relatives", rootId: rootId };

    const byGen = {};
    ids.forEach(function (id) {
      const g = genOf[id];
      if (!byGen[g]) byGen[g] = [];
      byGen[g].push(id);
    });
    const gens = Object.keys(byGen)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });

    const order = {};
    gens.forEach(function (g) {
      const rowIds = byGen[g].slice();
      rowIds.sort(function (a, b) {
        const pa = parentIds(core, a).filter(function (p) {
          return genOf[p] != null;
        });
        const pb = parentIds(core, b).filter(function (p) {
          return genOf[p] != null;
        });
        function avg(id, ps) {
          if (!ps.length) return collected.ancSlot[id] != null ? collected.ancSlot[id] * 100 : 0;
          let s = 0;
          let n = 0;
          ps.forEach(function (p) {
            if (order[p] != null) {
              s += order[p];
              n += 1;
            } else if (collected.ancSlot[p] != null) {
              s += collected.ancSlot[p] * 100;
              n += 1;
            }
          });
          return n ? s / n : collected.ancSlot[id] != null ? collected.ancSlot[id] * 100 : 0;
        }
        const da = avg(a, pa);
        const db = avg(b, pb);
        if (da !== db) return da - db;
        const sa = collected.ancSlot[a];
        const sb = collected.ancSlot[b];
        if (sa != null && sb != null && sa !== sb) return sa - sb;
        return String(a).localeCompare(String(b), "ru");
      });
      const clustered = clusterSpouses(
        rowIds.map(function (id) {
          return { id: id };
        }),
        core
      );
      byGen[g] = clustered.map(function (n) {
        return n.id;
      });
      byGen[g].forEach(function (id, i) {
        order[id] = i;
      });
    });

    const nodeById = {};
    const nodes = [];
    gens.forEach(function (g) {
      byGen[g].forEach(function (id, i) {
        const n = makeNode("r:" + id, id, i * SLOT, g * ROW, g, { focus: id === rootId });
        nodes.push(n);
        nodeById[id] = n;
      });
    });

    function barycenterPass(direction) {
      const seq = direction > 0 ? gens : gens.slice().reverse();
      seq.forEach(function (g) {
        const row = byGen[g].map(function (id) {
          return nodeById[id];
        });
        row.forEach(function (n) {
          const refs =
            direction > 0
              ? parentIds(core, n.id)
                  .map(function (id) {
                    return nodeById[id];
                  })
                  .filter(Boolean)
              : childIds(core, n.id)
                  .map(function (id) {
                    return nodeById[id];
                  })
                  .filter(Boolean);
          if (refs.length) {
            n._des =
              refs.reduce(function (s, r) {
                return s + r.x;
              }, 0) / refs.length;
          } else {
            n._des = n.x;
          }
        });
        row.sort(function (a, b) {
          return a._des - b._des || String(a.id).localeCompare(String(b.id), "ru");
        });
        const clustered = clusterSpouses(row, core);
        clustered.forEach(function (n, i) {
          n.x = round(i * SLOT);
          order[n.id] = i;
        });
        byGen[g] = clustered.map(function (n) {
          return n.id;
        });
      });
    }
    barycenterPass(1);
    barycenterPass(-1);
    barycenterPass(1);

    const links = [];
    const spouseSeen = {};
    nodes.forEach(function (n) {
      spouseIds(core, n.id).forEach(function (sid) {
        const other = nodeById[sid];
        if (!other) return;
        const a = n.id < sid ? n.id : sid;
        const b = n.id < sid ? sid : n.id;
        const k = a + "|" + b;
        if (spouseSeen[k]) return;
        spouseSeen[k] = true;
        links.push({ kind: "spouse", a: n.key, b: other.key });
      });
    });

    const famSeen = {};
    Object.keys(core.families || {}).forEach(function (fid) {
      const fam = core.families[fid];
      if (!fam) return;
      const parents = [];
      if (fam.husb && nodeById[fam.husb]) parents.push(nodeById[fam.husb].key);
      if (fam.wife && nodeById[fam.wife]) parents.push(nodeById[fam.wife].key);
      const children = [];
      (fam.children || []).forEach(function (cid) {
        if (nodeById[cid]) children.push(nodeById[cid].key);
      });
      if (!parents.length || !children.length) return;
      const key = parents.slice().sort().join(",") + ">" + children.slice().sort().join(",");
      if (famSeen[key]) return;
      famSeen[key] = true;
      links.push({ kind: "family", parents: parents, children: children });
    });

    return { nodes: nodes, links: links, mode: "relatives", rootId: rootId, metrics: METRICS };
  }

  function layout(core, rootId, mode, options) {
    if (mode === "relatives") return layoutRelatives(core, rootId, options);
    return layoutHourglass(core, rootId, options);
  }

  global.BookTreeLayout = {
    METRICS: METRICS,
    layout: layout,
    hourglass: layoutHourglass,
    relatives: layoutRelatives,
    parentIds: parentIds,
    spouseIds: spouseIds,
    childIds: childIds,
  };
})(typeof window !== "undefined" ? window : this);
