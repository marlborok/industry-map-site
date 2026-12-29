/* GPU 封裝（示意）：GPU 晶片、HBM、中介層、ABF 載板、錫球。比例為了看清楚有放大，不是實際尺寸。
 * 拆解：0＝合起來，100＝封裝分層，200＝載板也一層層分開。 */
(function () {
  'use strict';
  function build(THREE, dual) {                    // dual：2 顆 GPU 晶片、8 疊 HBM（Blackwell 的配置）
    const { rnd, GEO, std, MAT, root, parts, part } = window.ServerKit(THREE, 'gpu-package', 4, 4);
    Object.assign(MAT, {
      die: std(0x8d99a6, 0.9, 0.2), hbm: std(0x2b3036, 0.3, 0.35), hbmTop: std(0x59636d, 0.7, 0.3), inter: std(0x5c6f86, 0.75, 0.28),
      film: std(0x2c6a47, 0.05, 0.55), core: std(0x8b7a4c, 0.05, 0.7), solder: std(0xb9bec3, 0.9, 0.3), trace: std(0xd07f45, 0.9, 0.32),
    });
    const S = 5, order = ['balls', 'abf0', 'abf1', 'abf2', 'abf3', 'abf4', 'abf5', 'abf6', 'interposer', 'chips'];
    let y = 0.2;
    const balls = part('balls', [0, 0, 0], [0, 0, 0]);
    for (let i = 0; i < 15; i++) for (let k = 0; k < 15; k++) balls.add('ball', 'solder', (i - 7) * 0.32, 0.1, (k - 7) * 0.32, 0.2, 0.18, 0.2);
    GEO.ball = new THREE.SphereGeometry(0.5, 14, 10);
    for (let n = 0; n < 7; n++) {                    // 中間是核心層，上下各 3 層
      const core = n === 3, h = core ? 0.2 : 0.06, p = part('abf' + n, [0, 0, 0], [0, 0, 0]);
      p.box(core ? 'core' : 'film', 0, y + h / 2, 0, S, h, S);
      for (let i = 0; i < 54; i++) {                 // 銅線路與導通孔
        const x0 = Math.round((rnd() - 0.5) * 42) * 0.1, z0 = Math.round((rnd() - 0.5) * 42) * 0.1, l = 0.4 + rnd() * 1.1, v = rnd() > 0.5;
        const fit = (c) => Math.max(-S / 2 + l / 2 + 0.08, Math.min(S / 2 - l / 2 - 0.08, c)), x = v ? x0 : fit(x0), z = v ? fit(z0) : z0;
        p.box('trace', x, y + h + 0.004, z, v ? 0.04 : l, 0.012, v ? l : 0.04);
        for (const e of [-1, 1]) p.add('cyl', 'trace', x + (v ? 0 : e * l / 2), y + h + 0.004, z + (v ? e * l / 2 : 0), 0.1, 0.016, 0.1);
      }
      y += h + 0.012;
    }
    const it = part('interposer', [0, 0, 0], [0, 0, 0]);
    for (let i = 0; i < 18; i++) for (let k = 0; k < 18; k++) it.add('ball', 'solder', (i - 8.5) * 0.18, y + 0.045, (k - 8.5) * 0.18, 0.1, 0.09, 0.1);
    it.box('inter', 0, y + 0.13, 0, 3.4, 0.08, 3.4);
    for (let i = 0; i < 40; i++) it.box('trace', (i % 2 ? 1 : -1) * 0.82, y + 0.173, (i / 39 - 0.5) * 2.9, 0.42, 0.006, 0.018);
    y += 0.175;
    const c = part('chips', [0, 0, 0], [0, 0, 0]);
    for (let i = 0; i < 14; i++) for (let k = 0; k < 24; k++) c.add('ball', 'solder', (i - 6.5) * 0.1, y + 0.02, (k - 11.5) * 0.115, 0.05, 0.04, 0.05);
    if (dual) for (const s of [-1, 1]) c.box('die', 0, y + 0.18, s * 0.735, 1.55, 0.28, 1.43); else c.box('die', 0, y + 0.18, 0, 1.55, 0.28, 2.9);
    const hd = dual ? 0.66 : 0.84;
    (dual ? [-1, 1].flatMap((s) => [-1.09, -0.365, 0.365, 1.09].map((r) => [s, r])) : [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 1]]).forEach(([s, r]) => {
      for (let l = 0; l < 8; l++) c.box('hbm', s * 1.24, y + 0.06 + l * 0.034, r, 0.72, 0.026, hd);
      c.box('hbmTop', s * 1.24, y + 0.325, r, 0.72, 0.012, hd);
    });
    for (const k in parts) parts[k].build();
    function setExplode(v) {
      const e = (t) => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); }, a = e(v / 100), b = e((v - 100) / 100);
      let up = 0;
      order.forEach((k, i) => {
        if (i) up += k.startsWith('abf') && k !== 'abf0' ? b * 0.42 : a * (k === 'chips' ? 0.85 : 0.6);
        parts[k].group.position.y = up;
      });
    }
    return { root, parts, rotors: [], setExplode, check: () => ({ checked: 0, bad: [] }) };
  }
  window.ServerModels = Object.assign(window.ServerModels || {}, { pkg: (T) => build(T), pkgdual: (T) => build(T, true) });
})();
