import * as THREE from './lib/three.module.min.js';
import { estadoCamera } from './camera.js';
import { clamp, fadeCena, prog, easeOutExpo, easeInOutCubic } from './curvas.js';

export function criarCena3D(canvas, paleta) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const corFundo = new THREE.Color(paleta.fundo || '#060911');
  scene.background = corFundo;
  scene.fog = new THREE.FogExp2(corFundo.getHex(), 0.042);

  const camera = new THREE.PerspectiveCamera(44, canvas.width / canvas.height, 0.1, 100);

  // --- Iluminação de estúdio cinematográfico ---
  const hemi = new THREE.HemisphereLight('#b8d4ff', '#090d16', 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
  keyLight.position.set(6, 10, 8);
  scene.add(keyLight);

  const rim1 = new THREE.PointLight(paleta.primaria, 18, 35, 1.5);
  rim1.position.set(-7, 4, 4);
  scene.add(rim1);

  const rim2 = new THREE.PointLight(paleta.secundaria, 16, 35, 1.5);
  rim2.position.set(7, 3, -2);
  scene.add(rim2);

  const accentLight = new THREE.PointLight(paleta.destaque, 10, 28, 1.6);
  accentLight.position.set(0, 6, 5);
  scene.add(accentLight);

  // --- Chão editorial com grade em perspectiva ---
  const grid = new THREE.GridHelper(60, 60, '#1e293b', '#0f172a');
  grid.position.y = -2.2;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);

  // --- Partículas de dados flutuantes ---
  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 32;
    if (pPos[i * 3] > 16) pPos[i * 3] -= 32;
    pPos[i * 3 + 1] = ((Math.sin(i * 78.233) * 43758.5453) % 1) * 10 - 1;
    pPos[i * 3 + 2] = ((Math.sin(i * 39.425) * 43758.5453) % 1) * 24 - 14;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: paleta.secundaria,
    size: 0.065,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // =========================================================================
  // GRUPO 1 & 6: Globo 3D wireframe + anéis orbitais metálicos
  // =========================================================================
  const gGlobo = new THREE.Group();
  const coreGeo = new THREE.SphereGeometry(2.15, 36, 36);
  const coreMat = new THREE.MeshStandardMaterial({
    color: '#0b1222',
    metalness: 0.72,
    roughness: 0.25,
    transparent: true,
    opacity: 0.85,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  gGlobo.add(core);

  const wireGeo = new THREE.SphereGeometry(2.22, 22, 16);
  const wireMat = new THREE.MeshBasicMaterial({
    color: paleta.primaria,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const wire = new THREE.Mesh(wireGeo, wireMat);
  gGlobo.add(wire);

  const ringMat1 = new THREE.MeshStandardMaterial({
    color: paleta.secundaria,
    emissive: paleta.secundaria,
    emissiveIntensity: 0.35,
    metalness: 0.9,
    roughness: 0.15,
    transparent: true,
    opacity: 0.7,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.032, 16, 100), ringMat1);
  ring1.rotation.x = Math.PI * 0.42;
  gGlobo.add(ring1);

  const ringMat2 = new THREE.MeshStandardMaterial({
    color: paleta.destaque,
    emissive: paleta.destaque,
    emissiveIntensity: 0.35,
    metalness: 0.9,
    roughness: 0.18,
    transparent: true,
    opacity: 0.55,
  });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.024, 16, 100), ringMat2);
  ring2.rotation.x = -Math.PI * 0.32;
  ring2.rotation.y = Math.PI * 0.25;
  gGlobo.add(ring2);
  gGlobo.position.set(0, 0.35, -1.6);
  scene.add(gGlobo);

  // =========================================================================
  // GRUPO 2: Monólitos 3D comparativos (1960 vs 2025)
  // =========================================================================
  const gBarras = new THREE.Group();
  const makeBar = (x, z, colorHex) => {
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.22,
      metalness: 0.65,
      roughness: 0.22,
      transparent: true,
      opacity: 0.9,
    });
    const geo = new THREE.BoxGeometry(0.95, 1, 0.95);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, -2.2, z);
    gBarras.add(mesh);
    return mesh;
  };
  const b1960Br = makeBar(-3.6, -1.2, paleta.primaria);
  const b1960Kr = makeBar(-2.2, -1.2, paleta.secundaria);
  const b2025Br = makeBar(2.0, -1.2, paleta.primaria);
  const b2025Kr = makeBar(3.4, -1.2, paleta.secundaria);

  // Base iluminada dos blocos
  const plinthMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.5,
    roughness: 0.45,
    transparent: true,
    opacity: 0.78,
  });
  const plinthL = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.16, 2.2), plinthMat);
  plinthL.position.set(-2.9, -2.12, -1.2);
  gBarras.add(plinthL);
  const plinthR = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.16, 2.2), plinthMat);
  plinthR.position.set(2.7, -2.12, -1.2);
  gBarras.add(plinthR);
  scene.add(gBarras);

  // =========================================================================
  // GRUPO 3: Fita 3D da Hiperinflação → Plano Real
  // =========================================================================
  const gInflacao = new THREE.Group();
  const infPts = [
    new THREE.Vector3(-5.2, -1.4, -1.4),
    new THREE.Vector3(-3.0, -0.2, -1.0),
    new THREE.Vector3(-1.0,  0.9, -0.6),
    new THREE.Vector3( 1.0,  3.2, -0.2), // Pico Jun/1994
    new THREE.Vector3( 2.9,  0.1, -0.7), // Dez/1994
    new THREE.Vector3( 5.0, -1.5, -1.2), // 1995 estabil.
  ];
  const infCurve = new THREE.CatmullRomCurve3(infPts, false, 'catmullrom', 0.4);
  const infTubeGeo = new THREE.TubeGeometry(infCurve, 120, 0.14, 16, false);
  const infTubeMat = new THREE.MeshStandardMaterial({
    color: paleta.destaque,
    emissive: paleta.alerta,
    emissiveIntensity: 0.35,
    metalness: 0.75,
    roughness: 0.2,
    transparent: true,
    opacity: 0.9,
  });
  const infTube = new THREE.Mesh(infTubeGeo, infTubeMat);
  gInflacao.add(infTube);

  const infNodes = infPts.map((pt, idx) => {
    const isPeak = idx === 3;
    const isEnd = idx === 5;
    const col = isEnd ? paleta.primaria : isPeak ? paleta.alerta : paleta.destaque;
    const nm = new THREE.Mesh(
      new THREE.SphereGeometry(isPeak || isEnd ? 0.28 : 0.18, 24, 24),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.65,
        metalness: 0.5,
        roughness: 0.2,
      })
    );
    nm.position.copy(pt);
    gInflacao.add(nm);
    return nm;
  });
  gInflacao.position.set(0, -0.65, 0);
  gInflacao.scale.set(0.95, 0.78, 1);
  scene.add(gInflacao);

  // =========================================================================
  // GRUPO 4: Placas 3D de vidro (OCDE & FMI)
  // =========================================================================
  const gPlacas = new THREE.Group();
  const glassMatL = new THREE.MeshPhysicalMaterial({
    color: paleta.primaria,
    metalness: 0.25,
    roughness: 0.18,
    transmission: 0.45,
    transparent: true,
    opacity: 0.22,
  });
  const glassMatR = new THREE.MeshPhysicalMaterial({
    color: paleta.destaque,
    metalness: 0.25,
    roughness: 0.18,
    transmission: 0.45,
    transparent: true,
    opacity: 0.22,
  });
  const plateL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.16), glassMatL);
  plateL.position.set(-2.9, 0.35, -1.8);
  plateL.rotation.y = 0.22;
  gPlacas.add(plateL);

  const plateR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.16), glassMatR);
  plateR.position.set(2.9, 0.35, -1.8);
  plateR.rotation.y = -0.22;
  gPlacas.add(plateR);
  scene.add(gPlacas);

  // =========================================================================
  // GRUPO 5: Duas fitas 3D (V-Dem 2026: tendência global vs U-turn Brasil)
  // =========================================================================
  const gVdem = new THREE.Group();
  const curveGlobal = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.2, 0.9, -1.6),
    new THREE.Vector3(-1.8, 0.4, -1.2),
    new THREE.Vector3( 1.8, -0.4, -1.2),
    new THREE.Vector3( 5.2, -1.1, -1.6),
  ]);
  const curveBr = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.2, 0.5, -0.9),
    new THREE.Vector3(-2.0, -1.2, -0.4),
    new THREE.Vector3( 1.6, -0.9, -0.4),
    new THREE.Vector3( 5.2,  0.8, -0.9),
  ]);
  const tubeGlobalMat = new THREE.MeshStandardMaterial({
    color: paleta.alerta,
    emissive: paleta.alerta,
    emissiveIntensity: 0.35,
    metalness: 0.65,
    roughness: 0.25,
    transparent: true,
    opacity: 0.85,
  });
  const tubeBrMat = new THREE.MeshStandardMaterial({
    color: paleta.secundaria,
    emissive: paleta.secundaria,
    emissiveIntensity: 0.42,
    metalness: 0.72,
    roughness: 0.2,
    transparent: true,
    opacity: 0.92,
  });
  const tubeGlobal = new THREE.Mesh(new THREE.TubeGeometry(curveGlobal, 90, 0.085, 14, false), tubeGlobalMat);
  const tubeBr = new THREE.Mesh(new THREE.TubeGeometry(curveBr, 90, 0.125, 16, false), tubeBrMat);
  gVdem.add(tubeGlobal, tubeBr);
  scene.add(gVdem);

  // Atualiza cores dinamicamente pelo editor de cores ao vivo
  function aplicarPaleta(nova) {
    const p = nova.primaria || '#10b981';
    const s = nova.secundaria || '#38bdf8';
    const d = nova.destaque || '#f59e0b';
    const a = nova.alerta || '#f43f5e';
    const f = nova.fundo || '#060911';
    const mix = clamp(nova.intensidade ?? 0.9, 0, 1);

    scene.background.set(f);
    scene.fog.color.set(f);
    rim1.color.set(p); rim1.intensity = 10 + 14 * mix;
    rim2.color.set(s); rim2.intensity = 10 + 12 * mix;
    accentLight.color.set(d); accentLight.intensity = 6 + 8 * mix;
    pMat.color.set(s);
    wireMat.color.set(p);
    ringMat1.color.set(s); ringMat1.emissive.set(s);
    ringMat2.color.set(d); ringMat2.emissive.set(d);
    b1960Br.material.color.set(p); b1960Br.material.emissive.set(p);
    b2025Br.material.color.set(p); b2025Br.material.emissive.set(p);
    b1960Kr.material.color.set(s); b1960Kr.material.emissive.set(s);
    b2025Kr.material.color.set(s); b2025Kr.material.emissive.set(s);
    infTubeMat.color.set(d); infTubeMat.emissive.set(a);
    glassMatL.color.set(p); glassMatR.color.set(d);
    tubeGlobalMat.color.set(a); tubeGlobalMat.emissive.set(a);
    tubeBrMat.color.set(s); tubeBrMat.emissive.set(s);
  }

  function atualizar(t, vel = 1.0) {
    // Câmera contínua C² com roll tangente e micro resposta à velocidade
    const cam = estadoCamera(t);
    const speedBoost = Math.max(0, vel - 1.0);
    camera.fov = cam.fov + speedBoost * 5.0;
    camera.updateProjectionMatrix();
    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
    camera.rotateZ(cam.roll || 0);

    // Profundidade dinâmica (fog/névoa) acompanhando aceleração nas transições
    scene.fog.density = 0.040 + speedBoost * 0.022;

    // Movimento contínuo de partículas e grade
    particles.rotation.y = t * 0.04;
    grid.position.z = (t * 0.45) % 1;

    // Luzes respirando suavemente
    rim1.position.x = -7 + Math.sin(t * 0.5) * 1.4;
    rim2.position.x = 7 + Math.cos(t * 0.45) * 1.4;
    accentLight.intensity = 8 + speedBoost * 10;

    // Cena 1 & 6: Globo
    const vGlobo = Math.max(fadeCena(t, 0, 4.9, 0.3, 0.7), fadeCena(t, 25.6, 30.0, 0.7, 0.1));
    gGlobo.visible = vGlobo > 0.01;
    if (gGlobo.visible) {
      const s = 0.85 + 0.15 * vGlobo;
      gGlobo.scale.setScalar(s);
      wire.rotation.y = t * 0.22;
      core.rotation.y = t * 0.12;
      ring1.rotation.z = t * 0.35;
      ring2.rotation.z = -t * 0.28;
    }

    // Cena 2: Monólitos 1960 vs 2025
    const vBarras = fadeCena(t, 4.3, 10.3, 0.55, 0.55);
    gBarras.visible = vBarras > 0.01;
    if (gBarras.visible) {
      const pL = easeOutExpo(prog(t, 4.9, 6.4));
      const pR = easeOutExpo(prog(t, 5.7, 7.2));
      const setH = (mesh, h) => {
        mesh.scale.y = Math.max(0.08, h);
        mesh.position.y = -2.04 + mesh.scale.y / 2;
      };
      setH(b1960Br, 2.35 * pL);
      setH(b1960Kr, 1.59 * pL);
      setH(b2025Br, 1.25 * pR);
      setH(b2025Kr, 4.15 * pR);
      gBarras.position.y = -0.3 + 0.3 * vBarras;
    }

    // Cena 3: Fita 3D de inflação
    const vInf = fadeCena(t, 9.8, 15.8, 0.55, 0.55);
    gInflacao.visible = vInf > 0.01;
    if (gInflacao.visible) {
      const pInf = easeInOutCubic(prog(t, 10.4, 13.4));
      infTubeGeo.setDrawRange(0, Math.floor(120 * 16 * 6 * pInf));
      infNodes.forEach((n, i) => {
        const thresh = i / (infNodes.length - 1);
        const s = clamp((pInf - thresh + 0.14) / 0.16);
        n.scale.setScalar(Math.max(0.001, easeOutExpo(s)));
      });
      gInflacao.rotation.y = Math.sin(t * 0.4) * 0.06;
    }

    // Cena 4: Placas de vidro
    const vPlacas = fadeCena(t, 15.3, 21.3, 0.55, 0.55);
    gPlacas.visible = vPlacas > 0.01;
    if (gPlacas.visible) {
      plateL.position.y = 0.35 + Math.sin(t * 0.9) * 0.12;
      plateR.position.y = 0.35 + Math.cos(t * 0.9) * 0.12;
      plateL.rotation.y = 0.22 + Math.sin(t * 0.5) * 0.04;
      plateR.rotation.y = -0.22 - Math.sin(t * 0.5) * 0.04;
    }

    // Cena 5: Duas trajetórias 3D
    const vVdem = fadeCena(t, 20.8, 26.2, 0.55, 0.55);
    gVdem.visible = vVdem > 0.01;
    if (gVdem.visible) {
      const pV = easeInOutCubic(prog(t, 21.6, 24.4));
      tubeGlobal.geometry.setDrawRange(0, Math.floor(90 * 14 * 6 * pV));
      tubeBr.geometry.setDrawRange(0, Math.floor(90 * 16 * 6 * pV));
      gVdem.position.y = Math.sin(t * 0.6) * 0.08;
    }

    renderer.render(scene, camera);
  }

  return { atualizar, aplicarPaleta, renderer, scene, camera };
}
