/* 兩種 AI 機櫃（示意）。單位：1 = 100 mm，整座再縮小顯示。正面朝 +Z。
 * 氣冷機櫃：每座 4 台 8U 伺服器與 3 組配電盤，位置參考 NVIDIA DGX SuperPOD H100 架構圖。
 * 整櫃式：18 層運算托盤、9 台互連交換器、8 個電源架、2 台管理交換器，順序參考 NVIDIA DGX GB200 使用手冊。 */
(function () {
  'use strict';
  const U = 0.4445, Y0 = 1.0, W = 6, D = 12, H = 23, SCALE = 0.38, T = 0.05;
  const uy = (u, n = 1) => Y0 + (u - 1 + n / 2) * U;          // 從第 u 格起、高 n 格的中心高度
  const clamp = (t) => Math.min(Math.max(t, 0), 1), ease = (t) => t * t * (3 - 2 * t);

  function base(THREE, name) {
    const kit = window.ServerKit(THREE, name, 4, 1), { MAT, std, part, root } = kit;
    Object.assign(MAT, {
      champagne: std(0x7d6a48, 0.45, 0.5), cold: std(0x2f8fe0, 0.1, 0.4), warm: std(0xd9574a, 0.1, 0.4), hose: std(0x1c2126, 0.05, 0.6),
      red: std(0xb33a30, 0, 0.6), green: std(0x2f8f4d, 0, 0.6), frameM: std(0x30363b, 0.6, 0.5), copperCable: std(0x8a5a3a, 0.4, 0.5), dark: std(0x24292e, 0.4, 0.5),
    });
    root.scale.setScalar(SCALE);
    const lid = part('lid', [0, 0, 0], [0, H, 0]);
    lid.box('lid', 0, H - T, 0, W, T, D);
    for (const s of [-1, 1]) lid.box('lid', s * (W / 2 - T / 2), H / 2 + 0.4, 0, T, H - 1, D);
    const fr = part('frame', [0, 0, 0], [-2.9, 21.6, 5.9]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      fr.box('frameM', x * 2.85, H / 2 + 0.2, z * 5.85, 0.28, H - 0.6, 0.28);
      fr.add('cyl', 'black', x * 2.6, 0.2, z * 5.3, 0.4, 0.25, 0.4, 0, 0, Math.PI / 2);
    }
    for (const z of [-1, 1]) for (const y of [0.6, H - 0.2]) fr.box('frameM', 0, y, z * 5.85, W, 0.32, 0.28);
    for (const x of [-1, 1]) {
      for (const y of [0.6, H - 0.2]) fr.box('frameM', x * 2.85, y, 0, 0.28, 0.32, D);
      for (const z of [5.0, -3.4]) fr.box('steelDark', x * 2.42, H / 2 + 0.3, z, 0.12, H - 1.4, 0.2);
    }
    fr.box('frameM', 0, 0.62, 0, W - 0.2, 0.1, D - 0.2);
    function finish(order) {
      for (const k in kit.parts) kit.parts[k].build();
      return function setExplode(v) {
        const a = clamp(v / 100), b = ease(clamp((v - 100) / 100));
        for (const k in kit.parts) if (k !== 'lid') kit.parts[k].group.position.copy(kit.parts[k].explode).multiplyScalar(b);
        const L = kit.parts.lid, op = 1 - ease(clamp((a - 0.35) / 0.65)); L.group.position.y = ease(a) * 4; L.group.visible = op > 0.01;
        for (const m in L.mats) { L.mats[m].opacity = op; L.mats[m].depthWrite = op > 0.99; }
      };
    }
    return { ...kit, finish };
  }
  const tube = (THREE, p, pts, r, mat, seg = 40) => p.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg, r, 10), mat);

  function rackair(THREE) {
    const k = base(THREE, 'rack-air'), { part } = k;
    const sv = part('server', [0, 0, 7], [-1.6, uy(32, 8) + 1.2, 5.1]);
    for (const u of [3, 11, 24, 32]) {
      const y = uy(u, 8), h = 8 * U - 0.04, z = 0.55;
      sv.box('steel', 0, y, z - 0.4, 4.4, h, 8.1); sv.box('black', 0, y, z + 4.2, 4.36, h - 0.04, 0.5);
      for (const s of [-1, 1]) sv.box('champagne', s * 2.3, y, z + 4.46, 0.2, h, 0.06);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const x = (c - 1.5) * 1.05, fy = y - h / 2 + 0.5 + (r + 0.5) * 1.0;
        sv.box('plastic', x, fy, z + 4.46, 1.0, 0.95, 0.04); sv.add('cyl', 'blade', x, fy, z + 4.485, 0.86, 0.02, 0.86, Math.PI / 2);
        for (let q = 0; q < 3; q++) sv.add('box', 'steelDark', x, fy, z + 4.5, 0.84, 0.03, 0.01, 0, 0, q * Math.PI / 3);
        sv.box('champagne', x, fy, z + 4.53, 0.12, 0.88, 0.05);
      }
      for (const s of [-1, 1]) for (const x of [0.86, 1.7]) for (const dy of [0.14, 0.34]) { sv.box('plastic', s * x, y - h / 2 + dy, z + 4.47, 0.78, 0.17, 0.04); sv.box('ledG', s * x + 0.33, y - h / 2 + dy, z + 4.5, 0.03, 0.03, 0.01); }
      sv.box('dark', 0, y + 0.55, z - 4.47, 4.2, 2.0, 0.04);
      for (let i = 0; i < 6; i++) sv.box('port', (i - 2.5) * 0.7, y - h / 2 + 0.25, z - 4.47, 0.5, 0.3, 0.04);
      sv.solid('伺服器', 0, y, z, 4.4, h, 8.97);
    }
    const pw = part('power', [0, 0, 2.6], [-1.7, uy(43, 3), 4.8]);
    for (const u of [40, 43, 46]) {
      const y = uy(u, 3);
      pw.box('black', 0, y, 3.2, 4.4, 3 * U - 0.06, 3.0);
      for (const s of [-1, 1]) for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) { pw.box(s < 0 ? 'red' : 'green', s * (0.62 + c * 0.42), y + (r - 0.5) * 0.46, 4.72, 0.36, 0.36, 0.05); pw.box('port', s * (0.62 + c * 0.42), y + (r - 0.5) * 0.46, 4.75, 0.18, 0.16, 0.02); }
      pw.box('ledG', 0, y + 0.3, 4.72, 0.2, 0.08, 0.03);
      pw.solid('配電盤', 0, y, 3.2, 4.4, 3 * U - 0.06, 3.0);
    }
    for (let i = 0; i < 6; i++) tube(THREE, pw, [[2.0 - i * 0.13, uy(41), 1.8], [2.55, uy(40), -1], [2.62, uy(38), -4.6 - i * 0.1], [2.62, uy(12 + i * 3), -4.7 - i * 0.1], [1.7, uy(4 + (i % 4) * 8), -4.6]], 0.06, 'hose');
    return { root: k.root, parts: k.parts, rotors: [], setExplode: k.finish(), check: k.checker(W, H, D, T) };
  }

  function racknvl(THREE) {
    const k = base(THREE, 'rack-nvl'), { part } = k, OPEN = 31;
    const sv = part('server', [0, 0, 3.2], [-1.7, uy(34), 5.1]), nv = part('nvswitch', [0, 0, 5.6], [1.7, uy(22), 5.1]);
    const pw = part('power', [0, 0, 1.4], [-1.7, uy(38.5), 5.1]), sw = part('switch', [0, 0, 3.2], [1.7, uy(42.5), 5.1]);
    const cp = part('coldplate', [0, 0, 10.4], [1.7, uy(OPEN) + 0.2, 3.4]);
    const face = (p, y) => {                                   // 運算托盤正面
      p.box('champagne', 0, y, 5.0, 4.4, 0.4, 0.06);
      for (const s of [-1, 1]) { p.box('port', s * 1.72, y, 5.035, 0.7, 0.28, 0.02); for (let i = 0; i < 4; i++) p.box('fin', s * 1.72 + (i - 1.5) * 0.17, y, 5.05, 0.02, 0.28, 0.01); }
      for (let i = 0; i < 4; i++) p.box('nickel', (i - 1.5) * 0.3 - 0.5, y - 0.06, 5.05, 0.24, 0.14, 0.05);
      for (let i = 0; i < 4; i++) p.box('black', 0.35 + i * 0.19, y, 5.05, 0.15, 0.28, 0.05);
      p.box('ledG', 1.18, y + 0.1, 5.05, 0.05, 0.05, 0.02);
    };
    for (const [u0, n] of [[10, 8], [27, 10]]) for (let i = 0; i < n; i++) {
      const u = u0 + i, y = uy(u);
      if (u === OPEN) { face(cp, y); continue; }
      sv.box('steel', 0, y, 1.2, 4.38, 0.41, 7.6); face(sv, y); sv.solid('運算托盤', 0, y, 1.2, 4.38, 0.41, 7.6);
    }
    { // 拉出來的那一層：兩塊運算板，每塊 1 個 CPU、2 個 GPU
      const y = uy(OPEN);
      cp.box('steel', 0, y - 0.19, 1.2, 4.38, 0.03, 7.6); for (const s of [-1, 1]) cp.box('steel', s * 2.17, y, 1.2, 0.03, 0.4, 7.6);
      for (const s of [-1, 1]) {
        cp.box('pcb', s * 1.05, y - 0.15, 0.3, 1.95, 0.03, 5.2);
        for (const [z, d, m] of [[1.9, 1.0, 'nickel'], [0.2, 1.15, 'copper'], [-1.3, 1.15, 'copper']]) { cp.box('chip', s * 1.05, y - 0.11, z, 1.3, 0.05, d); cp.box(m, s * 1.05, y - 0.02, z, 1.15, 0.13, d - 0.12); for (const e of [-1, 1]) cp.add('cyl', 'nickel', s * 1.05 + e * 0.35, y + 0.08, z, 0.16, 0.1, 0.16); }
        for (const [e, m] of [[-1, 'cold'], [1, 'warm']]) tube(THREE, cp, [[s * 1.05 + e * 0.35, y + 0.14, 1.9], [s * 1.05 + e * 0.35, y + 0.14, 0.2], [s * 1.05 + e * 0.35, y + 0.14, -1.3], [s * 1.05 + e * 0.5, y + 0.12, -2.2], [s * 1.6 + e * 0.2, y, -2.75]], 0.06, m);
      }
      cp.solid('拉出的托盤', 0, y, 1.2, 4.38, 0.41, 7.6);
    }
    for (let i = 0; i < 9; i++) {
      const y = uy(18 + i);
      nv.box('steelDark', 0, y, 1.2, 4.38, 0.41, 7.6); nv.box('dark', 0, y, 5.0, 4.4, 0.4, 0.06);
      for (let q = 0; q < 6; q++) nv.box('port', -1.8 + q * 0.26, y - 0.04, 5.04, 0.2, 0.14, 0.02);
      nv.box('champagne', 0.95, y, 5.04, 2.2, 0.07, 0.03); nv.box('ledB', -0.1, y + 0.08, 5.04, 0.05, 0.05, 0.02);
      nv.solid('NVLink 交換器', 0, y, 1.2, 4.38, 0.41, 7.6);
    }
    for (const u0 of [6, 37]) for (let i = 0; i < 4; i++) {
      const y = uy(u0 + i);
      pw.box('black', 0, y, 1.2, 4.38, 0.41, 7.6);
      for (let q = 0; q < 6; q++) { const x = -1.55 + q * 0.68; pw.box('plastic', x, y, 5.03, 0.62, 0.36, 0.06); pw.add('cyl', 'blade', x - 0.05, y, 5.065, 0.3, 0.02, 0.3, Math.PI / 2); pw.box('grip', x + 0.24, y, 5.09, 0.05, 0.3, 0.06); pw.box('ledG', x - 0.27, y + 0.12, 5.065, 0.04, 0.04, 0.01); }
      pw.solid('電源架', 0, y, 1.2, 4.38, 0.41, 7.6);
    }
    for (const u of [42, 43]) {
      const y = uy(u); sw.box('steel', 0, y, 2.6, 4.38, 0.41, 4.8); sw.box('champagne', 0, y, 5.0, 4.4, 0.4, 0.06);
      for (let r = 0; r < 2; r++) for (let q = 0; q < 24; q++) sw.box('port', -1.95 + q * 0.145, y + (r - 0.5) * 0.16, 5.04, 0.11, 0.1, 0.02);
      sw.solid('管理交換器', 0, y, 2.6, 4.38, 0.41, 4.8);
    }
    const cb = part('cable', [0, 0, -2.6], [-1.2, uy(32), -3.6]), bb = part('busbar', [0, 0, -5.0], [0, uy(39), -3.9]), mf = part('manifold', [0, 0, -8.0], [-2.25, uy(36), -4.6]);
    const cy = (uy(10) + uy(36)) / 2, ch = uy(36) - uy(10) + U;
    for (const x of [-1.5, -0.72, 0.72, 1.5]) {
      cb.box('dark', x, cy, -3.35, 0.66, ch, 0.5);
      for (let i = 0; i < 27; i++) for (let q = 0; q < 5; q++) cb.box('copperCable', x + (q - 2) * 0.115, uy(10 + i), -3.63, 0.08, 0.34, 0.06);
      cb.solid('銅線背板', x, cy, -3.35, 0.66, ch, 0.5);
    }
    const by = (uy(6) + uy(40)) / 2, bh = uy(40) - uy(6) + U;
    bb.box('copper', -0.09, by, -3.7, 0.12, bh, 0.45); bb.box('copper', 0.09, by, -3.7, 0.04, bh, 0.45); bb.box('plastic', 0, by, -3.97, 0.42, bh, 0.05);
    bb.solid('匯流排', 0, by, -3.72, 0.42, bh, 0.52);
    for (const [s, m] of [[-1, 'cold'], [1, 'warm']]) {
      mf.box(m, s * 2.25, cy, -4.5, 0.34, ch + 0.6, 0.34); mf.solid('分歧管', s * 2.25, cy, -4.5, 0.34, ch + 0.6, 0.34);
      for (let i = 0; i < 27; i++) { mf.add('cyl', 'nickel', s * 2.05, uy(10 + i), -4.22, 0.13, 0.28, 0.13, Math.PI / 2); mf.box('black', s * 2.05, uy(10 + i), -4.06, 0.16, 0.16, 0.08); }
      tube(THREE, mf, [[s * 2.25, uy(36) + 0.4, -4.5], [s * 2.25, uy(40), -4.5], [s * 2.0, uy(45), -4.6], [s * 1.8, H - 0.2, -4.6], [s * 1.8, H + 2.2, -4.6]], 0.26, m);
    }
    return { root: k.root, parts: k.parts, rotors: [], setExplode: k.finish(), check: k.checker(W, H + 3, D, T) };
  }
  window.ServerModels = Object.assign(window.ServerModels || {}, { rackair, racknvl });
})();
