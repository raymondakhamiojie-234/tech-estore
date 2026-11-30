"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { formatMoney } from "@/lib/money";

export interface Showroom3DItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  categoryName: string;
  image: string;
}

interface ProjectedTag {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  price: number;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createBeveledSlab(
  w: number,
  h: number,
  depth: number,
  radius: number,
  bevel: number,
  material: THREE.Material
): THREE.Mesh {
  const shape = createRoundedRectShape(w, h, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 120 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createStudioScreenTexture(title: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, "#0b0f17");
  grad.addColorStop(0.55, "#151d2b");
  grad.addColorStop(1, "#1e293b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle architectural light arc on display
  const glow = ctx.createRadialGradient(720, 180, 20, 720, 180, 420);
  glow.addColorStop(0, "rgba(255, 90, 31, 0.28)");
  glow.addColorStop(0.5, "rgba(56, 189, 248, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 640);

  // Minimal OS dock & status bar
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, 0, 1024, 28);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "600 13px monospace";
  ctx.fillText("BENCH 01 // WORKSTATION OS", 24, 19);

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "700 34px sans-serif";
  ctx.fillText(title.toUpperCase(), 48, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHardwareMesh(
  item: Showroom3DItem,
  index: number,
  brushedTex: THREE.CanvasTexture,
  textureLoader: THREE.TextureLoader
): THREE.Group {
  const group = new THREE.Group();
  const cat = item.categoryName.toLowerCase();
  const name = item.name.toLowerCase();

  const spaceBlack = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    roughness: 0.34,
    metalness: 0.85,
    roughnessMap: brushedTex,
  });

  const anodizedSilver = new THREE.MeshStandardMaterial({
    color: 0xd0d4da,
    roughness: 0.24,
    metalness: 0.9,
    roughnessMap: brushedTex,
  });

  const matteKeycap = new THREE.MeshStandardMaterial({
    color: 0x26292e,
    roughness: 0.68,
    metalness: 0.08,
  });

  const lightKeycap = new THREE.MeshStandardMaterial({
    color: 0xd8dbe0,
    roughness: 0.62,
    metalness: 0.05,
  });

  const smokedGlass = new THREE.MeshPhysicalMaterial({
    color: 0x101318,
    roughness: 0.05,
    metalness: 0.1,
    transmission: 0.45,
    transparent: true,
    opacity: 0.72,
    ior: 1.52,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });

  const subtleAmberLed = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xff5a1f,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  const screenFallbackTex = createStudioScreenTexture(item.name);
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenFallbackTex,
    emissiveMap: screenFallbackTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  if (item.image) {
    textureLoader.load(
      item.image,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        screenMat.map = loaded;
        screenMat.emissiveMap = loaded;
        screenMat.emissiveIntensity = 0.22;
        screenMat.needsUpdate = true;
      },
      undefined,
      () => {
        // keep crisp studio fallback texture
      }
    );
  }

  if (cat.includes("desktop")) {
    const chassisMat = index % 2 === 0 ? spaceBlack : anodizedSilver;
    // Main chamfered aluminum tower
    const tower = createBeveledSlab(0.92, 1.82, 1.5, 0.05, 0.02, chassisMat);
    tower.position.y = 0.93;
    group.add(tower);

    // Machined aluminum feet
    for (const fx of [-0.34, 0.34]) {
      for (const fz of [-0.58, 0.58]) {
        const foot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.07, 0.05, 20),
          anodizedSilver
        );
        foot.position.set(fx, 0.025, fz);
        foot.castShadow = true;
        group.add(foot);
      }
    }

    // Smoked tempered glass side panel
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 1.56, 1.32),
      smokedGlass
    );
    glass.position.set(0.47, 0.94, 0);
    group.add(glass);

    // Internal motherboard + finned GPU heatsink
    const mobo = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.35, 1.05),
      matteKeycap
    );
    mobo.position.set(0.05, 0.96, -0.05);
    group.add(mobo);

    const gpuBody = createBeveledSlab(0.32, 0.14, 0.92, 0.02, 0.01, anodizedSilver);
    gpuBody.position.set(0.2, 0.82, 0.02);
    group.add(gpuBody);

    const gpuLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.018, 0.45),
      subtleAmberLed
    );
    gpuLed.position.set(0.37, 0.84, 0.02);
    group.add(gpuLed);

    // Front perforated airflow slats
    for (let i = 0; i < 12; i++) {
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.025, 0.03),
        matteKeycap
      );
      slat.position.set(0, 0.35 + i * 0.1, 0.77);
      group.add(slat);
    }

    const pwrLed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16),
      subtleAmberLed
    );
    pwrLed.rotation.x = Math.PI / 2;
    pwrLed.position.set(0.3, 1.72, 0.77);
    group.add(pwrLed);
  } else if (cat.includes("laptop")) {
    const bodyMat = index % 2 === 0 ? anodizedSilver : spaceBlack;

    // CNC unibody lower deck
    const base = createBeveledSlab(1.72, 1.18, 0.055, 0.06, 0.014, bodyMat);
    base.rotation.x = Math.PI / 2;
    base.position.y = 0.042;
    group.add(base);

    // Recessed keyboard well
    const well = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.012, 0.56),
      matteKeycap
    );
    well.position.set(0, 0.078, -0.18);
    group.add(well);

    // Individual sculpted keycaps
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 14; c++) {
        const key = new THREE.Mesh(
          new THREE.BoxGeometry(0.084, 0.012, 0.084),
          matteKeycap
        );
        key.position.set(-0.62 + c * 0.095, 0.086, -0.39 + r * 0.1);
        group.add(key);
      }
    }

    // Force-touch glass trackpad
    const pad = createBeveledSlab(0.56, 0.35, 0.008, 0.025, 0.004, bodyMat);
    pad.rotation.x = Math.PI / 2;
    pad.position.set(0, 0.079, 0.33);
    group.add(pad);

    // Display hinge & ultra-thin lid
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.07, -0.57);
    lidPivot.rotation.x = -0.28;

    const lid = createBeveledSlab(1.72, 1.1, 0.025, 0.06, 0.01, bodyMat);
    lid.position.set(0, 0.56, 0);
    lidPivot.add(lid);

    // Black glass bezel
    const bezel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.66, 1.04),
      new THREE.MeshPhysicalMaterial({
        color: 0x090a0c,
        roughness: 0.08,
        clearcoat: 1,
      })
    );
    bezel.position.set(0, 0.56, 0.023);
    lidPivot.add(bezel);

    // Active display panel
    const display = new THREE.Mesh(
      new THREE.PlaneGeometry(1.58, 0.96),
      screenMat
    );
    display.position.set(0, 0.56, 0.025);
    lidPivot.add(display);

    group.add(lidPivot);
  } else if (name.includes("keyboard")) {
    // 75% CNC Aluminum Keyboard Case
    const caseBody = createBeveledSlab(
      1.86,
      0.8,
      0.11,
      0.04,
      0.016,
      anodizedSilver
    );
    caseBody.rotation.x = -Math.PI / 2 + 0.11;
    caseBody.position.y = 0.09;
    group.add(caseBody);

    // Dark switch plate
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.02, 0.68),
      spaceBlack
    );
    plate.rotation.x = 0.11;
    plate.position.y = 0.14;
    group.add(plate);

    // Sculpted PBT keycaps
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 14; c++) {
        const isEsc = r === 0 && c === 0;
        const isMod = c === 0 || c === 13 || r === 4;
        const capMat = isEsc
          ? subtleAmberLed
          : isMod
          ? matteKeycap
          : lightKeycap;
        const cap = createBeveledSlab(0.098, 0.098, 0.045, 0.012, 0.008, capMat);
        cap.rotation.x = -Math.PI / 2 + 0.11;
        cap.position.set(
          -0.78 + c * 0.12,
          0.175 - r * 0.012,
          -0.25 + r * 0.12
        );
        group.add(cap);
      }
    }
  } else if (name.includes("mouse")) {
    // Sculpted ergonomic MX-style mouse
    const shellGeo = new THREE.SphereGeometry(0.42, 40, 28);
    shellGeo.scale(0.82, 0.52, 1.48);
    const shell = new THREE.Mesh(shellGeo, matteKeycap);
    shell.position.y = 0.2;
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);

    // Machined aluminum scroll wheel
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.05, 28),
      anodizedSilver
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.36, -0.24);
    group.add(wheel);

    // Subtle thumb wheel
    const thumbWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20),
      anodizedSilver
    );
    thumbWheel.position.set(-0.31, 0.21, -0.05);
    group.add(thumbWheel);
  } else {
    // Thunderbolt 4 Anodized Dock
    const dock = createBeveledSlab(
      1.48,
      0.62,
      0.18,
      0.035,
      0.015,
      anodizedSilver
    );
    dock.rotation.x = Math.PI / 2;
    dock.position.y = 0.11;
    group.add(dock);

    // Front recessed I/O strip
    const ioStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.09, 0.02),
      spaceBlack
    );
    ioStrip.position.set(0, 0.11, 0.32);
    group.add(ioStrip);

    for (let i = 0; i < 6; i++) {
      const port = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.035, 0.025),
        matteKeycap
      );
      port.position.set(-0.48 + i * 0.19, 0.11, 0.325);
      group.add(port);
    }

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 16, 16),
      subtleAmberLed
    );
    led.position.set(0.58, 0.11, 0.33);
    group.add(led);
  }

  return group;
}

export function Showroom3D({
  items,
  selectedIndex,
  onSelectIndex,
  viewRotation,
}: {
  items: Showroom3DItem[];
  selectedIndex: number | null;
  onSelectIndex: (index: number | null) => void;
  viewRotation: number;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [tags, setTags] = useState<ProjectedTag[]>([]);
  const [hovered, setHovered] = useState(false);

  const selectedRef = useRef<number | null>(selectedIndex);
  selectedRef.current = selectedIndex;

  const targetRotRef = useRef<number>(viewRotation);
  useEffect(() => {
    targetRotRef.current = viewRotation;
  }, [viewRotation]);

  const onSelectRef = useRef(onSelectIndex);
  onSelectRef.current = onSelectIndex;

  useEffect(() => {
    const container = mountRef.current;
    if (!container || items.length === 0) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc6c9cd);
    scene.fog = new THREE.Fog(0xc6c9cd, 11, 24);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 2.2, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Realistic studio HDR-like environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();

    // Soft studio key + fill lighting
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.35);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fillLight.position.set(-6, 4, -4);
    scene.add(fillLight);

    // Studio Floor & Brushed Steel Bench
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 35),
      new THREE.MeshStandardMaterial({
        color: 0xd2d5d9,
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const spacing = 3.2;
    const totalSpan = (items.length - 1) * spacing;
    const benchWidth = Math.max(20, totalSpan + 12);

    const brushedTex = createBrushedMetalTexture();
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(benchWidth, 0.07, 2.2),
      new THREE.MeshStandardMaterial({
        color: 0xb4b9c0,
        roughness: 0.35,
        metalness: 0.7,
        roughnessMap: brushedTex,
      })
    );
    rail.position.set(totalSpan / 2, -0.045, 0);
    rail.receiveShadow = true;
    scene.add(rail);

    const unitGroups: THREE.Group[] = [];
    items.forEach((item, idx) => {
      const unit = buildHardwareMesh(item, idx, brushedTex, textureLoader);
      unit.position.set(idx * spacing, 0, 0);
      unit.userData = { index: idx };
      scene.add(unit);
      unitGroups.push(unit);
    });

    let scrollX = ((items.length - 1) * spacing) / 2;
    let targetScrollX = scrollX;
    let isDragging = false;
    let dragStartX = 0;
    let dragMoved = 0;
    let inspectRotY = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getHitIndex = (clientX: number, clientY: number): number | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(unitGroups, true);
      if (hits.length === 0) return null;
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && obj.userData?.index === undefined) {
        obj = obj.parent;
      }
      return obj?.userData?.index ?? null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragMoved = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        dragStartX = e.clientX;
        dragMoved += Math.abs(dx);
        if (selectedRef.current !== null) {
          targetRotRef.current += dx * 0.012;
        } else {
          targetScrollX = Math.max(
            -0.5,
            Math.min(totalSpan + 0.5, targetScrollX - dx * 0.014)
          );
        }
      } else {
        const hit = getHitIndex(e.clientX, e.clientY);
        setHovered(hit !== null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragMoved < 6) {
        const hit = getHitIndex(e.clientX, e.clientY);
        if (hit !== null) {
          onSelectRef.current(hit);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (selectedRef.current !== null) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
        targetScrollX = Math.max(
          -0.5,
          Math.min(totalSpan + 0.5, targetScrollX + delta * 0.01)
        );
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const sel = selectedRef.current;

      if (sel !== null) {
        const targetX = sel * spacing;
        scrollX += (targetX - scrollX) * 0.09;
        const isDesktop = container.clientWidth >= 1024;
        camera.position.x +=
          (scrollX + (isDesktop ? 1.55 : 0) - camera.position.x) * 0.09;
        camera.position.z += (4.3 - camera.position.z) * 0.09;
        camera.position.y += (1.55 - camera.position.y) * 0.09;
        camera.lookAt(scrollX + (isDesktop ? 1.35 : 0), 0.65, 0);

        inspectRotY += (targetRotRef.current - inspectRotY) * 0.12;

        unitGroups.forEach((u, i) => {
          if (i === sel) {
            u.position.z += (0.85 - u.position.z) * 0.1;
            u.rotation.y = inspectRotY;
          } else {
            u.position.z += (-1.2 - u.position.z) * 0.08;
            u.rotation.y += (0.25 - u.rotation.y) * 0.08;
          }
        });
      } else {
        scrollX += (targetScrollX - scrollX) * 0.1;
        camera.position.x += (scrollX - camera.position.x) * 0.1;
        camera.position.z += (7.6 - camera.position.z) * 0.08;
        camera.position.y += (2.2 - camera.position.y) * 0.08;
        camera.lookAt(camera.position.x, 0.65, 0);

        unitGroups.forEach((u, i) => {
          u.position.z += (0 - u.position.z) * 0.08;
          u.rotation.y += ((i % 2 === 0 ? 0.35 : -0.3) - u.rotation.y) * 0.06;
        });
      }

      renderer.render(scene, camera);

      const w = container.clientWidth;
      const h = container.clientHeight;
      const nextTags: ProjectedTag[] = unitGroups.map((u, idx) => {
        tempVec.set(u.position.x, 1.55, u.position.z);
        tempVec.project(camera);
        const x = (tempVec.x * 0.5 + 0.5) * w;
        const y = (-tempVec.y * 0.5 + 0.5) * h;
        const visible =
          tempVec.z < 1 &&
          x > 40 &&
          x < w - 40 &&
          (sel === null || sel === idx);
        return {
          id: items[idx].id,
          x,
          y,
          visible,
          price: items[idx].price,
        };
      });
      setTags(nextTags);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      pmrem.dispose();
      brushedTex.dispose();
      renderer.dispose();
    };
  }, [items]);

  return (
    <div
      className={`relative h-full w-full select-none ${
        hovered ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <div ref={mountRef} className="h-full w-full" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {tags.map((t) =>
          t.visible ? (
            <div
              key={t.id}
              style={{
                transform: `translate(${t.x}px, ${t.y}px) translate(-50%, -100%)`,
              }}
              className="absolute left-0 top-0 flex flex-col items-center"
            >
              <div className="rounded-[2px] bg-[#fbfaf7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#15171a] shadow-[0_1px_0_rgba(0,0,0,0.06),0_4px_10px_rgba(20,24,30,0.18)]">
                {formatMoney(t.price)}
              </div>
              <div className="h-5 w-px bg-[#15171a]/45" />
              <div className="h-1 w-1 rounded-full bg-[#15171a]/70" />
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}
