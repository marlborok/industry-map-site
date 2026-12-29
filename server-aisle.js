/* 導覽用的整個場景，從開場到載板都在這裡，鏡頭不換場。站在機房走道裡（示意）。左排氣冷機櫃、右排整櫃式，正面相對。單位：1 = 100 mm，走道沿 Z 軸往 -Z 延伸。 */
(function () {
  'use strict';
  const SCALE = 0.38, GAP = 9.5, N = 9, PITCH = 6.15, Z0 = 14, T = 3, TRAY_U = 31;   // T：會被拆開的那一座
  function aisle(THREE) {
    const { std, MAT, root, parts, part, canvasTex } = window.ServerKit(THREE, 'aisle', 4, 1);
    Object.assign(MAT, {
      tile: std(0x79838a, 0.1, 0.42), seam: std(0x2c3236, 0.1, 0.8), wall: std(0x262c31, 0.1, 0.8), tray: std(0x6e777e, 0.7, 0.45), fiber: std(0xe0893a, 0.05, 0.5),
      cold: std(0x2f8fe0, 0.1, 0.35), warm: std(0xd9574a, 0.1, 0.35), lamp: std(0xffffff, 0, 0.5, { emissive: 0xeaf4ff, emissiveIntensity: 1.5 }), door: std(0x1a1f23, 0.4, 0.5),
      vent: std(0xffffff, 0.3, 0.6, { map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7f898f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2024'; for (let i = 0; i < 16; i++) for (let k = 0; k < 16; k++) { g.beginPath(); g.arc(8 + i * 16, 8 + k * 16, 4.6, 0, 7); g.fill(); } }) }),
    });
    root.scale.setScalar(SCALE);
    const zEnd = Z0 - N * PITCH, len = 90, zc = Z0 + 24 - len / 2;
    const p = part('room', [0, 0, 0], [0, 0, 0]), near = part('near', [0, 0, 0], [0, 0, 0]);
    p.box('seam', 9, -0.3, zc, 78, 0.4, len); p.box('wall', 48, 16, zc, 0.6, 34, len);
    for (let k = 0; k < 15; k++) for (let i = -5; i < 8; i++) { // 地磚，部分是送冷風的孔磚
      const x = i * 6 + 3, z = Z0 + 21 - k * 6, v = Math.abs(x) < 6 && (k * 3 + i) % 4 === 0;
      p.box(v ? 'vent' : 'tile', x, -0.05, z, 5.92, 0.1, 5.92);
    }
    const rows = [[-1, 'rackair'], [1, 'racknvl']];
    for (const [s, m] of rows) {
      const src = window.ServerModels[m](THREE); src.setExplode(0); src.root.scale.setScalar(1);
      for (let i = 0; i < N; i++) {
        const q = s > 0 && i < T ? near : p, z = Z0 - i * PITCH;
        if (s > 0 && i === T) continue;
        const c = src.root.clone(true); c.position.set(s * (GAP + 6), 0, z); c.rotation.y = -s * Math.PI / 2; q.group.add(c);
        for (let u = 0; u < 38; u++) for (const d of [-1.9, 1.95]) if ((u * 7 + i * 5 + (d > 0 ? 3 : 0)) % 4) q.box((u * 3 + i) % 5 ? 'ledB' : 'ledG', s * (GAP + 0.82), 3.3 + u * 0.4445, z + d, 0.06, 0.1, 0.1);   // 指示燈
      }
      // 上方線槽、光纖、照明
      p.box('tray', s * (GAP + 2), 27.4, zc, 2.8, 0.2, len); for (const d of [-1.3, 1.3]) p.box('tray', s * (GAP + 2) + d, 27.8, zc, 0.12, 0.8, len);
      for (let q = 0; q < 4; q++) p.box('fiber', s * (GAP + 2) + (q - 1.5) * 0.5, 27.7, zc, 0.36, 0.36, len);
    }
    for (const [m, x] of [['cold', GAP + 5.4], ['warm', GAP + 7.4]]) p.add('cyl', m, x, 28, zc, 1.3, len, 1.3, Math.PI / 2);
    for (let i = 0; i < 8; i++) p.box('lamp', 0, 31.8, Z0 + 12 - i * 9, 1.1, 0.16, 6.4);
    p.box('wall', 9, 16, zEnd - 14, 78, 34, 0.6);                    // 盡頭的牆與門
    p.box('door', 0, 11, zEnd - 13.6, 11, 22, 0.3); p.box('seam', 0, 11, zEnd - 13.4, 0.16, 22, 0.1); p.box('lamp', 0, 23.4, zEnd - 13.4, 5, 0.7, 0.1);
    for (const k in parts) parts[k].build();
    root.traverse((o) => { o.castShadow = false; });                   // 影子只算會拆開的那一座，鏡頭移動才順
    // 會拆開的那一座：機櫃是獨立的一份，中間那層換成細緻的托盤
    const rack = window.ServerModels.racknvl(THREE), tray = window.ComputeTray(THREE), RP = rack.parts, zT = Z0 - T * PITCH, ty = 1 + (TRAY_U - 0.5) * 0.4445 - 0.205;
    rack.setExplode(0); rack.root.scale.setScalar(1); rack.root.position.set(GAP + 6, 0, zT); rack.root.rotation.y = -Math.PI / 2; root.add(rack.root);
    RP.coldplate.group.visible = false; tray.root.position.set(0, ty, 0); rack.root.add(tray.root);
    const at = (x, y, z) => new THREE.Vector3(GAP + 6 - z, y, zT + x);   // 機櫃座標 → 走道座標
    const lamp = new THREE.SpotLight(0xfff6ea, 60, 0, 0.62, 0.7, 2); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.004; root.add(lamp, lamp.target);
    function set(v) {
      near.group.position.z = v.near * 20;
      RP.nvswitch.group.position.z = v.sw * 1.7; RP.power.group.position.z = v.pw * 1.5;
      RP.cable.group.position.z = -v.rear * 1.0; RP.busbar.group.position.z = -v.rear * 2.4; RP.manifold.group.position.z = -v.rear * 3.9;
      const L = RP.lid, o = 1 - v.lid; L.group.visible = o > 0.01; for (const m of Object.values(L.mats)) { m.opacity = o; m.depthWrite = o > 0.99; }
      tray.root.position.z = v.tray * 8.4; tray.set(v.lift * 0.95, 1 - v.fade); tray.pkg.setExplode(v.pkg);
    }
    set({ near: 0, sw: 0, pw: 0, rear: 0, lid: 0, tray: 0, lift: 0, fade: 0, pkg: 0 });
    return { root, parts, rotors: [], setExplode() {}, set, at, lamp, trayY: ty, hero: tray.hero, check: () => ({ checked: 0, bad: [] }) };
  }
  window.ServerModels = Object.assign(window.ServerModels || {}, { aisle });
})();
