import * as THREE from 'three';

export interface EnvelopeRig {
  group: THREE.Group;
  flapPivot: THREE.Group;
  letterSheet: THREE.Mesh;
  baseHeight: number;
  dispose: () => void;
}

function createPaperTexture(): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#FFF7F2';
  ctx.fillRect(0, 0, size, size);

  // Warm subtle gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, 'rgba(255, 250, 245, 0.5)');
  grad.addColorStop(1, 'rgba(242, 214, 218, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Cotton fiber grain
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 2 + rand() * 8;
    const ang = rand() * Math.PI * 2;
    const tone = rand() > 0.5 ? 'rgba(215, 185, 185, 0.16)' : 'rgba(255, 255, 255, 0.35)';
    ctx.strokeStyle = tone;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();

    const gVal = Math.floor(110 + rand() * 36);
    bCtx.strokeStyle = `rgb(${gVal},${gVal},${gVal})`;
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    bCtx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { colorMap, bumpMap };
}

function createFrontAddressTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFF8F4';
  ctx.fillRect(0, 0, w, h);

  // Subtle double rose-gold frame border
  ctx.strokeStyle = 'rgba(182, 82, 114, 0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, w - 64, h - 64);
  ctx.strokeStyle = 'rgba(205, 162, 102, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  // Airmail diagonal stripes subtly at top & bottom corners
  const stripeColors = ['#C9476E', '#E8B872'];
  ctx.save();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = stripeColors[i % 2];
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(64 + i * 24, 62);
    ctx.lineTo(76 + i * 24, 62);
    ctx.lineTo(64 + i * 24, 78);
    ctx.lineTo(52 + i * 24, 78);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Editorial label text (positioned cleanly right of vertical ribbon)
  ctx.fillStyle = '#7A2A45';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE MORNING PIGEON  •  AIR MAIL', 150, 122);

  ctx.fillStyle = '#4A1B2C';
  ctx.font = '400 76px "Kaushan Script", cursive';
  ctx.textAlign = 'center';
  ctx.fillText('For Little Dum', w / 2 + 24, h / 2 + 8);

  ctx.strokeStyle = '#B9355E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 186, h / 2 + 40);
  ctx.quadraticCurveTo(w / 2 + 24, h / 2 + 68, w / 2 + 234, h / 2 + 32);
  ctx.stroke();

  ctx.fillStyle = '#6A213A';
  ctx.font = '700 27px "DM Sans", sans-serif';
  ctx.fillText('ONE YEAR OF US  •  12:00 AM', w / 2 + 24, h / 2 + 108);

  ctx.fillStyle = '#7A2A45';
  ctx.font = '700 26px "Kalam", cursive';
  ctx.fillText('— from Anand, with love ♡', w / 2 + 24, h - 118);

  // Postmark ring stamp
  ctx.save();
  ctx.translate(w - 235, 165);
  ctx.rotate(-0.14);
  ctx.strokeStyle = 'rgba(130, 42, 72, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(130, 42, 72, 0.75)';
  ctx.font = '700 16px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEC 31', 0, -6);
  ctx.fillText('12:00 AM', 0, 14);
  ctx.fillText('♡ YR 1 ♡', 0, 34);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStampTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFF9F5';
  ctx.fillRect(0, 0, w, h);

  // Perforated notch feel border
  ctx.fillStyle = '#F5DDE4';
  ctx.fillRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = '#C9476E';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  // Tiny flower / heart illustration inside stamp
  ctx.fillStyle = '#C9476E';
  ctx.beginPath();
  const cx = w / 2;
  const cy = 128;
  ctx.moveTo(cx, cy + 38);
  ctx.bezierCurveTo(cx - 56, cy - 6, cx - 50, cy - 58, cx, cy - 22);
  ctx.bezierCurveTo(cx + 50, cy - 58, cx + 56, cy - 6, cx, cy + 38);
  ctx.fill();

  ctx.fillStyle = '#4A1B2C';
  ctx.font = '700 26px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AIR MAIL', cx, 214);
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillStyle = '#9A2E52';
  ctx.fillText('YR 01 • ♡', cx, 248);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLetterSheetTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 560;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, w, h);

  // Ruled lines
  ctx.strokeStyle = 'rgba(201, 71, 110, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 90; y < h - 40; y += 44) {
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.lineTo(w - 52, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#C9476E';
  ctx.font = '400 50px "Kaushan Script", cursive';
  ctx.textAlign = 'center';
  ctx.fillText('Happy Anniversary ♡', w / 2, 76);

  ctx.fillStyle = '#4A1B2C';
  ctx.font = '400 32px "Kalam", cursive';
  ctx.textAlign = 'left';
  ctx.fillText('To my little Dum cutiepie,', 72, 130);
  ctx.fillText('Twelve months of 12 AM talks,', 72, 174);
  ctx.fillText('your stories, teasing, and quiet days.', 72, 218);
  ctx.fillText('Same time, more stories — Anand', 72, 262);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createHeartShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.32 * scale);
  s.bezierCurveTo(-0.46 * scale, 0.04 * scale, -0.44 * scale, 0.42 * scale, 0, 0.16 * scale);
  s.bezierCurveTo(0.44 * scale, 0.42 * scale, 0.46 * scale, 0.04 * scale, 0, -0.32 * scale);
  return s;
}

function createFlapShape(width: number, height: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2 - 0.03;
  s.moveTo(-hw, 0);
  s.lineTo(hw, 0);
  s.lineTo(0.14, -height + 0.08);
  s.quadraticCurveTo(0, -height - 0.03, -0.14, -height + 0.08);
  s.closePath();
  return s;
}

export function buildEnvelopeRig(maxAnisotropy: number, isSoftwareGl: boolean): EnvelopeRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();

  // Textures
  const { colorMap: paperMap, bumpMap: paperBump } = createPaperTexture();
  const frontTex = createFrontAddressTexture();
  const stampTex = createStampTexture();
  const letterTex = createLetterSheetTexture();
  [paperMap, paperBump, frontTex, stampTex, letterTex].forEach((t) => {
    t.anisotropy = maxAnisotropy;
    track(t);
  });

  // Calibrated PBR materials with strong roughness contrast (>= 0.25 between neighbors)
  const paperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: paperMap,
      bumpMap: paperBump,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const paperInnerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7e3e8,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const frontPlateMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: frontTex,
      roughness: 0.82,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const stampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stampTex,
      roughness: 0.78,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const letterSheetMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: letterTex,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );

  const ribbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa82850,
      roughness: 0.36,
      metalness: 0.16,
    }),
  );

  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6be7a,
      roughness: 0.22,
      metalness: 0.88,
    }),
  );

  const waxMat = isSoftwareGl
    ? track(
        new THREE.MeshStandardMaterial({
          color: 0xa62044,
          roughness: 0.24,
          metalness: 0.06,
        }),
      )
    : track(
        new THREE.MeshPhysicalMaterial({
          color: 0xa62044,
          roughness: 0.22,
          metalness: 0.05,
          clearcoat: 0.65,
          clearcoatRoughness: 0.18,
        }),
      );

  const envW = 3.2;
  const envH = 2.15;
  const envD = 0.22;

  // 1. Primary Silhouette: Beveled Envelope Body
  const bodyShape = createRoundedRectShape(envW, envH, 0.09);
  const bodyGeo = track(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: envD,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: isSoftwareGl ? 2 : 4,
      curveSegments: isSoftwareGl ? 10 : 18,
    }),
  );
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, paperMat);
  group.add(bodyMesh);

  // Subtle gold trim edge band around the envelope perimeter
  const frameGeo = track(new THREE.BoxGeometry(envW + 0.09, envH + 0.09, 0.028));
  const frameMesh = new THREE.Mesh(frameGeo, goldMat);
  frameMesh.position.z = 0;
  group.add(frameMesh);

  // 2. Front Face Address Plate (+Z face)
  const frontPlaneGeo = track(new THREE.PlaneGeometry(envW - 0.14, envH - 0.14));
  const frontPlate = new THREE.Mesh(frontPlaneGeo, frontPlateMat);
  frontPlate.position.z = envD / 2 + 0.044;
  group.add(frontPlate);

  // Vintage Postage Stamp on Front Face (+Z, top right)
  const stampGeo = track(new THREE.PlaneGeometry(0.46, 0.54));
  const stampMesh = new THREE.Mesh(stampGeo, stampMat);
  stampMesh.position.set(envW / 2 - 0.44, envH / 2 - 0.44, envD / 2 + 0.056);
  stampMesh.rotation.z = 0.05;
  group.add(stampMesh);

  // 3. Back Face Pocket Seams (-Z face, visible on spin!)
  const backPanelGeo = track(new THREE.PlaneGeometry(envW - 0.12, envH - 0.12));
  const backPanel = new THREE.Mesh(backPanelGeo, paperInnerMat);
  backPanel.position.z = -(envD / 2 + 0.042);
  backPanel.rotation.y = Math.PI;
  group.add(backPanel);

  // Left & Right diagonal pocket fold triangles on back (-Z)
  const sideTriShape = new THREE.Shape();
  sideTriShape.moveTo(0, -envH / 2 + 0.06);
  sideTriShape.lineTo(0, envH / 2 - 0.06);
  sideTriShape.lineTo(envW * 0.49, 0.02);
  sideTriShape.closePath();

  const sideTriGeo = track(
    new THREE.ExtrudeGeometry(sideTriShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );

  const leftFold = new THREE.Mesh(sideTriGeo, paperMat);
  leftFold.position.set(-envW / 2 + 0.04, 0, -(envD / 2 + 0.045));
  leftFold.rotation.y = Math.PI;
  // Flip X to point inward from left
  leftFold.scale.x = -1;
  group.add(leftFold);

  const rightFold = new THREE.Mesh(sideTriGeo, paperMat);
  rightFold.position.set(envW / 2 - 0.04, 0, -(envD / 2 + 0.045));
  rightFold.rotation.y = Math.PI;
  group.add(rightFold);

  // Bottom pocket triangle on back (-Z)
  const bottomTriShape = new THREE.Shape();
  bottomTriShape.moveTo(-envW / 2 + 0.06, 0);
  bottomTriShape.lineTo(envW / 2 - 0.06, 0);
  bottomTriShape.lineTo(0, envH * 0.56);
  bottomTriShape.closePath();
  const bottomTriGeo = track(
    new THREE.ExtrudeGeometry(bottomTriShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
  );
  const bottomFold = new THREE.Mesh(bottomTriGeo, paperMat);
  bottomFold.position.set(0, -envH / 2 + 0.04, -(envD / 2 + 0.068));
  bottomFold.rotation.y = Math.PI;
  group.add(bottomFold);

  // 4. Inner Anniversary Letter Sheet (peeks upward from inside the pocket)
  const letterGeo = track(new THREE.BoxGeometry(envW - 0.42, envH - 0.34, 0.032));
  const letterSheet = new THREE.Mesh(letterGeo, [
    paperInnerMat,
    paperInnerMat,
    paperInnerMat,
    paperInnerMat,
    letterSheetMat,
    letterSheetMat,
  ]);
  letterSheet.position.set(0, 0.14, 0);
  group.add(letterSheet);

  // 5. Hinged Top Triangular Flap (rotates open on X axis at top back edge)
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, envH / 2 - 0.02, -(envD / 2 + 0.072));
  group.add(flapPivot);

  const flapShape = createFlapShape(envW, envH * 0.62);
  const flapGeo = track(
    new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    }),
  );
  const flapMesh = new THREE.Mesh(flapGeo, paperMat);
  flapMesh.position.z = -0.026;
  flapPivot.add(flapMesh);

  // 6. Satin Ribbon Cross-Bands wrapping snugly around envelope
  const ribbonThick = 0.026;
  const hRibbonGeo = track(new THREE.BoxGeometry(envW + 0.075, 0.11, envD + 0.118));
  const hRibbon = new THREE.Mesh(hRibbonGeo, ribbonMat);
  hRibbon.position.set(0, -envH / 2 + 0.20, 0.0);
  group.add(hRibbon);

  // Vertical side accent ribbon cleared left of front text
  const vRibbonGeo = track(new THREE.BoxGeometry(0.14, envH + 0.075, envD + 0.122));
  const vRibbon = new THREE.Mesh(vRibbonGeo, ribbonMat);
  vRibbon.position.set(-envW / 2 + 0.32, 0, -0.002);
  group.add(vRibbon);

  // Sculpted Bow Loops at top-left ribbon intersection
  const bowGroup = new THREE.Group();
  bowGroup.position.set(-envW / 2 + 0.32, envH / 2 + 0.06, 0.025);
  const loopGeo = track(new THREE.TorusGeometry(0.16, 0.042, isSoftwareGl ? 8 : 14, isSoftwareGl ? 16 : 24));
  const leftLoop = new THREE.Mesh(loopGeo, ribbonMat);
  leftLoop.position.set(-0.16, 0.07, 0);
  leftLoop.rotation.set(0.25, 0.2, 0.55);
  leftLoop.scale.set(1.25, 0.72, 0.5);
  bowGroup.add(leftLoop);

  const rightLoop = new THREE.Mesh(loopGeo, ribbonMat);
  rightLoop.position.set(0.16, 0.07, 0);
  rightLoop.rotation.set(0.25, -0.2, -0.55);
  rightLoop.scale.set(1.25, 0.72, 0.5);
  bowGroup.add(rightLoop);

  const knotGeo = track(new THREE.SphereGeometry(0.078, isSoftwareGl ? 10 : 16, isSoftwareGl ? 10 : 16));
  const knotMesh = new THREE.Mesh(knotGeo, goldMat);
  knotMesh.scale.set(1, 0.9, 0.8);
  bowGroup.add(knotMesh);
  group.add(bowGroup);

  // 7. Glossy Crimson Wax Seal with Embossed Gold Heart on the Back Flap Tip
  const sealGroup = new THREE.Group();
  sealGroup.position.set(0, -envH * 0.54, -0.045);
  sealGroup.rotation.y = Math.PI;
  flapPivot.add(sealGroup);

  // Irregular organic scalloped wax base disc
  const waxPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.35, 0.03),
    new THREE.Vector2(0.31, 0.068),
    new THREE.Vector2(0.27, 0.055),
    new THREE.Vector2(0.24, 0.042),
    new THREE.Vector2(0, 0.042),
  ];
  const waxGeo = track(new THREE.LatheGeometry(waxPoints, isSoftwareGl ? 20 : 32));
  waxGeo.rotateX(Math.PI / 2);
  const waxDisc = new THREE.Mesh(waxGeo, waxMat);
  sealGroup.add(waxDisc);

  // Embossed gold heart on top of wax seal
  const heartGeo = track(
    new THREE.ExtrudeGeometry(createHeartShape(0.46), {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );
  heartGeo.center();
  const heartMesh = new THREE.Mesh(heartGeo, goldMat);
  heartMesh.position.set(0, 0.01, 0.058);
  sealGroup.add(heartMesh);

  // Small decorative wax heart seal on front bottom-left ribbon intersection
  const miniSeal = new THREE.Group();
  miniSeal.position.set(-envW / 2 + 0.32, -envH / 2 + 0.20, envD / 2 + 0.074);
  const miniWaxGeo = track(new THREE.CylinderGeometry(0.17, 0.19, 0.04, isSoftwareGl ? 16 : 24));
  miniWaxGeo.rotateX(Math.PI / 2);
  const miniWax = new THREE.Mesh(miniWaxGeo, waxMat);
  miniSeal.add(miniWax);

  const miniHeart = new THREE.Mesh(heartGeo, goldMat);
  miniHeart.scale.setScalar(0.55);
  miniHeart.position.set(0, 0.005, 0.032);
  miniSeal.add(miniHeart);
  group.add(miniSeal);

  // 8. Tiny orbiting gold heart charms (secondary whimsical silhouette detail)
  const charmOffsets: [number, number, number, number][] = [
    [envW / 2 + 0.26, envH / 2 - 0.12, 0.14, 0.25],
    [-envW / 2 - 0.22, -envH / 2 + 0.35, -0.18, -0.35],
    [envW / 2 - 0.35, envH / 2 + 0.28, -0.08, 0.18],
  ];
  charmOffsets.forEach(([x, y, z, rz]) => {
    const charm = new THREE.Mesh(heartGeo, ribbonMat);
    charm.position.set(x, y, z);
    charm.scale.setScalar(0.32);
    charm.rotation.z = rz;
    group.add(charm);
  });

  // Add subtle gold corner studs for crisp metallic specular catchlights
  const studGeo = track(new THREE.SphereGeometry(0.042 + ribbonThick * 0, 10, 10));
  const corners: [number, number][] = [
    [-envW / 2 + 0.08, -envH / 2 + 0.08],
    [envW / 2 - 0.08, -envH / 2 + 0.08],
    [-envW / 2 + 0.08, envH / 2 - 0.08],
    [envW / 2 - 0.08, envH / 2 - 0.08],
  ];
  corners.forEach(([cx, cy]) => {
    const stud = new THREE.Mesh(studGeo, goldMat);
    stud.position.set(cx, cy, envD / 2 + 0.042);
    group.add(stud);
  });

  const box = new THREE.Box3().setFromObject(group);
  const size = new THREE.Vector3();
  box.getSize(size);

  return {
    group,
    flapPivot,
    letterSheet,
    baseHeight: Math.max(1.8, size.y),
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
