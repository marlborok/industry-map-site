/* 兩台伺服器共用的工具：形狀、材質、分組。單位：1 = 100 mm，正面朝 +Z，上方 +Y。 */
(function () {
  'use strict';
  window.ServerKit = function (THREE, name, BW, BD) {
    /* ---------- 工具 ---------- */
    let seed = 20261229;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const GEO = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      hex: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
      plane: new THREE.PlaneGeometry(1, 1),
    };

    function canvasTex(w, h, draw, srgb = true) {
      const c = document.createElement('canvas');
      c.width = Math.round(w); c.height = Math.round(h);
      draw(c.getContext('2d'), c.width, c.height);
      const t = new THREE.CanvasTexture(c);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    }

    // 蜂巢散熱孔：孔洞是透明的
    function ventMat(w, h, pitch = 0.045, color = '#59626a') {
      const k = 420;
      const map = canvasTex(w * k, h * k, (g, cw, ch) => {
        g.fillStyle = color; g.fillRect(0, 0, cw, ch);
        g.globalCompositeOperation = 'destination-out';
        const p = pitch * k, r = p * 0.43, m = p * 0.7;
        for (let j = 0, y = m; y < ch - m * 0.8; j++, y += p * 0.866)
          for (let x = m + (j % 2 ? p / 2 : 0); x < cw - m * 0.8; x += p) {
            g.beginPath();
            for (let a = 0; a < 6; a++) g.lineTo(x + r * Math.sin(a * Math.PI / 3), y + r * Math.cos(a * Math.PI / 3));
            g.fill();
          }
      });
      return new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, metalness: 0.7, roughness: 0.45, side: THREE.DoubleSide });
    }

    const std = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

    // 主機板走線
    const boardMap = canvasTex(1700, 1700 * BD / BW, (g, w, h) => {
      g.fillStyle = '#0c3b30'; g.fillRect(0, 0, w, h);
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < 150; i++) {
        const n = 3 + (rnd() * 7 | 0), x = rnd() * w, y = rnd() * h, l1 = 60 + rnd() * 260, l2 = 40 + rnd() * 200;
        const vert = rnd() > 0.4, s = rnd() > 0.5 ? 1 : -1;
        g.strokeStyle = `rgba(70,150,118,${0.18 + rnd() * 0.25})`; g.lineWidth = 2;
        for (let k = 0; k < n; k++) {
          const o = k * 6; g.beginPath();
          if (vert) { g.moveTo(x + o, y); g.lineTo(x + o, y + l1); g.lineTo(x + o + 40 * s, y + l1 + 40); g.lineTo(x + o + 40 * s, y + l1 + l2); }
          else { g.moveTo(x, y + o); g.lineTo(x + l1, y + o); g.lineTo(x + l1 + 40, y + o + 40 * s); g.lineTo(x + l1 + l2, y + o + 40 * s); }
          g.stroke();
        }
      }
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(190,176,116,${0.2 + rnd() * 0.35})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1.3 + rnd() * 1.6, 0, 7); g.fill(); }
    });

    const MAT = {
      steel: std(0x747d84, 0.88, 0.4),
      steelDark: std(0x3f464c, 0.78, 0.46),
      lid: std(0x7d868d, 0.8, 0.4, { transparent: true }),
      lidMark: std(0x6f787f, 0.7, 0.5, { transparent: true }),
      black: std(0x171a1d, 0.15, 0.62),
      plastic: std(0x2a2f34, 0.05, 0.55),
      grip: std(0x3d454c, 0.1, 0.5),
      board: std(0xffffff, 0.1, 0.62, { map: boardMap }),
      pcb: std(0x0e4436, 0.1, 0.55),
      pcbDark: std(0x152a3a, 0.1, 0.55),
      chip: std(0x1a1d20, 0.1, 0.5),
      fin: std(0x8b949b, 0.92, 0.36),
      nickel: std(0xb9bfc4, 0.95, 0.24),
      copper: std(0xc07a45, 0.95, 0.3),
      gold: std(0xd6b45c, 0.95, 0.32),
      port: std(0x07090a, 0.1, 0.8),
      blade: std(0x20252a, 0.05, 0.42),
      cable: std(0x33536b, 0.0, 0.6),
      latch: std(0xb9b7ae, 0.0, 0.55),
      ledG: std(0x0b3b22, 0, 0.4, { emissive: 0x3dff9a, emissiveIntensity: 1.6 }),
      ledB: std(0x0b2c3b, 0, 0.4, { emissive: 0x4ac3ff, emissiveIntensity: 1.6 }),
      secBoard: std(0x123f4a, 0.1, 0.5),
      secChip: std(0x12343c, 0.25, 0.35, { emissive: 0x16c7d9, emissiveIntensity: 0.55 }),
    };

    /* ---------- 部件：同形狀、同材質的東西合成一個 InstancedMesh ---------- */
    const root = new THREE.Group(); root.name = name;
    const parts = {}, solids = [];
    const tmpE = new THREE.Euler(), tmpQ = new THREE.Quaternion();

    function part(key, explode, anchor) {
      const group = new THREE.Group(); group.name = key; root.add(group);
      const batches = new Map(), mats = {};
      const matOf = (m) => {              // 每個部件各拿一份材質，才能單獨變暗
        if (typeof m !== 'string') return m;
        return mats[m] || (mats[m] = MAT[m].clone());
      };
      const p = {
        key, group, mats, explode: new THREE.Vector3(...explode), anchor: new THREE.Vector3(...anchor),
        add(geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
          const id = geo + '|' + mat;
          if (!batches.has(id)) batches.set(id, []);
          batches.get(id).push(new THREE.Matrix4().compose(
            new THREE.Vector3(x, y, z), tmpQ.setFromEuler(tmpE.set(rx, ry, rz)).clone(), new THREE.Vector3(sx, sy, sz)));
          return p;
        },
        box(mat, x, y, z, w, h, d) { return p.add('box', mat, x, y, z, w, h, d); },
        mesh(geo, mat) { const m = new THREE.Mesh(geo, matOf(mat)); m.castShadow = m.receiveShadow = true; group.add(m); return m; },
        vent(x, y, z, w, h, ry = 0, rx = 0, pitch, color) {
          const mat = ventMat(w, h, pitch, color); mats['vent' + Object.keys(mats).length] = mat;
          const m = new THREE.Mesh(GEO.plane, mat); m.position.set(x, y, z); m.scale.set(w, h, 1); m.rotation.set(rx, ry, 0);
          m.receiveShadow = true; group.add(m); return m;
        },
        // 登記實體範圍，給 check() 查有沒有重疊或跑出機殼
        solid(name, x, y, z, w, h, d) { solids.push({ part: key, name, min: [x - w / 2, y - h / 2, z - d / 2], max: [x + w / 2, y + h / 2, z + d / 2] }); return p; },
        build() {
          for (const [id, list] of batches) {
            const [g, m] = id.split('|');
            const im = new THREE.InstancedMesh(GEO[g], matOf(m), list.length);
            list.forEach((mx, i) => im.setMatrixAt(i, mx));
            im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); group.add(im);
          }
        },
      };
      return (parts[key] = p);
    }


    // 自我檢查：有沒有重疊、跑出機殼
    function checker(W, H, D, T) {
      return (tol = 0.004) => {
        const bad = [], lim = { min: [-W / 2, 0, -D / 2], max: [W / 2, H, D / 2] };
        solids.forEach((a, i) => {
          for (let k = 0; k < 3; k++) if (a.min[k] < lim.min[k] - tol || a.max[k] > lim.max[k] + tol) bad.push(`${a.name} 超出機殼（${'xyz'[k]}）`);
          for (const b of solids.slice(i + 1)) if ([0, 1, 2].every((k) => a.min[k] < b.max[k] - tol && b.min[k] < a.max[k] - tol)) bad.push(`${a.name} 和 ${b.name} 重疊`);
        });
        return { checked: solids.length, bad };
      };
    }
    return { rnd, GEO, canvasTex, ventMat, std, MAT, root, parts, solids, part, checker };
  };
})();
