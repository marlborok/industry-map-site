/* 資料中心一角（示意）：兩排機櫃背對背，中間是熱通道；液冷主機、空調與電力設備在旁邊。數量與距離是示意。
 * 單位：1 = 100 mm，整體再縮小顯示。0＝原樣，100＝升起隔間，200＝再升起水管。 */
(function () {
  'use strict';
  const SCALE = 0.085, RH = 23, ZC = 13, X = (i) => (i - 5) * 6.2;
  function dc(THREE) {
    const { std, MAT, root, parts, part } = window.ServerKit(THREE, 'data-center', 4, 1);
    Object.assign(MAT, {
      floor: std(0x555d63, 0.1, 0.8), line: std(0x3d4449, 0.1, 0.8), body: std(0x23282d, 0.45, 0.5), champagne: std(0x8a754d, 0.45, 0.5), white: std(0xaab2b7, 0.2, 0.55),
      cold: std(0x2f8fe0, 0.1, 0.4), warm: std(0xd9574a, 0.1, 0.4), glass: std(0x9fc4d8, 0.1, 0.25, { transparent: true, opacity: 0.28, depthWrite: false }), tray: std(0x8b949b, 0.7, 0.45), yellow: std(0xd8a43a, 0.1, 0.6),
    });
    root.scale.setScalar(SCALE);
    const fl = part('floor', [0, 0, 0], [0, 0, 0]);
    fl.box('floor', 4, -0.4, -4, 104, 0.8, 84);
    for (let i = 0; i <= 17; i++) fl.box('line', -48 + i * 6.1, 0.02, -4, 0.12, 0.04, 84);
    for (let i = 0; i <= 13; i++) fl.box('line', 4, 0.02, -46 + i * 6.4, 104, 0.04, 0.12);
    const air = part('air', [0, 0, 0], [X(1.5), RH + 1.5, ZC]), net = part('network', [0, 0, 0], [X(4.5), RH + 1.5, ZC]), nvl = part('nvl', [0, 0, 0], [X(7.5), RH + 1.5, ZC]);
    const cdu = part('cdu', [0, 0, 0], [X(10), RH - 1, ZC + 6]), pipes = part('pipes', [0, 9, 0], [X(8.4), 30.5, ZC]), aisle = part('aisle', [0, 13, 0], [X(3), RH + 2.8, 0]);
    for (const s of [1, -1]) {
      const zc = s * ZC, f = zc + s * 6.02;                           // 正面朝外
      for (let i = 0; i < 11; i++) {
        const x = X(i), p = i < 4 ? air : i < 6 ? net : i < 10 ? nvl : cdu;
        p.box(p === cdu ? 'white' : 'body', x, RH / 2, zc, 5.9, RH, 12);
        if (p === air) for (const u of [3, 11, 24, 32]) {
          const y = 1 + (u + 3) * 0.4445;
          p.box('black', x, y, f, 4.5, 3.4, 0.1);
          for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) p.box('champagne', x + (c - 1.5) * 1.05, y - 0.9 + r * 1.0, f + s * 0.08, 0.16, 0.85, 0.08);
        }
        if (p === net) {
          for (let u = 0; u < 12; u++) { p.box('tray', x, 14 + u * 0.55, f, 4.4, 0.4, 0.1); p.box('port', x, 14 + u * 0.55, f + s * 0.06, 3.8, 0.2, 0.04); p.box(u % 2 ? 'ledG' : 'ledB', x + 2.05, 14 + u * 0.55, f + s * 0.07, 0.14, 0.14, 0.04); }
          for (let u = 0; u < 6; u++) { p.box('steelDark', x, 3 + u * 1.2, f, 4.4, 1.0, 0.1); for (let c = 0; c < 8; c++) p.box('port', x + (c - 3.5) * 0.5, 3 + u * 1.2, f + s * 0.06, 0.4, 0.7, 0.04); }
        }
        if (p === nvl) {
          for (let u = 0; u < 37; u++) { const pw = u < 4 || u >= 31 && u < 35, sw = u >= 12 && u < 21, y = 3.3 + u * 0.4445; p.box(pw ? 'black' : sw ? 'steelDark' : 'champagne', x, y, f, 4.5, 0.36, 0.1); if (!pw) p.box('port', x - 0.6, y, f + s * 0.06, 2.6, 0.12, 0.04); else for (let c = 0; c < 6; c++) p.box('grip', x + (c - 2.5) * 0.68, y, f + s * 0.06, 0.3, 0.24, 0.04); }
        }
        if (p === cdu) {
          p.box('steelDark', x, 9.5, f, 5.0, 16, 0.1); for (let u = 0; u < 13; u++) p.box('body', x, 3 + u * 1.05, f + s * 0.06, 4.6, 0.3, 0.06);
          p.box('port', x, 19.6, f, 2.6, 1.7, 0.14); p.box('ledB', x, 19.6, f + s * 0.06, 2.2, 1.3, 0.06);
        }
      }
      // 上方線槽與光纖
      net.box('tray', X(4.5), 25.2, zc + s * 3.6, 66, 0.25, 2.6); for (let q = 0; q < 4; q++) net.box('yellow', X(4.5), 25.5, zc + s * (2.8 + q * 0.5), 65, 0.3, 0.3);
      for (const i of [4, 5]) net.box('yellow', X(i), 24.2, zc + s * 3.6, 1.4, 2.2, 0.5);
      // 冷卻水管：液冷主機 → 各整櫃式機櫃；另一段接到大樓的水
      for (const [m, dz, y] of [['cold', -2.2, 27.4], ['warm', -4.0, 27.4]]) {
        const z = zc + s * dz;
        pipes.add('cyl', m, (X(6) + X(10)) / 2, y, z, 0.9, X(10) - X(6), 0.9, 0, 0, Math.PI / 2);
        for (let i = 6; i <= 10; i++) pipes.add('cyl', m, X(i) + (m === 'cold' ? -0.9 : 0.9), 25.1, z, 0.6, 4.6, 0.6);
        pipes.add('cyl', m, (X(10) + 41) / 2, y + 1.6, z, 1.2, 41 - X(10), 1.2, 0, 0, Math.PI / 2); pipes.add('cyl', m, X(10) + (m === 'cold' ? -0.9 : 0.9), 28.2, z, 0.9, 1.7, 0.9);
      }
    }
    // 熱通道隔間
    const w = X(10) - X(0) + 6;
    aisle.box('glass', 0, RH + 1.4, 0, w, 0.15, 14.4);
    for (const x of [-1, 1]) aisle.box('glass', x * w / 2, (RH + 1.4) / 2, 0, 0.15, RH + 1.4, 13.6);
    for (const z of [-1, 1]) aisle.box('tray', 0, RH + 1.4, z * 7.1, w, 0.35, 0.3);
    for (let i = 0; i < 9; i++) aisle.box('tray', (i - 4) * w / 8, RH + 1.4, 0, 0.25, 0.3, 14.2);
    // 空調：右側牆
    const cr = part('crah', [5, 0, 0], [47, 21, 24]);
    for (let i = 0; i < 4; i++) {
      const z = -21 + i * 14; cr.box('white', 47, 9.8, z, 8, 19.6, 12);
      for (let q = 0; q < 2; q++) { cr.box('steelDark', 42.95, 6.2, z + (q - 0.5) * 5.6, 0.1, 9, 5.0); cr.add('cyl', 'black', 47, 19.65, z + (q - 0.5) * 5.6, 4.6, 0.1, 4.6); for (let k = 0; k < 9; k++) cr.box('white', 42.88, 2.4 + k * 0.95, z + (q - 0.5) * 5.6, 0.08, 0.3, 4.8); }
      cr.box('ledB', 42.9, 15, z, 0.1, 1.2, 2.2);
    }
    // 不斷電系統與配電：後牆
    const pw = part('power', [0, 0, -6], [-26, 22.5, -37]);
    for (let i = 0; i < 9; i++) {
      const x = -34 + i * 8, bat = i % 3 !== 2; pw.box('white', x, 10.5, -39, 7.6, 21, 9);
      pw.box('steelDark', x, bat ? 7 : 11, -34.45, 6.4, bat ? 10 : 14, 0.1); pw.box('port', x, 17.6, -34.45, 2.4, 1.4, 0.14); pw.box('ledG', x + 2.4, 17.6, -34.42, 0.5, 0.5, 0.12);
      for (let k = 0; k < 7; k++) pw.box('white', x, 3.4 + k * 1.2, -34.38, 6, 0.22, 0.08);
    }
    pw.box('tray', -2, 24, -36, 72, 0.4, 2.4);
    for (const x of [-20, 20]) pw.box('tray', x, 24.2, -26, 1.6, 0.4, 20);
    for (const k in parts) parts[k].build();
    const e = (t) => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
    function setExplode(v) {
      const a = e(v / 100), b = e((v - 100) / 100);
      for (const k in parts) parts[k].group.position.copy(parts[k].explode).multiplyScalar(k === 'aisle' ? a : b);
      if (b) parts.aisle.group.position.y += b * 6;
    }
    return { root, parts, rotors: [], setExplode, check: () => ({ checked: 0, bad: [] }) };
  }
  window.ServerModels = Object.assign(window.ServerModels || {}, { dc });
})();
