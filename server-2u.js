/* 2U 機架式伺服器（通用示意，不是特定品牌）
 * 單位：1 = 100 mm。正面朝 +Z，上方為 +Y，機殼底面 y = 0，前後置中在 z = 0。
 * 機殼：寬 440 × 高 88 × 深 750 mm；含機架耳朵寬 482 mm。
 * 用法：const server = ServerModels.general(THREE); scene.add(server.root);
 */
(function () {
  'use strict';

  const W = 4.4, H = 0.88, D = 7.5, T = 0.012; // T = 鈑金厚度
  const BOARD_Y = 0.09;                        // 主機板上表面

  function buildServer(THREE) {
    const BW = 4.26, BZ0 = -3.66, BZ1 = 1.62, BD = BZ1 - BZ0;
    const { rnd, GEO, ventMat, MAT, root, parts, solids, part } = window.ServerKit(THREE, 'server-2u', BW, BD);

    /* ---------- 機殼 ---------- */
    const ch = part('chassis', [0, 0, 0], [-2.2, 0.5, -1.2]);
    ch.box('steel', 0, T / 2, 0, W, T, D);
    for (const s of [-1, 1]) {
      ch.box('steel', s * (W / 2 - T / 2), H / 2, 0, T, H - T, D);
      ch.box('steel', s * (W / 2 - 0.05), H - 0.018, 0, 0.1, T, D);              // 上緣折邊
      ch.box('steelDark', s * 2.305, H / 2, D / 2 - 0.02, 0.21, H, 0.04);         // 機架耳朵
      ch.box('grip', s * 2.305, H / 2, D / 2 + 0.16, 0.05, 0.6, 0.05);            // 把手
      for (const y of [0.16, 0.72]) ch.box('grip', s * 2.305, y, D / 2 + 0.08, 0.05, 0.05, 0.16);
      for (let i = 0; i < 5; i++) ch.add('cyl', 'steelDark', s * (W / 2 + 0.004), 0.44, -3 + i * 1.5, 0.07, 0.012, 0.07, 0, 0, Math.PI / 2);
    }
    ch.box('ledB', -2.36, 0.44, D / 2 + 0.003, 0.03, 0.03, 0.012);
    ch.box('ledG', 2.36, 0.44, D / 2 + 0.003, 0.03, 0.03, 0.012);
    // 後面板：左邊擴充卡擋板、中間散熱孔與接孔、右邊電源開口
    const RZ = -D / 2 + T / 2;
    ch.box('steel', -0.27, H / 2, RZ, 0.05, H - 0.03, T);
    ch.box('steel', 1.36, H / 2, RZ, 0.05, H - 0.03, T);
    ch.box('steel', -1.22, H - 0.04, RZ, 1.86, 0.06, T);
    ch.box('steel', -1.22, 0.09, RZ, 1.86, 0.15, T);
    ch.box('steel', 0.545, 0.045, RZ, 1.6, 0.06, T);
    ch.vent(0.545, 0.645, RZ, 1.58, 0.42, Math.PI);
    // 正面框：補滿硬碟四周，不透光
    ch.box('steelDark', 0, 0.845, 3.68, W - 2 * T, 0.05, 0.1);
    ch.box('steelDark', 0, 0.034, 3.68, W - 2 * T, 0.044, 0.1);
    for (const s of [-1, 1]) ch.box('steelDark', s * 2.146, H / 2, 3.68, 0.084, H - 2 * T, 0.1);
    // 硬碟區與風扇區之間的橫樑
    ch.box('steelDark', 0, H - 0.03, 2.5, W - 2 * T - 0.16, 0.03, 0.1);

    /* ---------- 上蓋 ---------- */
    const lid = part('lid', [0, 2.6, 0], [0, H, -0.6]);
    lid.box('lid', 0, H - T / 2 + 0.004, -0.55, W - 0.01, T, D - 1.1);
    lid.box('lid', 0, H - T / 2 + 0.004, 3.2, W - 0.01, T, 1.07);
    lid.box('lidMark', 0, H + 0.008, 1.1, 0.95, 0.012, 0.36);
    lid.box('lidMark', 0, H + 0.02, 1.2, 0.8, 0.014, 0.08);
    for (const x of [-1.5, 1.5]) lid.box('lidMark', x, H + 0.005, -0.9, 0.05, 0.004, 3.6);

    /* ---------- 前置硬碟：24 顆 2.5 吋 ---------- */
    const dr = part('drives', [0, 0, 1.9], [-1.3, 0.62, 3.75]);
    const N = 24, DP = 0.1755, DX0 = -(N - 1) / 2 * DP;
    const faceVent = ventMat(0.12, 0.5, 0.03, '#2d3338');
    for (let i = 0; i < N; i++) {
      const x = DX0 + i * DP;
      dr.box('steelDark', x, 0.44, 3.17, 0.15, 0.7, 1.0);                         // 硬碟本體
      dr.box('plastic', x, 0.44, 3.705, 0.17, 0.76, 0.05);                       // 托盤面板
      dr.box('fin', x, 0.7905, 3.12, 0.1, 0.002, 0.62);                            // 標籤
      dr.box('chip', x, 0.792, 3.3, 0.08, 0.002, 0.12);
      dr.box('grip', x, 0.43, 3.742, 0.035, 0.52, 0.026);                         // 拉柄
      dr.box('latch', x, 0.735, 3.738, 0.09, 0.05, 0.02);                         // 卡榫
      dr.box('ledG', x - 0.035, 0.115, 3.733, 0.02, 0.02, 0.008);
      if (i % 3 !== 1) dr.box('ledB', x + 0.035, 0.115, 3.733, 0.02, 0.02, 0.008);
    }
    dr.mats.faceVent = faceVent;
    const fv = new THREE.InstancedMesh(GEO.plane, faceVent, N);
    for (let i = 0; i < N; i++) fv.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(DX0 + i * DP, 0.43, 3.7315), new THREE.Quaternion(), new THREE.Vector3(0.13, 0.52, 1)));
    dr.group.add(fv);
    dr.box('pcb', 0, 0.44, 2.6, 4.2, 0.68, 0.03);                                 // 背板
    for (let i = 0; i < N; i++) dr.box('black', DX0 + i * DP, 0.36, 2.635, 0.07, 0.38, 0.05);
    dr.solid('硬碟', 0, 0.44, 3.19, 4.2, 0.76, 1.08).solid('背板', 0, 0.44, 2.6, 4.2, 0.68, 0.03);

    /* ---------- 風扇：6 顆 ---------- */
    const fa = part('fans', [0, 1.55, 0.35], [-1.0, 0.74, 2.05]);
    const FS = 0.655, FY = 0.05 + FS / 2, FZ = 2.05, FD = 0.38, rotors = [];
    const fs = new THREE.Shape(); const q = FS / 2;
    fs.moveTo(-q, -q); fs.lineTo(q, -q); fs.lineTo(q, q); fs.lineTo(-q, q); fs.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.3, 0, Math.PI * 2, true); fs.holes.push(hole);
    const frameGeo = new THREE.ExtrudeGeometry(fs, { depth: FD, bevelEnabled: false, curveSegments: 40 }); frameGeo.translate(0, 0, -FD / 2);
    const bs = new THREE.Shape(); // 單片扇葉
    bs.moveTo(0.1, -0.05); bs.quadraticCurveTo(0.2, -0.1, 0.285, -0.075); bs.quadraticCurveTo(0.3, 0.02, 0.27, 0.1); bs.quadraticCurveTo(0.2, 0.05, 0.1, 0.05); bs.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bs, { depth: 0.014, bevelEnabled: false, curveSegments: 10 });
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.672;
      const f = fa.mesh(frameGeo, 'plastic'); f.position.set(x, FY, FZ);
      const r = new THREE.Group(); r.position.set(x, FY, FZ); fa.group.add(r); rotors.push(r);
      const hub = new THREE.Mesh(GEO.cyl, fa.mats.blade || (fa.mats.blade = MAT.blade.clone())); hub.rotation.x = Math.PI / 2; hub.scale.set(0.23, 0.3, 0.23); r.add(hub);
      const im = new THREE.InstancedMesh(bladeGeo, fa.mats.blade, 7), o = new THREE.Object3D();
      for (let b = 0; b < 7; b++) {
        const a = b / 7 * Math.PI * 2;
        o.matrix.makeRotationZ(a).multiply(new THREE.Matrix4().makeRotationX(0.75)); im.setMatrixAt(b, o.matrix);
      }
      r.add(im);
      for (const s of [-1, 1]) { // 前後護網支架
        for (let k = 0; k < 3; k++) fa.add('box', 'steelDark', x, FY, FZ + s * (FD / 2 + 0.004), 0.62, 0.012, 0.008, 0, 0, k * Math.PI / 3);
        fa.add('cyl', 'steelDark', x, FY, FZ + s * (FD / 2 + 0.004), 0.24, 0.01, 0.24, Math.PI / 2);
      }
      fa.box('grip', x, FY + FS / 2 + 0.02, FZ, 0.3, 0.04, 0.1);                  // 提把
      fa.solid('風扇' + (i + 1), x, FY + 0.01, FZ, FS, FS + 0.04, FD + 0.02);
    }

    /* ---------- 主機板 ---------- */
    const bd = part('board', [0, 0, 0], [-1.5, 0.12, -1.3]);
    bd.box('pcb', 0, BOARD_Y - 0.012, (BZ0 + BZ1) / 2, BW, 0.018, BD);
    const top = bd.mesh(GEO.plane, 'board'); top.castShadow = false;
    top.rotation.x = -Math.PI / 2; top.scale.set(BW, BD, 1); top.position.set(0, BOARD_Y - 0.002, (BZ0 + BZ1) / 2);
    for (const x of [-2.0, -0.02, 2.0]) for (const z of [1.5, -0.95, -1.75]) {
      bd.add('cyl', 'nickel', x, BOARD_Y + 0.008, z, 0.075, 0.018, 0.075);
      bd.add('cyl', 'steelDark', x, 0.045, z, 0.06, 0.065, 0.06);
    }

    /* ---------- 處理器與散熱器：2 組 ---------- */
    const cp = part('cpu', [0, 1.15, 0], [-1.05, 0.78, 0.3]);
    const CZ = 0.3, CX = [-1.05, 1.05];
    for (const x of CX) {
      bd.box('black', x, BOARD_Y + 0.018, CZ, 0.74, 0.036, 0.98);                 // 插槽留在主機板上
      bd.box('gold', x, BOARD_Y + 0.038, CZ, 0.5, 0.004, 0.66);
      cp.box('pcb', x, BOARD_Y + 0.05, CZ, 0.56, 0.016, 0.74);
      cp.box('nickel', x, BOARD_Y + 0.072, CZ, 0.48, 0.028, 0.64);
      cp.box('copper', x, BOARD_Y + 0.105, CZ, 0.74, 0.036, 1.08);
      const n = 34, y0 = BOARD_Y + 0.123, fh = 0.54;
      for (let i = 0; i < n; i++) cp.box('fin', x + (i / (n - 1) - 0.5) * 0.74, y0 + fh / 2, CZ, 0.0055, fh, 1.08);
      for (const hz of [-0.36, -0.12, 0.12, 0.36]) cp.add('cyl', 'copper', x, y0 + 0.38, CZ + hz, 0.055, 0.77, 0.055, 0, 0, Math.PI / 2);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) cp.add('hex', 'steelDark', x + sx * 0.31, BOARD_Y + 0.13, CZ + sz * 0.49, 0.06, 0.05, 0.06);
      cp.solid('散熱器', x, 0.425, CZ, 0.77, 0.66, 1.08);
    }

    /* ---------- 記憶體：32 條，分在兩顆處理器的左右 ---------- */
    const me = part('memory', [0, 0.75, 0], [0, 0.45, 0.3]);
    const MP = 0.076;
    for (const cx of CX) for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const x = cx + s * (0.435 + i * MP);
        bd.box('black', x, BOARD_Y + 0.035, CZ, 0.05, 0.07, 1.45);
        for (const e of [-1, 1]) bd.box('latch', x, BOARD_Y + 0.085, CZ + e * 0.7, 0.036, 0.13, 0.05);
        me.box('pcb', x, BOARD_Y + 0.2, CZ, 0.012, 0.3, 1.33);
        me.box('gold', x, BOARD_Y + 0.062, CZ, 0.0125, 0.03, 1.28);
        for (let k = 0; k < 10; k++) for (const f of [-1, 1])
          me.box('chip', x + f * 0.011, BOARD_Y + 0.215, CZ + (k - 4.5) * 0.127, 0.01, 0.17, 0.09);
      }
      me.solid('記憶體', cx + s * (0.435 + 3.5 * MP), 0.27, CZ, 7 * MP + 0.05, 0.36, 1.45);
    }

    /* ---------- 擴充卡：左後方兩張 ---------- */
    const pc = part('network', [-1.5, 0.85, -0.3], [-1.5, 0.78, -2.6]);
    pc.box('pcb', -0.42, 0.43, -2.65, 0.02, 0.6, 1.7);                            // 轉接卡
    pc.box('steelDark', -0.385, 0.43, -2.65, 0.012, 0.64, 1.74);
    [0.3, 0.62].forEach((y, i) => {
      pc.box('black', -0.475, y, -2.7, 0.09, 0.07, 0.9);
      pc.box(i ? 'pcbDark' : 'pcb', -1.2, y, -2.75, 1.4, 0.016, 1.68);
      pc.box('gold', -0.515, y, -2.7, 0.05, 0.0175, 0.84);
      pc.box('steel', -1.22, y + 0.02, RZ, 1.84, 0.29, T);                          // 擋板
      pc.box('chip', -1.2, y + 0.022, -2.55, 0.42, 0.028, 0.42);
      if (i) for (let k = 0; k < 15; k++) pc.box('fin', -1.2 + (k - 7) * 0.044, y + 0.1, -2.55, 0.01, 0.13, 0.66);
      if (i) pc.box('fin', -1.2, y + 0.042, -2.55, 0.66, 0.014, 0.66);
      for (const px of [-1.62, -1.28]) {                                          // 光纖網路埠
        pc.box('nickel', px, y + 0.055, -3.46, 0.21, 0.095, 0.56);
        pc.box('port', px, y + 0.055, RZ - 0.007, 0.17, 0.065, 0.006);
      }
      for (let k = 0; k < 12; k++) pc.box('chip', -1.8 + rnd() * 0.35, y + 0.014, -3.0 + rnd() * 0.9, 0.05, 0.014, 0.06);
      pc.solid('擴充卡' + (i + 1), -1.2, y + (i ? 0.08 : 0.045), -2.76, 1.4, i ? 0.17 : 0.12, 1.7);
    });
    pc.solid('轉接卡', -0.4, 0.43, -2.65, 0.05, 0.64, 1.74);

    /* ---------- 電源：右後方兩顆，上下疊 ---------- */
    const ps = part('psu', [1.5, 0.45, -0.6], [1.78, 0.84, -2.8]);
    for (const y of [0.225 + 0.02, 0.645]) {
      ps.box('steel', 1.78, y, -2.8, 0.74, 0.385, 1.86);
      ps.vent(1.64, y, -3.7385, 0.42, 0.33, Math.PI, 0, 0.04);
      ps.box('black', 1.64, y, -3.732, 0.42, 0.33, 0.004);
      ps.box('port', 1.98, y + 0.03, -3.738, 0.2, 0.16, 0.016);                    // 電源插座
      ps.box('grip', 1.78, y - 0.175, -3.80, 0.5, 0.025, 0.1);
      ps.box('ledG', 1.98, y - 0.11, -3.736, 0.03, 0.03, 0.012);
      ps.box('gold', 1.78, y, -1.84, 0.5, 0.012, 0.09);
      ps.solid('電源', 1.78, y, -2.8, 0.74, 0.385, 1.86);
    }

    /* ---------- 管理模組 ---------- */
    const se = part('mgmt', [0, 1.0, -0.9], [1.0, 0.2, -3.25]);
    const SY = 0.15;
    se.box('pcbDark', 0.53, SY, -3.1, 1.2, 0.016, 1.2);
    se.box('gold', 0.53, SY, -2.48, 0.9, 0.0165, 0.05);
    bd.box('black', 0.53, 0.125, -2.42, 1.0, 0.07, 0.09);
    const secTop = SY + 0.008;
    se.box('chip', 0.8, secTop + 0.012, -2.95, 0.23, 0.024, 0.23);                 // 管理晶片 BMC
    se.box('chip', 0.42, secTop + 0.012, -2.95, 0.15, 0.024, 0.15);             // 安全晶片／信任根
    se.box('chip', 0.16, secTop + 0.01, -2.85, 0.08, 0.02, 0.06).box('chip', 0.16, secTop + 0.01, -3.0, 0.08, 0.02, 0.06); // 韌體快閃記憶體
    se.box('chip', 0.8, secTop + 0.01, -2.7, 0.14, 0.02, 0.09);
    for (const [cx, w] of [[0.8, 0.23], [0.42, 0.15]]) for (let k = 0; k < 7; k++) for (const s of [-1, 1])
      se.box('latch', cx + (k - 3) * w / 6.2, secTop + 0.005, -2.95 + s * (w / 2 + 0.045), 0.014, 0.01, 0.024);
    se.add('cyl', 'nickel', 1.02, secTop + 0.016, -2.68, 0.16, 0.03, 0.16);
    [[0.12, 0.17, 0.14], [0.36, 0.15, 0.07], [0.6, 0.15, 0.07], [0.87, 0.2, 0.1]].forEach(([x, w, h], i) => {
      se.box(i === 3 ? 'plastic' : 'nickel', x, secTop + h / 2, -3.6, w, h, 0.26);
      se.box('port', x, secTop + h / 2, RZ - 0.007, w * 0.8, h * 0.72, 0.006);
    });
    se.box('steel', 0.545, 0.255, RZ + 0.004, 1.56, 0.34, 0.006);
    se.solid('安全模組', 0.53, 0.2, -3.1, 1.2, 0.12, 1.2);

    /* ---------- 線材：從背板沿兩側走到主機板 ---------- */
    const ca = part('cables', [0, 0.35, 0], [-2.11, 0.42, 1.7]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const y = 0.2 + i * 0.1, x = s * 2.11;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 2.0, y, 2.57), new THREE.Vector3(x - s * 0.02, y, 2.45), new THREE.Vector3(x, y, 2.25), new THREE.Vector3(x, y, 1.75),
        new THREE.Vector3(x - s * 0.01, y - 0.02, 1.5), new THREE.Vector3(s * (2.02 - i * 0.09), 0.19 + i * 0.03, 1.3), new THREE.Vector3(s * (1.98 - i * 0.1), BOARD_Y + 0.07, 1.24),
      ]);
      ca.mesh(new THREE.TubeGeometry(curve, 48, 0.022, 8), 'cable');
      ca.box('black', s * (1.98 - i * 0.1), BOARD_Y + 0.04, 1.24, 0.075, 0.08, 0.16);
    }

    /* ---------- 主機板小零件：避開已經有東西的地方 ---------- */
    const keep = [[0, 0.3, 4.3, 1.62], [-1.95, 1.3, 0.75, 0.5], [1.95, 1.3, 0.75, 0.5], [0.53, -3.08, 1.35, 1.4], [1.78, -2.8, 0.86, 2.0], [-0.42, -2.65, 0.14, 1.9]];
    for (const x of [-2.0, -0.02, 2.0]) for (const z of [1.5, -0.95, -1.75]) keep.push([x, z, 0.12, 0.12]);
    const free = (x, z, w, d) => Math.abs(x) + w / 2 < BW / 2 - 0.03 && z - d / 2 > BZ0 + 0.05 && z + d / 2 < BZ1 - 0.04
      && keep.every(([kx, kz, kw, kd]) => Math.abs(x - kx) > (w + kw) / 2 || Math.abs(z - kz) > (d + kd) / 2);
    function place(count, w, d, fn) {
      for (let i = 0, t = 0; i < count && t < count * 40; t++) {
        const x = (rnd() - 0.5) * BW, z = BZ0 + rnd() * BD;
        if (!free(x, z, w + 0.02, d + 0.02)) continue;
        keep.push([x, z, w + 0.015, d + 0.015]); fn(x, z); i++;
      }
    }
    for (const x of CX) for (const z of [-0.72, 1.28]) for (let k = 0; k < 8; k++) { // 處理器供電
      const px = x + (k - 3.5) * 0.115; if (!free(px, z, 0.1, 0.1)) continue;
      bd.box('chip', px, BOARD_Y + 0.035, z, 0.09, 0.07, 0.09); keep.push([px, z, 0.11, 0.11]);
    }
    place(6, 0.24, 0.24, (x, z) => bd.box('chip', x, BOARD_Y + 0.012, z, 0.22, 0.024, 0.22));
    place(4, 0.12, 0.62, (x, z) => bd.box('black', x, BOARD_Y + 0.04, z, 0.08, 0.08, 0.6));
    place(46, 0.07, 0.07, (x, z) => { bd.add('cyl', 'black', x, BOARD_Y + 0.045, z, 0.06, 0.09, 0.06); bd.add('cyl', 'nickel', x, BOARD_Y + 0.091, z, 0.052, 0.003, 0.052); });
    place(50, 0.09, 0.07, (x, z) => bd.box('chip', x, BOARD_Y + 0.009, z, 0.08, 0.018, 0.05));
    place(260, 0.035, 0.022, (x, z) => bd.box(rnd() > 0.5 ? 'latch' : 'chip', x, BOARD_Y + 0.005, z, 0.026, 0.01, 0.013));

    for (const k in parts) parts[k].build();

    /* ---------- 拆解：0＝組裝，100＝開蓋，200＝全部拆開 ---------- */
    function setExplode(v) {
      const a = Math.min(Math.max(v / 100, 0), 1), b = Math.min(Math.max((v - 100) / 100, 0), 1);
      const ease = (t) => t * t * (3 - 2 * t);
      for (const k in parts) if (k !== 'lid') parts[k].group.position.copy(parts[k].explode).multiplyScalar(ease(b));
      parts.lid.group.position.set(0, ease(a) * 1.8, 0);
      const op = 1 - ease(Math.max(0, (a - 0.35) / 0.65));
      parts.lid.group.visible = op > 0.01;
      for (const m in parts.lid.mats) { parts.lid.mats[m].opacity = op; parts.lid.mats[m].depthWrite = op > 0.99; }
    }

    /* ---------- 自我檢查：重疊、超出機殼 ---------- */
    function check(tol = 0.004) {
      const bad = [], lim = { min: [-W / 2 + T, T, -D / 2], max: [W / 2 - T, H - T, D / 2] };
      solids.forEach((a, i) => {
        for (let k = 0; k < 3; k++) if (a.min[k] < lim.min[k] - tol || a.max[k] > lim.max[k] + tol) bad.push(`${a.name} 超出機殼（${'xyz'[k]}）`);
        for (const b of solids.slice(i + 1)) if ([0, 1, 2].every((k) => a.min[k] < b.max[k] - tol && b.min[k] < a.max[k] - tol)) bad.push(`${a.name} 和 ${b.name} 重疊`);
      });
      return { checked: solids.length, bad };
    }

    return { root, parts, rotors, setExplode, check, size: { W, H, D } };
  }

  window.ServerModels = Object.assign(window.ServerModels || {}, { general: buildServer });
})();
