/* Avatars du Hall of fame : des citrons en pixel art, dessinés en SVG.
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
    m: "#ef7f9c",                                         // joues
    i: "#e8fbff", b: "#9fdcf2",                           // givre
    e: "#e0413c", E: "#a52a26",                           // rouge (pirate)
    v: "#3b2d6b", V: "#6a54b8", u: "#241a45",             // cosmique
    Q: "#ffd23a", Z: "#e8930f",                           // or
    z: "#a8c47a", Y: "#5f7a3a", x: "#cfe3a6"              // zombie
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
  function face(grid, { y = 7, x1 = 5, x2 = 10, cheeks = "m", wink = false, ink = "k" } = {}) {
    put(grid, [[x1, y], [x1, y + 1]], ink);
    put(grid, wink ? [[x2 - 1, y + 1], [x2, y + 1], [x2 + 1, y + 1]] : [[x2, y], [x2, y + 1]], ink);
    put(grid, [[x1 + 1, y + 3], [x2 - 1, y + 3]], ink);
    put(grid, [[x1 + 2, y + 4], [x2 - 2, y + 4]], ink);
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
    },
    givre(g) {
      // citron givré : du givre sur le haut et des éclats de glace
      body(g, lemonShape(), { base: "y", hi: "h", lo: "o" });
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] && g[y][x] !== "k" && (y < 6 || (y === 6 && x % 3 !== 0))) g[y][x] = (x + y) % 4 ? "i" : "b";
      face(g, { y: 7, cheeks: "b" });
      put(g, [[2, 1], [13, 2], [14, 12], [1, 13]], "b"); put(g, [[2, 0], [1, 1], [3, 1], [2, 2]], "i");
    },
    pirate(g) {
      body(g, lemonShape(), { base: "y", hi: "h", lo: "o" });
      // bandana rouge à pois et cache-œil
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] && g[y][x] !== "k" && y <= 5) g[y][x] = (x + y) % 5 === 0 ? "w" : "e";
      put(g, [[13, 4], [14, 5], [15, 5], [14, 6]], "e");
      face(g, { y: 7 });
      put(g, [[4, 7], [5, 7], [6, 7], [4, 8], [5, 8], [6, 8]], "k");
      for (let x = 2; x <= 12; x++) if (x < 4 || x > 6) put(g, [[x, 6]], "k");
    },
    sorbet(g) {
      // une coupe de sorbet citron
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (inEllipse(x, y, 7.5, 6, 5.6, 4.6) && y <= 9) g[y][x] = (x < 6 && y < 5) ? "h" : (y > 7 ? "o" : "y");
        if (y >= 10 && y <= 11 && x >= 2 && x <= 13) g[y][x] = y === 10 ? "s" : "S";
        if (y >= 12 && y <= 13 && x >= 7 && x <= 8) g[y][x] = "S";
        if (y === 14 && x >= 4 && x <= 11) g[y][x] = "S";
      }
      outline(g);
      put(g, [[12, 1], [13, 0], [11, 2]], "P");
      face(g, { y: 4, cheeks: "m" });
    },
    casque(g) {
      // citron DJ avec son casque
      body(g, lemonShape(6, 5, 9), { base: "y", hi: "h", lo: "o" });
      for (let x = 3; x <= 12; x++) put(g, [[x, x < 5 || x > 10 ? 3 : 2]], "k");
      put(g, [[2, 4], [13, 4], [2, 5], [13, 5]], "k");
      for (let y = 6; y <= 10; y++) put(g, [[0, y], [1, y], [14, y], [15, y]], y === 6 || y === 10 ? "k" : "P");
      face(g, { y: 8 });
    },
    smoking(g) {
      // sur son 31 : haut-de-forme et nœud papillon
      body(g, lemonShape(6.2, 4.6, 9.5), { base: "y", hi: "h", lo: "o" });
      for (let y = 0; y <= 4; y++) for (let x = 5; x <= 10; x++) g[y][x] = y === 3 ? "P" : "k";
      for (let x = 3; x <= 12; x++) g[5][x] = "k";
      face(g, { y: 8 });
      put(g, [[5, 14], [6, 14], [9, 14], [10, 14], [6, 15], [9, 15]], "P"); put(g, [[7, 14], [8, 14]], "k");
    },
    cosmique(g) {
      // citron de l'espace : violet nuit et étoiles
      body(g, lemonShape(), { base: "v", hi: "V", lo: "u" });
      put(g, [[4, 5], [11, 10], [8, 4], [12, 6]], "w"); put(g, [[3, 10], [9, 12]], "Q");
      face(g, { y: 7, ink: "w", cheeks: "p" });
      put(g, [[0, 1], [15, 2], [14, 14], [1, 14]], "Q");
    },
    or(g) {
      // citron en or massif
      body(g, lemonShape(), { base: "Q", hi: "w", lo: "o" });
      face(g, { y: 7, cheeks: "Z" });
      leaf(g, 9, 2);
      put(g, [[1, 1], [0, 2], [2, 2], [1, 3], [14, 12], [13, 13], [15, 13], [14, 14]], "h");
    },
    licorne(g) {
      // citron licorne : corne dorée et crinière arc-en-ciel
      body(g, lemonShape(6.2, 5, 9), { base: "h", hi: "w", lo: "y" });
      put(g, [[8, 0], [8, 1], [7, 2], [8, 3], [7, 3]], "Q"); put(g, [[7, 1], [8, 2]], "Z");
      const mane = ["p", "P", "y", "g", "b"];
      mane.forEach((c, i) => put(g, [[11 + (i % 2), 4 + i], [12 + (i % 2), 4 + i]], c));
      face(g, { y: 8, cheeks: "p" });
    },
    fete(g) {
      // citron fêtard : chapeau pointu, pompon et confettis
      body(g, lemonShape(6.2, 4.8, 9.6), { base: "y", hi: "h", lo: "o" });
      for (let y = 1; y <= 4; y++) for (let x = 8 - y; x <= 7 + y; x++) if (x >= 0) g[y][x] = (x + y) % 3 === 0 ? "w" : "P";
      put(g, [[7, 0], [8, 0]], "Q");
      face(g, { y: 8 });
      put(g, [[1, 2], [14, 1], [0, 6], [15, 7]], "b"); put(g, [[2, 4], [13, 3]], "g"); put(g, [[14, 15], [1, 15]], "e");
    },
    moustache(g) {
      // citron moustachu, très chic
      body(g, lemonShape(), { base: "y", hi: "h", lo: "o" });
      put(g, [[5, 6], [5, 7], [10, 6], [10, 7]], "k");
      put(g, [[3, 8], [12, 8], [4, 9], [6, 9], [7, 9], [8, 9], [9, 9], [11, 9], [5, 10], [6, 10], [9, 10], [10, 10]], "k");
      put(g, [[7, 12], [8, 12]], "P"); put(g, [[3, 11], [12, 11]], "m");
      leaf(g, 9, 2);
    },
    amour(g) {
      // citron amoureux : yeux en cœur
      body(g, lemonShape(), { base: "y", hi: "h", lo: "o" });
      [5, 10].forEach(ex => put(g, [[ex - 1, 6], [ex + 1, 6], [ex - 1, 7], [ex, 7], [ex + 1, 7], [ex, 8]], "e"));
      put(g, [[6, 10], [9, 10], [7, 11], [8, 11]], "k"); put(g, [[3, 9], [12, 9]], "m");
      put(g, [[12, 0], [14, 0], [12, 1], [13, 1], [14, 1], [13, 2]], "e");
      leaf(g, 6, 2, true);
    },
    ninja(g) {
      // citron ninja : bandeau rouge et cagoule
      body(g, lemonShape(), { base: "y", hi: "h", lo: "o" });
      for (let y = 5; y <= 9; y++) for (let x = 0; x < N; x++) if (g[y][x] && g[y][x] !== "k" && !(y === 7 && x >= 3 && x <= 12)) g[y][x] = y === 5 ? "e" : "k";
      for (let x = 3; x <= 12; x++) put(g, [[x, 7]], "w");
      put(g, [[2, 7], [13, 7]], "k"); put(g, [[6, 7], [9, 7]], "k");
      put(g, [[14, 5], [15, 4], [15, 6]], "e");
    },
    zombie(g) {
      // citron zombie : un œil en croix, la bouche recousue
      body(g, lemonShape(), { base: "z", hi: "x", lo: "Y" });
      put(g, [[4, 6], [6, 6], [5, 7], [4, 8], [6, 8]], "k");
      put(g, [[10, 6], [10, 7], [10, 8], [11, 7]], "k");
      for (let x = 5; x <= 10; x++) put(g, [[x, 11]], "k");
      put(g, [[6, 10], [6, 12], [9, 10], [9, 12]], "k");
      put(g, [[12, 4], [3, 12]], "Y");
      put(g, [[7, 2], [8, 1]], "k");
    },
    bulles(g) {
      // citron pétillant : il sort tout juste du champagne
      body(g, lemonShape(6.2, 5, 9.4), { base: "y", hi: "h", lo: "o" });
      put(g, [[3, 7], [11, 12], [12, 7], [6, 12]], "h");
      face(g, { y: 8, wink: true });
      put(g, [[3, 2], [6, 0], [10, 1], [13, 3], [8, 3]], "i"); put(g, [[2, 1], [11, 0], [14, 2]], "b"); put(g, [[5, 2], [12, 1]], "w");
    },
    fantome(g) {
      // citron fantôme : comme le fantôme du n°1 dans le jeu
      body(g, (x, y) => (inEllipse(x, y, 7.5, 7, 6, 5.6) && y <= 8) || (y >= 8 && y <= 13 && x >= 2 && x <= 13 && !(y === 13 && x % 3 === 1)),
        { base: "w", hi: "w", lo: "s", cy: 7 });
      put(g, [[5, 6], [5, 7], [6, 6], [6, 7], [9, 6], [9, 7], [10, 6], [10, 7]], "k");
      put(g, [[7, 10], [8, 10], [7, 11], [8, 11]], "k"); put(g, [[4, 9], [11, 9]], "m");
      put(g, [[7, 0], [8, 0]], "y");
    },
    couronne(g) {
      // roi du citron : couronne dorée à joyaux
      body(g, lemonShape(6.2, 4.8, 9.6), { base: "y", hi: "h", lo: "o" });
      for (let x = 3; x <= 12; x++) put(g, [[x, 4], [x, 3]], "Q");
      put(g, [[3, 2], [3, 1], [6, 2], [7, 1], [7, 0], [8, 1], [8, 0], [9, 2], [12, 2], [12, 1]], "Q");
      put(g, [[5, 3], [10, 3]], "e"); put(g, [[7, 3], [8, 3]], "b"); put(g, [[3, 4], [12, 4]], "Z");
      face(g, { y: 8 });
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
    { id: "disco", name: "Citron disco" },
    { id: "givre", name: "Citron givré" },
    { id: "pirate", name: "Citron pirate" },
    { id: "sorbet", name: "Sorbet citron" },
    { id: "fete", name: "Citron fêtard" },
    { id: "moustache", name: "Citron moustachu" },
    { id: "amour", name: "Citron amoureux" },
    { id: "ninja", name: "Citron ninja" },
    { id: "zombie", name: "Citron zombie" },
    { id: "bulles", name: "Citron pétillant" },
    // à débloquer avec les points gagnés au total, partie après partie
    { id: "casque", name: "Citron DJ", unlock: 300 },
    { id: "fantome", name: "Citron fantôme", unlock: 600 },
    { id: "smoking", name: "Sur son 31", unlock: 1000 },
    { id: "cosmique", name: "Citron cosmique", unlock: 2500 },
    { id: "or", name: "Citron en or", unlock: 5000 },
    { id: "couronne", name: "Roi du citron", unlock: 7500 },
    { id: "licorne", name: "Citron licorne", unlock: 10000 }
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
  const unlockAt = id => (LIST.find(a => a.id === id) || {}).unlock || 0;
  window.LemonAvatars = { list: LIST, svg, valid, label, unlockAt };
})();
