/* 整櫃式的一層運算托盤（示意）：4 個 GPU、2 個 CPU、水冷板、網路卡、硬碟與風扇。
 * 原點在托盤底部中央，正面朝 +Z。數量參考 NVIDIA DGX GB200 使用手冊，板上的小零件與排列是示意。 */
(function () {
  'use strict';
  window.ComputeTray = function (THREE) {
    const kit = window.ServerKit(THREE, 'compute-tray', 1.98, 4.5), { rnd, MAT, std, GEO, root, parts, part, canvasTex } = kit;
    const brushed = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8b9399'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '20,24,28'},${rnd() * 0.07})`; g.fillRect(rnd() * w, 0, 1, h); } });
    Object.assign(MAT, {
      floorM: std(0xffffff, 0.85, 0.38, { map: brushed }), champagne: std(0x8a7449, 0.5, 0.45), sub: std(0x1f5a3c, 0.05, 0.5), die: std(0x9aa6b2, 0.9, 0.2), hbm: std(0x2b3036, 0.4, 0.35),
      inductor: std(0x3a4046, 0.5, 0.45), cap: std(0xb8a27a, 0.2, 0.5), smd: std(0x9aa1a6, 0.6, 0.4), plate: std(0xc9834e, 0.95, 0.26), plateTop: std(0xb9bfc4, 0.95, 0.22),
      cold: std(0x2f8fe0, 0.05, 0.32), warm: std(0xd9574a, 0.05, 0.32), label: std(0xd7dcdf, 0, 0.7), ring: std(0x8d959b, 0.9, 0.3), hose: std(0x15191c, 0.05, 0.6),
    });
    const curve = (p, mat, r, pts) => p.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.25), 60, r, 12), mat);
    const b = part('body', [0, 0, 0], [0, 0, 0]);
    b.box('floorM', 0, 0.012, 1.2, 4.38, 0.024, 7.6);
    for (const s of [-1, 1]) { b.box('steel', s * 2.18, 0.2, 1.2, 0.024, 0.4, 7.6); b.box('fin', s * 2.165, 0.392, 1.2, 0.05, 0.014, 7.6); }
    b.box('steel', 0, 0.2, -2.59, 4.38, 0.4, 0.024);
    // 正面
    b.box('champagne', 0, 0.205, 5.02, 4.4, 0.4, 0.05);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) { b.box('port', s * (1.5 + i * 0.42), 0.21, 5.05, 0.36, 0.26, 0.02); b.box('nickel', s * (1.5 + i * 0.42), 0.21, 5.055, 0.3, 0.05, 0.03); b.box('ledG', s * (1.5 + i * 0.42), 0.365, 5.05, 0.04, 0.025, 0.015); }
      b.box('steelDark', s * 2.08, 0.2, 5.14, 0.08, 0.3, 0.2);
    }
    for (let i = 0; i < 8; i++) { const x = -0.1 + i * 0.16; b.box('black', x, 0.205, 4.2, 0.13, 0.32, 1.6); b.box('grip', x, 0.205, 5.06, 0.125, 0.3, 0.05); b.box('ledB', x, 0.32, 5.09, 0.03, 0.03, 0.01); b.box('label', x, 0.367, 4.3, 0.09, 0.004, 0.7); }
    // 網路卡與資料處理器
    for (const s of [-1, 1]) {
      b.box('pcb', s * 1.7, 0.06, 3.9, 0.86, 0.03, 2.0);
      for (let i = 0; i < 2; i++) { b.box('nickel', s * (1.5 + i * 0.42), 0.21, 4.6, 0.36, 0.26, 0.8); b.box('chip', s * (1.5 + i * 0.42), 0.09, 3.6, 0.3, 0.04, 0.3); for (let f = 0; f < 11; f++) b.box('fin', s * (1.5 + i * 0.42) + (f - 5) * 0.032, 0.2, 3.6, 0.012, 0.18, 0.62); }
    }
    b.box('pcb', -0.72, 0.06, 4.0, 0.86, 0.03, 1.9); b.box('chip', -0.72, 0.09, 3.9, 0.36, 0.05, 0.36); b.box('nickel', -0.72, 0.21, 4.75, 0.6, 0.24, 0.5);
    for (let f = 0; f < 15; f++) b.box('fin', -0.72 + (f - 7) * 0.035, 0.2, 3.9, 0.012, 0.17, 0.55);
    for (let i = 0; i < 5; i++) b.box('chip', -1.06 + i * 0.17, 0.09, 3.3, 0.12, 0.03, 0.2);
    // 風扇：網路與儲存零件仍靠它散熱
    const fan = part('fan', [0, 0, 0], [0, 0, 0]);
    GEO.torus = new THREE.TorusGeometry(0.5, 0.05, 8, 28);
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.425;
      fan.box('plastic', x, 0.21, 2.62, 0.4, 0.37, 0.3); fan.add('cyl', 'port', x, 0.21, 2.775, 0.33, 0.01, 0.33, Math.PI / 2); fan.add('torus', 'ring', x, 0.21, 2.785, 0.34, 0.34, 0.3); fan.add('cyl', 'blade', x, 0.21, 2.79, 0.12, 0.02, 0.12, Math.PI / 2);
      for (let q = 0; q < 7; q++) fan.add('box', 'grip', x + Math.cos(q * 0.8976) * 0.105, 0.21 + Math.sin(q * 0.8976) * 0.105, 2.785, 0.1, 0.055, 0.008, 0.5, 0, q * 0.8976);
      fan.box('secChip', x, 0.398, 2.62, 0.16, 0.006, 0.1);
    }
    // 兩塊運算板：各 1 個 CPU、2 個 GPU
    const bd = part('board', [0, 0, 0], [0, 0, 0]), loop = part('loop', [0, 0, 0], [0, 0, 0]);
    const CH = [[1.35, 0.98, 'cpu'], [-0.02, 0.8, 'gpu'], [-1.42, 0.8, 'gpu']], HERO = [1.05, 0.062, -0.02];
    for (const s of [-1, 1]) {
      const X = s * 1.05; bd.box('board', X, 0.045, -0.05, 1.98, 0.03, 4.5);
      for (const x of [-0.92, 0.92]) for (const z of [-2.2, -0.72, 0.68, 2.1]) { bd.add('cyl', 'gold', X + x, 0.064, z, 0.13, 0.01, 0.13); bd.add('hex', 'ring', X + x, 0.078, z, 0.08, 0.03, 0.08); }
      for (const [z, w, k] of CH) {
        const hero = k === 'gpu' && s > 0 && z > -1;
        if (k === 'cpu') { bd.box('sub', X, 0.072, z, 0.8, 0.024, 0.8); bd.box('die', X, 0.1, z, 0.5, 0.034, 0.46); for (const e of [-1, 1]) for (let q = 0; q < 4; q++) bd.box('chip', X + e * 0.62, 0.078, z + (q - 1.5) * 0.24, 0.18, 0.036, 0.2); }
        else if (!hero) { bd.box('sub', X, 0.075, z, 0.74, 0.03, 0.74); for (const e of [-1, 1]) { bd.box('die', X, 0.112, z + e * 0.11, 0.23, 0.044, 0.212); for (let q = 0; q < 4; q++) bd.box('hbm', X + e * 0.184, 0.112, z + (q - 1.5) * 0.108, 0.107, 0.044, 0.098); } }
        if (k === 'gpu') {                               // 供電元件排在 GPU 兩側
          for (const e of [-1, 1]) for (let q = 0; q < 9; q++) { bd.box('inductor', X + e * 0.55, 0.095, z + (q - 4) * 0.125, 0.13, 0.07, 0.1); bd.box('chip', X + e * 0.68, 0.072, z + (q - 4) * 0.125, 0.075, 0.024, 0.09); bd.box('cap', X + e * 0.77, 0.074, z + (q - 4) * 0.125, 0.05, 0.028, 0.075); }
          for (const e of [-1, 1]) for (let q = 0; q < 12; q++) bd.box('smd', X + (q - 5.5) * 0.06, 0.07, z + e * 0.44, 0.03, 0.02, 0.05);
        }
        // 水冷板
        loop.box('plate', X, 0.16, z, w, 0.03, w); loop.box('plateTop', X, 0.2, z, w - 0.08, 0.06, w - 0.08);
        for (const a of [-1, 1]) { for (const c of [-1, 1]) loop.add('hex', 'ring', X + a * (w / 2 - 0.06), 0.24, z + c * (w / 2 - 0.06), 0.07, 0.03, 0.07); loop.add('cyl', 'ring', X + a * 0.22, 0.25, z, 0.13, 0.06, 0.13); }
      }
      for (let i = 0; i < 190; i++) {
        const x = (rnd() - 0.5) * 1.84, z = -2.2 + rnd() * 4.3; if (CH.some(([c, w]) => Math.abs(z - c) < w / 2 + 0.12 && Math.abs(x) < 0.82)) continue;
        const v = rnd() > 0.5, big = rnd() > 0.86; bd.box(big ? 'chip' : rnd() > 0.6 ? 'cap' : 'smd', X + x, big ? 0.072 : 0.069, z, big ? 0.13 : v ? 0.03 : 0.055, big ? 0.024 : 0.018, big ? 0.1 : v ? 0.055 : 0.03);
      }
      bd.box('black', X, 0.11, 2.12, 1.3, 0.1, 0.1); for (let i = 0; i < 30; i++) bd.box('gold', X + (i - 14.5) * 0.04, 0.163, 2.12, 0.018, 0.006, 0.07);
      // 冷卻液：後方水排 → 三片水冷板 → 回水排
      for (const [e, m, y] of [[-1, 'cold', 0.12], [1, 'warm', 0.29]]) {
        const x = X + e * 0.22; curve(loop, m, 0.045, [[x, y, -2.42], [x, 0.3, -2.1], [x, 0.31, -1.42], [x, 0.31, -0.7], [x, 0.31, -0.02], [x, 0.31, 0.7], [x, 0.31, 1.35]]);
        loop.add('cyl', m, x, 0.31, 1.36, 0.09, 0.1, 0.09, Math.PI / 2);
      }
      for (let i = 0; i < 3; i++) curve(b, 'hose', 0.022, [[s * (1.45 + i * 0.12), 0.1, 2.95], [s * (1.4 + i * 0.1), 0.34, 2.8], [s * (1.2 + i * 0.12), 0.41, 2.6], [s * (0.95 + i * 0.12), 0.3, 2.3], [s * (0.85 + i * 0.12), 0.17, 2.14]]);
    }
    for (const [m, y] of [['cold', 0.12], ['warm', 0.29]]) { loop.add('cyl', m, 0, y, -2.42, 0.11, 4.0, 0.11, 0, 0, Math.PI / 2); loop.add('cyl', 'ring', (m === 'cold' ? -1 : 1) * 2.0, y, -2.6, 0.15, 0.4, 0.15, Math.PI / 2); }
    for (const k in parts) parts[k].build();
    const pkg = window.ServerModels.pkgdual(THREE); pkg.root.scale.setScalar(0.148); pkg.root.position.set(...HERO); pkg.setExplode(0); root.add(pkg.root);
    const lm = Object.values(parts.loop.mats);
    return {
      root, pkg, hero: HERO,
      set(lift, fade) { parts.loop.group.position.y = lift; parts.loop.group.visible = fade > 0.01; for (const m of lm) { m.transparent = fade < 0.995; m.opacity = fade; m.depthWrite = fade > 0.6; } },
    };
  };
})();
