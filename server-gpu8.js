/* 8 顆 GPU 的 AI 伺服器（示意）。分層與零件位置參考 NVIDIA DGX H100 使用手冊的配置圖，細部外型是示意。
 * 單位：1 = 100 mm。機殼寬 440 × 高 356 × 深 897 mm。由下到上：電源與硬碟、主機板層、GPU 層；風扇在正面。 */
(function () {
  'use strict';
  const W = 4.4, H = 3.56, D = 8.97, T = 0.012, F = D / 2, B = -D / 2;
  const MB = 0.6, GB = 1.62;               // 主機板、GPU 基板的上表面高度
  const TZ0 = -4.42, TZ1 = 3.05;           // 兩層托盤的前後範圍

  function build(THREE) {
    const BW = 4.2, BD = TZ1 - TZ0 - 0.1, BZ = (TZ0 + TZ1) / 2;
    const { rnd, GEO, std, MAT, root, parts, part, checker } = window.ServerKit(THREE, 'server-gpu8', BW, BD);
    MAT.champagne = std(0x7d6a48, 0.45, 0.5);
    MAT.substrate = std(0x2f6b45, 0.1, 0.5);
    MAT.die = std(0x8f9aa6, 0.95, 0.16);
    MAT.hbm = std(0x24282c, 0.3, 0.3);

    /* 外殼：開蓋時整個拿掉，才看得到裡面兩層 */
    const lid = part('lid', [0, 0, 0], [0, H, 0]);
    lid.box('lid', 0, H - T / 2, -0.45, W, T, D - 0.9);
    for (const s of [-1, 1]) lid.box('lid', s * (W / 2 - T / 2), H / 2 + 0.01, -0.45, T, H - 0.04, D - 0.9);
    lid.box('lidMark', 0, H + 0.006, 1.0, 1.5, 0.01, 0.4);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) lid.box('lidMark', s * (W / 2 + 0.003), 1.5, -3.6 + i * 1.5, 0.008, 0.05, 1.1);

    /* 底板與機架耳朵 */
    const ch = part('chassis', [0, 0, 0], [0, 0, 0]);
    ch.box('steel', 0, T / 2, 0, W, T, D);
    for (const s of [-1, 1]) {
      ch.box('steel', s * (W / 2 - T / 2), 0.25, 0, T, 0.46, D);
      ch.box('champagne', s * 2.305, H / 2, F - 0.02, 0.21, H, 0.05);
      for (const y of [0.35, 1.78, 3.2]) ch.add('cyl', 'nickel', s * 2.305, y, F + 0.012, 0.1, 0.02, 0.1, Math.PI / 2);
    }
    ch.box('ledG', 2.305, 2.75, F + 0.01, 0.04, 0.04, 0.01); ch.box('ledB', 2.305, 2.55, F + 0.01, 0.04, 0.04, 0.01);
    ch.box('steelDark', 0, 0.255, F - 0.06, 0.94, 0.42, 0.05);          // 正面接孔板
    for (const x of [-0.26, -0.08]) ch.box('nickel', x, 0.24, F - 0.03, 0.13, 0.06, 0.02);
    ch.box('nickel', 0.24, 0.24, F - 0.03, 0.2, 0.1, 0.02);

    /* 風扇：12 組，4 欄 3 列 */
    const fa = part('fans', [0, 0, 2.3], [-1.55, 3.05, F + 0.1]);
    const FW = 1.04, FH = 0.995, FD = 0.72, FZ = F - 0.42, rotors = [];
    const sh = new THREE.Shape(); sh.moveTo(-FW / 2 + 0.01, -FH / 2 + 0.01); sh.lineTo(FW / 2 - 0.01, -FH / 2 + 0.01); sh.lineTo(FW / 2 - 0.01, FH / 2 - 0.01); sh.lineTo(-FW / 2 + 0.01, FH / 2 - 0.01); sh.closePath();
    const ho = new THREE.Path(); ho.absarc(0, 0, 0.45, 0, Math.PI * 2, true); sh.holes.push(ho);
    const frame = new THREE.ExtrudeGeometry(sh, { depth: FD, bevelEnabled: false, curveSegments: 40 }); frame.translate(0, 0, -FD / 2);
    const bs = new THREE.Shape(); bs.moveTo(0.14, -0.07); bs.quadraticCurveTo(0.3, -0.15, 0.43, -0.11); bs.quadraticCurveTo(0.45, 0.03, 0.4, 0.15); bs.quadraticCurveTo(0.3, 0.07, 0.14, 0.07); bs.closePath();
    const blade = new THREE.ExtrudeGeometry(bs, { depth: 0.018, bevelEnabled: false, curveSegments: 10 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = (c - 1.5) * 1.05, y = 0.5 + (r + 0.5) * 1.01;
      const f = fa.mesh(frame, 'plastic'); f.position.set(x, y, FZ);
      const g = new THREE.Group(); g.position.set(x, y, FZ); fa.group.add(g); rotors.push(g);
      const hub = new THREE.Mesh(GEO.cyl, fa.mats.blade || (fa.mats.blade = MAT.blade.clone())); hub.rotation.x = Math.PI / 2; hub.scale.set(0.34, 0.5, 0.34); g.add(hub);
      const im = new THREE.InstancedMesh(blade, fa.mats.blade, 7);
      for (let b = 0; b < 7; b++) im.setMatrixAt(b, new THREE.Matrix4().makeRotationZ(b / 7 * Math.PI * 2).multiply(new THREE.Matrix4().makeRotationX(0.75)));
      g.add(im);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) fa.add('box', 'steelDark', x, y, FZ + s * (FD / 2 + 0.006), 0.92, 0.016, 0.01, 0, 0, k * Math.PI / 3);
      fa.box('champagne', x, y, FZ + FD / 2 + 0.035, 0.12, FH - 0.08, 0.05);
      fa.solid('風扇' + (r * 4 + c + 1), x, y, FZ, FW, FH, FD);
    }

    /* 正面硬碟：左右各 4 顆 */
    const dr = part('drives', [0, 0, 1.5], [-1.7, 0.3, F + 0.05]);
    for (const s of [-1, 1]) for (const x0 of [0.86, 1.7]) for (const y of [0.15, 0.36]) {
      const x = s * x0;
      dr.box('steelDark', x, y, F - 0.62, 0.72, 0.15, 1.0);
      dr.box('plastic', x, y, F - 0.09, 0.8, 0.185, 0.06);
      dr.box('grip', x, y + 0.02, F - 0.05, 0.62, 0.05, 0.03);
      dr.box('ledG', x + s * 0.34, y - 0.05, F - 0.055, 0.025, 0.025, 0.01);
      dr.solid('硬碟', x, y, F - 0.6, 0.8, 0.185, 1.04);
    }

    /* 電源：背面一排 6 顆 */
    const ps = part('psu', [0, 0, -1.9], [1.75, 0.45, -3.6]);
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.72;
      ps.box('steel', x, 0.255, B + 1.05, 0.69, 0.42, 2.0);
      ps.box('black', x, 0.255, B + 0.045, 0.66, 0.39, 0.012);
      ps.vent(x, 0.255, B + 0.036, 0.66, 0.39, Math.PI, 0, 0.045);
      ps.box('port', x - 0.02, 0.29, B + 0.028, 0.3, 0.2, 0.02);
      ps.box('grip', x, 0.09, B + 0.012, 0.46, 0.03, 0.05);
      ps.box('ledG', x + 0.27, 0.12, B + 0.03, 0.03, 0.03, 0.012);
      ps.box('gold', x, 0.255, B + 2.09, 0.46, 0.014, 0.09);
      ps.solid('電源' + (i + 1), x, 0.255, B + 1.05, 0.69, 0.42, 2.0);
    }

    /* 中間背板：直立在風扇後面，把各層接起來 */
    const mp = part('midplane', [0, 0, 1.0], [0, 3.35, 3.3]);
    mp.box('pcbDark', 0, 1.88, 3.24, 4.2, 2.72, 0.04);
    for (const y of [0.78, 1.8]) for (let i = 0; i < 8; i++) mp.box('black', (i - 3.5) * 0.5, y, 3.17, 0.36, 0.26, 0.1);
    for (let i = 0; i < 6; i++) mp.box('nickel', (i - 2.5) * 0.68, 0.6, 3.275, 0.4, 0.08, 0.03);
    for (let i = 0; i < 60; i++) mp.box(i % 3 ? 'chip' : 'latch', (rnd() - 0.5) * 3.9, 2.1 + rnd() * 1.0, 3.21, 0.07, 0.05, 0.02);
    mp.solid('中間背板', 0, 1.88, 3.22, 4.2, 2.72, 0.12);

    /* ---------- 主機板層 ---------- */
    const bd = part('board', [0, 0, 0], [-1.75, MB, 0.35]);
    const tray = (p, y, h) => {
      p.box('steel', 0, y, BZ, 4.3, T, TZ1 - TZ0);
      for (const s of [-1, 1]) p.box('steel', s * 2.145, y + h / 2, BZ, T, h, TZ1 - TZ0);
    };
    tray(bd, 0.52, 0.2);
    bd.box('pcb', 0, MB - 0.012, BZ, BW, 0.018, BD);
    const top = bd.mesh(GEO.plane, 'board'); top.castShadow = false; top.rotation.x = -Math.PI / 2; top.scale.set(BW, BD, 1); top.position.set(0, MB - 0.002, BZ);
    for (const x of [-1.08, 1.08]) { bd.box('steelDark', x, 1.12, TZ0 + 0.01, 0.03, 0.72, T); }
    for (const s of [-1, 1]) bd.box('fin', s * 0.32, MB + 0.13, 0.25, 0.46, 0.26, 0.46);   // PCIe 交換晶片散熱片
    for (let i = 0; i < 8; i++) bd.box('black', (i - 3.5) * 0.5, MB + 0.12, 2.9, 0.36, 0.24, 0.2);

    const CZ = -1.35, CX = [-1.05, 1.05];
    const cp = part('cpu', [0, 0.55, 0], [-1.05, 1.35, CZ]);
    const me = part('memory', [0, 0.32, 0], [-1.85, 0.95, CZ]);
    for (const x of CX) {
      bd.box('black', x, MB + 0.018, CZ, 0.74, 0.036, 0.98); bd.box('gold', x, MB + 0.038, CZ, 0.5, 0.004, 0.66);
      cp.box('pcb', x, MB + 0.05, CZ, 0.56, 0.016, 0.74); cp.box('nickel', x, MB + 0.072, CZ, 0.48, 0.028, 0.64); cp.box('copper', x, MB + 0.105, CZ, 0.74, 0.036, 1.08);
      for (let i = 0; i < 34; i++) cp.box('fin', x + (i / 33 - 0.5) * 0.74, MB + 0.4, CZ, 0.0055, 0.55, 1.08);
      for (const z of [-0.36, -0.12, 0.12, 0.36]) cp.add('cyl', 'copper', x, MB + 0.5, CZ + z, 0.055, 0.77, 0.055, 0, 0, Math.PI / 2);
      cp.solid('CPU 散熱器', x, MB + 0.36, CZ, 0.77, 0.64, 1.08);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const mx = x + s * (0.435 + i * 0.076);
          bd.box('black', mx, MB + 0.035, CZ, 0.05, 0.07, 1.45);
          for (const e of [-1, 1]) bd.box('latch', mx, MB + 0.085, CZ + e * 0.7, 0.036, 0.13, 0.05);
          me.box('pcb', mx, MB + 0.2, CZ, 0.012, 0.3, 1.33); me.box('gold', mx, MB + 0.062, CZ, 0.0125, 0.03, 1.28);
          for (let k = 0; k < 10; k++) for (const f of [-1, 1]) me.box('chip', mx + f * 0.011, MB + 0.215, CZ + (k - 4.5) * 0.127, 0.01, 0.17, 0.09);
        }
        me.solid('記憶體', x + s * 0.701, MB + 0.18, CZ, 0.582, 0.34, 1.45);
      }
    }

    /* 網路：前段兩組各 4 顆網路晶片，後面 4 個光纖接頭，左右各 1 張擴充卡 */
    const nw = part('network', [0, 0.45, 0], [1.05, 1.0, 1.6]);
    for (const s of [-1, 1]) {
      nw.box('pcbDark', s * 1.05, MB + 0.06, 1.65, 1.62, 0.018, 1.0);
      for (let i = 0; i < 4; i++) {
        const x = s * 1.05 + (i - 1.5) * 0.39;
        nw.box('chip', x, MB + 0.085, 1.65, 0.24, 0.03, 0.24); nw.box('fin', x, MB + 0.12, 1.65, 0.35, 0.03, 0.8);
        for (let k = 0; k < 9; k++) nw.box('fin', x + (k - 4) * 0.04, MB + 0.24, 1.65, 0.008, 0.22, 0.8);
      }
      nw.solid('叢集網路卡', s * 1.05, MB + 0.2, 1.65, 1.62, 0.32, 1.0);
      const cx = s * 1.6;
      nw.box('pcb', cx, MB + 0.5, -3.55, 0.92, 0.016, 1.65); nw.box('chip', cx, MB + 0.525, -3.3, 0.34, 0.034, 0.34);
      for (let k = 0; k < 11; k++) nw.box('fin', cx + (k - 5) * 0.05, MB + 0.6, -3.3, 0.01, 0.12, 0.6);
      for (const d of [-0.2, 0.18]) { nw.box('nickel', cx + d, MB + 0.56, -4.15, 0.24, 0.1, 0.5); nw.box('port', cx + d, MB + 0.56, -4.404, 0.19, 0.07, 0.006); }
      nw.box('black', cx - s * 0.5, MB + 0.36, -3.5, 0.04, 0.62, 1.4);
      nw.solid('儲存網路卡', cx, MB + 0.55, -3.55, 0.92, 0.2, 1.65);
    }
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.42;
      nw.box('nickel', x, MB + 0.6, -3.9, 0.36, 0.2, 0.95); nw.box('port', x, MB + 0.6, TZ0 + 0.04, 0.28, 0.13, 0.01);
      const s = i < 2 ? -1 : 1, e = i % 2 ? 0.12 : -0.12;
      const c = new THREE.CatmullRomCurve3([[x, MB + 0.6, -3.42], [x + s * 0.05, MB + 0.68, -2.9], [s * (0.05 + (i % 3 ? 0.06 : 0.16)), MB + 0.74, -2.2], [s * (0.05 + (i % 3 ? 0.06 : 0.16)), MB + 0.74, -0.5], [s * 0.7, MB + 0.45, 0.6], [s * 1.05 + e, MB + 0.16, 1.13]].map((p) => new THREE.Vector3(...p)));
      nw.mesh(new THREE.TubeGeometry(c, 60, 0.035, 8), 'cable');
    }

    /* 管理晶片 */
    const mg = part('mgmt', [0, 0.25, 0], [0.12, MB + 0.12, -2.65]);
    mg.box('secBoard', 0, MB + 0.05, -2.7, 0.86, 0.016, 0.7); mg.box('chip', 0.12, MB + 0.072, -2.65, 0.23, 0.028, 0.23);
    for (const z of [-2.85, -2.55]) mg.box('chip', -0.25, MB + 0.066, z, 0.12, 0.016, 0.08);
    mg.solid('管理模組', 0, MB + 0.07, -2.7, 0.86, 0.08, 0.7);

    /* ---------- GPU 層 ---------- */
    const gb = part('gpuboard', [0, 2.9, 0], [-1.85, GB, -3.4]);
    tray(gb, 1.5, 0.2);
    gb.box('pcb', 0, GB - 0.012, BZ + 0.5, BW, 0.03, BD - 1.0);
    gb.vent(0, 2.5, TZ0, 4.26, 1.98, Math.PI, 0, 0.11, '#a4adb3');
    for (let i = 0; i < 8; i++) gb.box('black', (i - 3.5) * 0.5, GB + 0.14, 2.9, 0.36, 0.26, 0.2);
    for (let i = 0; i < 70; i++) gb.box(i % 2 ? 'chip' : 'latch', (rnd() - 0.5) * 3.9, GB + 0.02, 2.25 + rnd() * 0.4, 0.07, 0.04, 0.05);

    const gp = part('gpu', [0, 3.35, 0], [-1.5, GB + 0.2, 1.25]);
    const gc = part('gpucool', [0, 4.7, 0], [-1.5, 3.3, 1.25]);
    const GX = [-1.5, -0.5, 0.5, 1.5], GZ = [-0.62, 1.2], G0 = GB + 0.09;
    for (const x of GX) for (const z of GZ) {
      for (const dz of [-0.45, 0.45]) gb.box('black', x, GB + 0.035, z + dz, 0.6, 0.07, 0.22);
      gp.box('pcbDark', x, G0, z, 0.86, 0.03, 1.5);
      gp.box('substrate', x, G0 + 0.035, z, 0.58, 0.04, 0.58);
      gp.box('champagne', x, G0 + 0.03, z + 0.33, 0.7, 0.05, 0.04); gp.box('champagne', x, G0 + 0.03, z - 0.33, 0.7, 0.05, 0.04);
      gp.box('die', x, G0 + 0.07, z, 0.27, 0.032, 0.32);
      [[-1, -0.12], [-1, 0], [-1, 0.12], [1, -0.12], [1, 0.12]].forEach(([s, dz]) => gp.box('hbm', x + s * 0.2, G0 + 0.069, z + dz, 0.1, 0.028, 0.105)); // HBM 5 顆
      for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) gp.box('chip', x + (k - 3) * 0.11, G0 + 0.04, z + s * (0.46 + r * 0.13), 0.085, 0.05, 0.1);
      gp.solid('GPU 模組', x, G0 + 0.04, z, 0.86, 0.1, 1.5);
      gc.box('copper', x, G0 + 0.12, z, 0.84, 0.05, 1.5);
      for (let i = 0; i < 30; i++) gc.box('fin', x + (i / 29 - 0.5) * 0.84, G0 + 0.72, z, 0.0065, 1.14, 1.5);
      for (const dz of [-0.5, -0.17, 0.17, 0.5]) for (const y of [0.55, 0.95]) gc.add('cyl', 'copper', x, G0 + y, z + dz, 0.06, 0.86, 0.06, 0, 0, Math.PI / 2);
      gc.box('champagne', x, G0 + 1.31, z, 0.86, 0.025, 1.5);
      gc.solid('GPU 散熱器', x, G0 + 0.71, z, 0.86, 1.23, 1.5);
    }
    const nv = part('nvswitch', [0, 3.35, 0], [1.5, 2.3, -2.3]);
    for (const x of GX) {
      nv.box('substrate', x, GB + 0.03, -2.3, 0.5, 0.05, 0.5); nv.box('nickel', x, GB + 0.07, -2.3, 0.36, 0.035, 0.36);
      nv.box('steelDark', x, GB + 0.11, -2.3, 0.86, 0.04, 1.2);
      for (let i = 0; i < 24; i++) nv.box('fin', x + (i / 23 - 0.5) * 0.84, GB + 0.36, -2.3, 0.0075, 0.46, 1.2);
      nv.solid('NVSwitch', x, GB + 0.3, -2.3, 0.86, 0.6, 1.2);
    }

    for (const k in parts) parts[k].build();

    function setExplode(v) {
      const c = (t) => Math.min(Math.max(t, 0), 1), ease = (t) => t * t * (3 - 2 * t), a = c(v / 100), b = ease(c((v - 100) / 100));
      for (const k in parts) if (k !== 'lid') parts[k].group.position.copy(parts[k].explode).multiplyScalar(b);
      parts.lid.group.position.set(0, ease(a) * 1.8, 0);
      const op = 1 - ease(c((a - 0.35) / 0.65)); parts.lid.group.visible = op > 0.01;
      for (const m in parts.lid.mats) { parts.lid.mats[m].opacity = op; parts.lid.mats[m].depthWrite = op > 0.99; }
    }
    return { root, parts, rotors, setExplode, check: checker(W, H, D, T), size: { W, H, D } };
  }
  window.ServerModels = Object.assign(window.ServerModels || {}, { gpu8: build });
})();
