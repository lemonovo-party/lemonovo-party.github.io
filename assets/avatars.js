/* Avatars du Hall of fame : neuf citrons en pixel art, dessinés en SVG.
   Partagé par le site invités et l’espace pro.  LemonAvatars.svg("vert") → "<svg …>" */
(() => {
  "use strict";
  const N = 16;
  const PAL = {
    k: "#1f1f1c", w: "#ffffff",
    y: "#f1e11d", h: "#fff7a8", o: "#c4ad0b",            // jaune
    g: "#8fc83f", L: "#cdee8f", G: "#4c861d",            // vert
    r: "#f9b233", R: "#d9781a", q: "#ffd98a",            // orangé (Meyer, yuzu)
    p: "#f59bb8", P: "#d9467a", n: "#ffd3e0",            // rose
    s: "#dfe3e6", S: "#8c949a", c: "#f6f1c8",            // disco, pulpe
    m: "#ef7f9c"                                          // joues
  };

  const blank = () => Array.from({ length: N }, () => Array(N).fill(""));
  const inEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

  // remplit une forme, puis ombre en bas à droite, reflet en haut à gauche, contour noir
  function body(grid, inside, { base, hi, lo, cx = 7.5, cy = 7.5 }) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!inside(x, y)) continue;
      const edgeDR = !inside(x + 1, y) || !inside(x, y + 1) || !inside(x + 1, y + 1);
      const nearUL = !inside(x - 1, y - 1) || !inside(x - 2, y - 1) || !inside(x - 1, y - 2);
      grid[y][x] = edgeDR ? lo : (nearUL && x < cx && y < cy ? hi : base);
    }
    outline(grid);
  }
  function outline(grid) {
    const filled = (x, y) => x >= 0 && y >= 0 && x < N && y < N && grid[y][x] && grid[y][x] !== "k";
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (grid[y][x]) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) grid[y][x] = "k";
    }
  }
  const put = (grid, pts, c) => pts.forEach(([x, y]) => { if (y >= 0 && y < N && x >= 0 && x < N) grid[y][x] = c; });
  function face(grid, { y = 7, x1 = 5, x2 = 10, cheeks = "m", wink = false } = {}) {
    put(grid, [[x1, y], [x1, y + 1]], "k");
    put(grid, wink ? [[x2 - 1, y + 1], [x2, y + 1], [x2 + 1, y + 1]] : [[x2, y], [x2, y + 1]], "k");
    put(grid, [[x1 + 1, y + 3], [x2 - 1, y + 3]], "k");
    put(grid, [[x1 + 2, y + 4], [x2 - 2, y + 4]], "k");
    if (cheeks) put(grid, [[x1 - 1, y + 3], [x2 + 1, y + 3]], cheeks);
  }
  function leaf(grid, x, y, flip = false) {
    const d = flip ? -1 : 1;
    put(grid, [[x, y], [x + d, y], [x + d, y - 1], [x + 2 * d, y - 1]], "g");
    put(grid, [[x + 2 * d, y - 2], [x + 3 * d, y - 2], [x + 3 * d, y - 1]], "G");
    put(grid, [[x - d, y + 1]], "G");
  }
  // un citron classique : ellipse et deux petits bouts pointus
  const lemonShape = (rx = 6.4, ry = 5.2, cy = 8) => (x, y) =>
    inEllipse(x, y, 7.5, cy, rx, ry) || ((y === Math.floor(cy) || y === Math.ceil(cy)) && (x === 1 || x === 14) && rx > 6);

  const DRAW = {
    classique(g) {
      body(g, lemonShape(), { base: "y", hi: "h", lo: "o" });
      face(g, { y: 7 });
      leaf(g, 9, 2);
    },
    vert(g) {
      body(g, (x, y) => inEllipse(x, y, 7.5, 8.5, 6, 5.6), { base: "g", hi: "L", lo: "G" });
      face(g, { y: 7, wink: true, cheeks: "m" });
      put(g, [[7, 2], [8, 2]], "G"); leaf(g, 9, 2);
    },
    meyer(g) {
      body(g, (x, y) => inEllipse(x, y, 7.5, 8.5, 6.3, 5.5) || (y === 8 || y === 9) && (x === 1 || x === 14), { base: "r", hi: "q", lo: "R" });
      face(g, { y: 7 });
      leaf(g, 6, 2, true);
    },
    rose(g) {
      body(g, lemonShape(), { base: "p", hi: "n", lo: "P" });
      // les rayures du citron rose
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === "p" && (x === 3 || x === 7 || x === 12) && y % 3 !== 0) g[y][x] = "n";
      face(g, { y: 7, cheeks: "P" });
      leaf(g, 9, 2);
    },
    yuzu(g) {
      // rond et bosselé
      const bumps = [[3, 4], [12, 4], [2, 11], [13, 11], [7, 14], [8, 3]];
      body(g, (x, y) => inEllipse(x, y, 7.5, 8.8, 5.8, 5.4) || bumps.some(([bx, by]) => bx === x && by === y), { base: "y", hi: "h", lo: "r" });
      put(g, [[7, 2], [8, 2]], "G"); put(g, [[7, 1]], "k");
      face(g, { y: 8, cheeks: "m" });
    },
    caviar(g) {
      // citron caviar : long, fin, vert foncé, avec ses perles
      body(g, (x, y) => inEllipse(x, y, 7.5, 8, 7.6, 3.2), { base: "G", hi: "g", lo: "k" });
      put(g, [[5, 7], [10, 7]], "w"); put(g, [[5, 8], [10, 8]], "k");
      put(g, [[7, 10], [8, 10]], "L");
      put(g, [[3, 13], [6, 14], [9, 13], [12, 14]], "L"); put(g, [[4, 14], [11, 13]], "g");
    },
    bouddha(g) {
      // main de Bouddha : une tête ronde et des doigts
      const fingers = [2, 4, 6, 9, 11, 13];
      body(g, (x, y) => inEllipse(x, y, 7.5, 5.5, 6.2, 4.2) || (y >= 8 && y <= 13 && fingers.includes(x) && y <= 12 + (x % 3 === 0 ? 1 : 0)) || (y >= 8 && y <= 9 && x > 1 && x < 14),
        { base: "y", hi: "h", lo: "o", cy: 5.5 });
      put(g, [[7, 0], [8, 0]], "G");
      face(g, { y: 4, cheeks: "m" });
    },
    rondelle(g) {
      // une rondelle : zeste, peau blanche, quartiers
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d > 7.2) continue;
        if (d > 6.2) g[y][x] = "y";
        else if (d > 5.3) g[y][x] = "c";
        else {
          const a = Math.atan2(y - 7.5, x - 7.5), seg = ((a + Math.PI) / (Math.PI / 4)) % 1;
          g[y][x] = d < 1.2 ? "c" : (seg < .16 ? "c" : (d < 3.4 ? "h" : "y"));
        }
      }
      outline(g);
      face(g, { y: 6, x1: 5, x2: 10, cheeks: "m" });
    },
    disco(g) {
      // citron boule à facettes, avec ses lunettes de soirée
      body(g, lemonShape(), { base: "s", hi: "w", lo: "S" });
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === "s" && (x + y) % 2 === 0) g[y][x] = "y";
      for (let x = 3; x <= 12; x++) g[7][x] = "k";
      put(g, [[4, 8], [5, 8], [6, 8], [9, 8], [10, 8], [11, 8]], "k");
      put(g, [[4, 7], [9, 7]], "w");
      put(g, [[6, 11], [7, 11], [8, 11], [9, 11]], "k"); put(g, [[7, 12], [8, 12]], "P");
      put(g, [[1, 2], [14, 3], [13, 14]], "h");
    }
  };

  const LIST = [
    { id: "classique", name: "Citron jaune" },
    { id: "vert", name: "Citron vert" },
    { id: "meyer", name: "Citron Meyer" },
    { id: "rose", name: "Citron rose" },
    { id: "yuzu", name: "Yuzu" },
    { id: "caviar", name: "Citron caviar" },
    { id: "bouddha", name: "Main de Bouddha" },
    { id: "rondelle", name: "Rondelle" },
    { id: "disco", name: "Citron disco" }
  ];
  const cache = {};
  function svg(id) {
    if (!DRAW[id]) id = "classique";
    if (cache[id]) return cache[id];
    const g = blank(); DRAW[id](g);
    let rects = "";
    for (let y = 0; y < N; y++) {
      let x = 0;
      while (x < N) {
        const c = g[y][x]; let w = 1;
        while (c && x + w < N && g[y][x + w] === c) w++;
        if (c) rects += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PAL[c]}"/>`;
        x += w;
      }
    }
    return cache[id] = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }
  const valid = id => !!DRAW[id];
  const label = id => (LIST.find(a => a.id === id) || LIST[0]).name;
  window.LemonAvatars = { list: LIST, svg, valid, label };
})();
