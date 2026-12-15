import * as THREE from 'three';

/*
 * Inside the vault: a scale model of everything built, as a miniature city at
 * night on a dark plinth. Each system is a building with its name lit on the
 * facade and warm windows; a road with street lamps joins them in order.
 * Rooftops say what kind of system it is (mast for live/edge, dishes for infra,
 * a glass pavilion for SaaS, a dome for 3D/geo, plant for desktop/IDE).
 * Confidential systems stand behind a low fence.
 */

const rand = (seed) => {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

function windowTexture(floors, cols, seed, accent) {
  const r = rand(seed);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 128, 256);
  const cw = 128 / cols;
  const fh = 256 / floors;
  for (let f = 0; f < floors; f++) {
    for (let k = 0; k < cols; k++) {
      const on = r() < 0.42;
      if (!on) continue;
      const warm = r() < 0.85;
      ctx.fillStyle = warm ? `rgba(255,${185 + Math.floor(r() * 40)},${105 + Math.floor(r() * 50)},${0.3 + r() * 0.5})` : accent;
      ctx.globalAlpha = warm ? 1 : 0.55;
      ctx.fillRect(k * cw + cw * 0.28, f * fh + fh * 0.3, cw * 0.44, fh * 0.4);
      ctx.globalAlpha = 1;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function facadeTexture(seed) {
  const r = rand(seed + 7);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4a433c';
  ctx.fillRect(0, 0, 128, 256);
  // floor lines and pilasters, so the facade reads as architecture
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 0; y < 256; y += 18) ctx.fillRect(0, y, 128, 2);
  for (let x = 0; x < 128; x += 26) ctx.fillRect(x, 0, 3, 256);
  for (let i = 0; i < 900; i++) {
    const v = 30 + r() * 30;
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 8},0.5)`;
    ctx.fillRect(r() * 128, r() * 256, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function signTexture(text, color) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(8,8,10,0.92)';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.fillStyle = '#fff4dc';
  ctx.font = '800 44px Archivo, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 44;
  while (ctx.measureText(text).width > 470 && size > 18) {
    size -= 2;
    ctx.font = `800 ${size}px Archivo, system-ui, sans-serif`;
  }
  ctx.fillText(text, 256, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const shortName = (title) =>
  title
    .replace(/&.*$/, '')
    .replace(/\(.*\)/, '')
    .split(' ')
    .slice(0, 3)
    .join(' ')
    .trim();

export function createCity(projects) {
  const group = new THREE.Group();
  const disposables = [];
  const keep = (x) => (disposables.push(x), x);

  /* plinth + ground */
  const plinth = new THREE.Mesh(keep(new THREE.BoxGeometry(30, 1.2, 17)), keep(new THREE.MeshStandardMaterial({ color: 0x15110d, roughness: 0.55, metalness: 0.2 })));
  plinth.position.y = -0.62;
  plinth.receiveShadow = true;
  group.add(plinth);
  const brass = keep(new THREE.MeshStandardMaterial({ color: 0xc9a465, metalness: 1, roughness: 0.3 }));
  const trim = new THREE.Mesh(keep(new THREE.BoxGeometry(30.2, 0.08, 17.2)), brass);
  trim.position.y = -0.02;
  group.add(trim);
  const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(29, 16)), keep(new THREE.MeshStandardMaterial({ color: 0x0e0f12, roughness: 0.85, metalness: 0.05 })));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.02;
  ground.receiveShadow = true;
  group.add(ground);

  /* the road: an S through the model, one stop per system */
  const n = projects.length;
  const roadPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    roadPts.push(new THREE.Vector3(-12.5 + t * 25, 0, Math.sin(t * Math.PI * 2.2) * 4.2));
  }
  const road = new THREE.CatmullRomCurve3(roadPts);
  const roadGeo = keep(new THREE.TubeGeometry(road, 300, 0.55, 4, false));
  const roadMesh = new THREE.Mesh(roadGeo, keep(new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.9 })));
  roadMesh.scale.y = 0.04;
  roadMesh.position.y = 0.03;
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // centre-line dashes
  const dashGeo = keep(new THREE.BoxGeometry(0.28, 0.01, 0.05));
  const dashMat = keep(new THREE.MeshBasicMaterial({ color: 0x8a7a5a }));
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, 90);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 90; i++) {
    const t = i / 90;
    const p = road.getPointAt(t);
    const tan = road.getTangentAt(t);
    q.setFromAxisAngle(up, Math.atan2(-tan.z, tan.x));
    m4.compose(new THREE.Vector3(p.x, 0.065, p.z), q, new THREE.Vector3(1, 1, 1));
    dashes.setMatrixAt(i, m4);
  }
  group.add(dashes);

  // street lamps: thin posts with warm bulbs (bloom makes them glow)
  const postGeo = keep(new THREE.CylinderGeometry(0.02, 0.025, 0.7, 6));
  const bulbGeo = keep(new THREE.SphereGeometry(0.06, 10, 8));
  const postMat = keep(new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7, roughness: 0.4 }));
  const bulbMat = keep(new THREE.MeshBasicMaterial({ color: 0xffd08a }));
  const LAMPS = 34;
  const posts = new THREE.InstancedMesh(postGeo, postMat, LAMPS);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, LAMPS);
  for (let i = 0; i < LAMPS; i++) {
    const t = (i + 0.5) / LAMPS;
    const p = road.getPointAt(t);
    const tan = road.getTangentAt(t);
    const side = i % 2 ? 1 : -1;
    const nrm = new THREE.Vector3(-tan.z, 0, tan.x).normalize().multiplyScalar(0.75 * side);
    m4.makeTranslation(p.x + nrm.x, 0.35, p.z + nrm.z);
    posts.setMatrixAt(i, m4);
    m4.makeTranslation(p.x + nrm.x, 0.72, p.z + nrm.z);
    bulbs.setMatrixAt(i, m4);
  }
  posts.castShadow = true;
  group.add(posts, bulbs);

  /* the buildings */
  const buildings = projects.map((p, i) => {
    const r = rand(i + 3);
    const t = (i + 0.5) / n;
    const at = road.getPointAt(t);
    const tan = road.getTangentAt(t);
    const side = i % 2 ? 1 : -1;
    const nrm = new THREE.Vector3(-tan.z, 0, tan.x).normalize().multiplyScalar(side);
    const cat = (p.cat || '').toUpperCase();
    const live = /LIVE|EDGE/.test(cat) || !!p.url;
    const secret = /confidential/i.test(p.metrics || '');
    const w = 1.1 + r() * 0.5;
    const d = 1.0 + r() * 0.5;
    const h = live ? 2.6 + r() * 1.6 : secret ? 1.5 + r() * 0.6 : 1.7 + r() * 1.1;
    const floors = Math.max(4, Math.round(h / 0.28));
    const pos = at.clone().add(nrm.clone().multiplyScalar(1.6 + d / 2));

    const holder = new THREE.Group();
    holder.position.copy(pos);
    // face the road
    holder.rotation.y = Math.atan2(-nrm.x, -nrm.z);
    group.add(holder);

    const color = p.color || '#e8c476';
    const winTex = keep(windowTexture(floors, 5, i + 1, color));
    const facade = keep(facadeTexture(i));
    const mat = keep(
      new THREE.MeshStandardMaterial({ map: facade, color: 0xc4b8a8, roughness: 0.7, metalness: 0.1, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.9 })
    );
    const body = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), mat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.index = i;
    holder.add(body);

    // name sign over the entrance, facing the road
    const signTex = keep(signTexture(shortName(p.title), color));
    const signMat = keep(new THREE.MeshBasicMaterial({ map: signTex, transparent: true }));
    const sign = new THREE.Mesh(keep(new THREE.PlaneGeometry(w * 0.92, w * 0.92 * (96 / 512))), signMat);
    sign.position.set(0, 0.55, d / 2 + 0.01);
    holder.add(sign);
    // entrance glow
    const door = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.28, 0.36)), keep(new THREE.MeshBasicMaterial({ color: 0xffcf8a })));
    door.position.set(0, 0.18, d / 2 + 0.005);
    holder.add(door);

    // rooftop: what kind of system it is
    const roofY = h;
    if (live) {
      const mast = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.02, 0.03, 0.9, 6)), postMat);
      mast.position.set(w * 0.2, roofY + 0.45, 0);
      const beacon = new THREE.Mesh(keep(new THREE.SphereGeometry(0.05, 8, 6)), keep(new THREE.MeshBasicMaterial({ color: 0xff4a3a })));
      beacon.position.set(w * 0.2, roofY + 0.92, 0);
      holder.add(mast, beacon);
    }
    if (/INFRA/.test(cat)) {
      for (const dx of [-0.25, 0.22]) {
        const dish = new THREE.Mesh(keep(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.4)), postMat);
        dish.rotation.x = -0.9;
        dish.position.set(dx * w, roofY + 0.18, 0);
        holder.add(dish);
      }
    }
    if (/SAAS/.test(cat)) {
      const glass = new THREE.Mesh(
        keep(new THREE.BoxGeometry(w * 0.6, 0.3, d * 0.6)),
        keep(new THREE.MeshStandardMaterial({ color: 0x223040, emissive: new THREE.Color(color), emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85 }))
      );
      glass.position.y = roofY + 0.15;
      holder.add(glass);
    }
    if (/3D|GEO|VISION/.test(cat)) {
      const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(Math.min(w, d) * 0.32, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), brass);
      dome.position.y = roofY;
      holder.add(dome);
    }
    if (/DESKTOP|IDE/.test(cat)) {
      for (let k = 0; k < 3; k++) {
        const unit = new THREE.Mesh(keep(new THREE.BoxGeometry(0.22, 0.14, 0.18)), postMat);
        unit.position.set(-0.3 + k * 0.3, roofY + 0.07, (r() - 0.5) * 0.4);
        holder.add(unit);
      }
    }
    if (/MOBILE|WEB/.test(cat) && !live) {
      const crown = new THREE.Mesh(keep(new THREE.BoxGeometry(w * 0.5, 0.5, d * 0.5)), mat);
      crown.position.y = roofY + 0.25;
      crown.castShadow = true;
      holder.add(crown);
    }
    // confidential: a low fence around the plot
    if (secret) {
      const fenceMat = keep(new THREE.MeshStandardMaterial({ color: 0x6a6252, metalness: 0.8, roughness: 0.45 }));
      const fw = w + 0.5;
      const fd = d + 0.5;
      const rails = [
        [0, -fd / 2, fw, 0.04],
        [-fw / 2, 0, 0.04, fd],
        [fw / 2, 0, 0.04, fd],
      ];
      rails.forEach(([x, z, rw, rd]) => {
        const rail = new THREE.Mesh(keep(new THREE.BoxGeometry(rw, 0.22, rd)), fenceMat);
        rail.position.set(x, 0.11, z);
        holder.add(rail);
      });
    }

    return { holder, body, mat, signMat, pos, h, w, d, normal: nrm.clone(), roadPoint: at.clone() };
  });

  return {
    group,
    buildings,
    bodies: buildings.map((b) => b.body),
    road,
    dispose: () => disposables.forEach((x) => x.dispose()),
  };
}
