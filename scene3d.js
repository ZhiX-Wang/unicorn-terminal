// UNICORN-01 // V4 Continuous One-Shot 3D Spatial Odyssey Engine (Cool Silver Architectural Void)
// Strictly monotonic forward Z-axis camera flight (Z: +6.8 -> -88.0):
//   Act 1 (u=0): Intact 80-plate Black Titanium Proton (Z = 0)
//   Act 2 (u=1): Fly THROUGH fractured Proton Gate -> Low-altitude flyover of tilted 3-Layer IC Flight Deck (Z = -3..-14)
//   Act 3 (u=2): Boundless Zero-G 6-Droplet Closed Orbital Ring Carousel (Z = -31.8)
//   Act 4 (u=3): Floating Cool-Silver Obsidian Monolith Corridor (Z = -48.5..-64.5, synced 1:1 with 5 Charter Imprints!)
//   Act 5 (u=4): Monumental Obsidian-Titanium Stele Culminating the Pillar Corridor (Z = -79.5)
//   Act 6 (u=5): Quiet Cool-Silver Horizon Wire & Contact Terminal (Z = -102)

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

// Camera spline anchor keyframes along strictly monotonic Z-axis (u = 0..5)
const CAM_STATIONS = [
  { pos: new THREE.Vector3(0, 0.16, 6.8),    look: new THREE.Vector3(0, 0.0, 0.0) },      // Act 1: Intact Proton
  { pos: new THREE.Vector3(0, 1.65, -0.6),   look: new THREE.Vector3(0, -1.65, -11.8) },  // Act 2: Low-Alt IC Flyover
  { pos: new THREE.Vector3(0, 0.72, -19.8),  look: new THREE.Vector3(0, 0.02, -31.8) },   // Act 3: 6-Droplet Closed Ring
  { pos: new THREE.Vector3(0, 0.16, -43.0),  look: new THREE.Vector3(0, 0.0, -58.0) },    // Act 4: Monolith Corridor
  { pos: new THREE.Vector3(0, 0.18, -67.6),  look: new THREE.Vector3(0, 0.0, -79.5) },    // Act 5: Monument Stele (Mid)
  { pos: new THREE.Vector3(0, 0.02, -71.0),  look: new THREE.Vector3(0, 0.0, -79.5) },    // Act 6: Inscribed Stele Face (Close)
];

export class UnicornThreeStage {
  constructor(canvas, worksData, callbacks) {
    this.canvas = canvas;
    this.worksData = worksData;
    this.cb = callbacks || {};

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.clock = new THREE.Clock();

    // Pointer & interaction state
    this.mouseNDC = new THREE.Vector2(0, 0);
    this.smoothMouse = new THREE.Vector2(0, 0);
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragTotalX = 0;
    this.dragTotalY = 0;
    this.dragAxisLock = null; // null | "x" | "y"
    this.activePointerType = "mouse";
    this.protonDragRotY = 0;
    this.protonDragRotX = 0;

    // Act 3 Orbital Ring Carousel State (closed 360° ring, magnetic detent snap)
    this.ringRadius = 4.55;
    this.ringAngle = 0;
    this.ringTargetAngle = 0;
    this.activeWorkIdx = 0;
    this.wheelSnapTimer = null;

    // Strictly monotonic continuous journey parameter u in [0, 5]
    this.scrollY = window.scrollY;
    this.targetU = 0;
    this.smoothU = 0;
    this.scrollVel = 0;
    this.burstFired = false;

    // 3D Station Groups along Z
    this.protonGroup = new THREE.Group();
    this.protonMixer = null;
    this.protonActions = [];
    this.protonDuration = 4.0;
    this.protonLoaded = false;

    // Act 2 IC circuit live pulse & faction EMP handles
    this.icHotMats = [];
    this.icSubtleMats = [];
    this.icColdMats = [];
    this.adventPulse = 0;
    this.empPulse = 0;

    // Act 3 Zero-G Closed Orbital Droplet Ring (Z = -31.8)
    this.constellationGroup = new THREE.Group();
    this.constellationGroup.position.set(0, 0.24, -31.8);
    this.constellationGroup.rotation.x = 0.145; // graceful tilted Saturn-ring perspective
    this.constellationRingPivot = new THREE.Group();
    this.constellationGroup.add(this.constellationRingPivot);
    this.dropletEntries = [];
    this.tetherLines = [];
    this.orbitalHaloMat = null;
    this.hoveredIdx = -1;
    this.dockedIdx = -1;

    // Act 4 Floating Cool-Silver Obsidian Monolith Corridor (Z = -48.5..-64.5)
    this.corridorGroup = new THREE.Group();
    this.corridorGroup.position.set(0, 0, -48.5);
    this.corridorSlits = []; // Array of arrays of slit materials indexed 0..4
    this.corridorPairs = []; // Pair wrapper nodes 0..4
    this.activeImprintIdx = 0;

    // Act 5 Monumental Obsidian-Titanium Stele (Z = -79.5, replaces repetitive final droplet!)
    this.steleGroup = new THREE.Group();
    this.steleGroup.position.set(0, 0.05, -79.5);
    this.steleSlitMats = [];
    this.steleWings = [];
    this.wallbreakerPulse = 0;
    this.wallbreakerLock = 0;

    // Act 6 Quiet Cool-Silver Horizon Wire floating cleanly in upper sky above finale contact hub (Z = -102)
    this.horizonGroup = new THREE.Group();
    this.horizonGroup.position.set(0, 3.65, -102.0);

    // Camera state
    this.camPos = CAM_STATIONS[0].pos.clone();
    this.camLook = CAM_STATIONS[0].look.clone();
    this.camTargetPos = CAM_STATIONS[0].pos.clone();
    this.camTargetLook = CAM_STATIONS[0].look.clone();
    this.tmpPos = new THREE.Vector3();
    this.tmpLook = new THREE.Vector3();
    this.tempVec = new THREE.Vector3();
    this.raycaster = new THREE.Raycaster();

    // Cached 6 act section anchors for exact monotonic u mapping
    this.actEls = [
      document.getElementById("act-opening"),
      document.getElementById("act-running"),
      document.getElementById("act-works"),
      document.getElementById("act-brain"),
      document.getElementById("act-wallbreaker"),
      document.getElementById("act-finale"),
    ];

    this.initRenderer();
    this.initCoolSilverEnvironment();
    this.initLights();
    this.buildHorizonFinale();
    this.applyResponsiveCamera();
    this.loadAssets();
    this.bindEvents();
    this.animate();
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    // Cool-silver atmospheric haze matching #dce1e8 backdrop so upcoming stations emerge organically from mist!
    this.scene.fog = new THREE.FogExp2(0xdce1e8, 0.025);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(38, this.width / this.height, 0.1, 180);
    this.camera.position.copy(this.camPos);

    this.scene.add(this.protonGroup);
    this.scene.add(this.constellationGroup);
    this.scene.add(this.corridorGroup);
    this.scene.add(this.steleGroup);
    this.scene.add(this.horizonGroup);
  }

  applyResponsiveCamera() {
    const aspect = this.width / Math.max(1, this.height);
    const isPortrait = aspect < 0.85;
    this.camera.fov = isPortrait ? 47 : 38;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    const ringSc = isPortrait ? 0.72 : 1.0;
    this.constellationGroup.scale.setScalar(ringSc);
    // Proportion the sculpted Obsidian Stele cleanly so Act 6 contact inscription fits inside its silver caliper bay
    this.steleGroup.scale.set(isPortrait ? 0.86 : 1.24, isPortrait ? 0.96 : 1.08, 1.0);
  }

  initCoolSilverEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    const envCanvas = document.createElement("canvas");
    envCanvas.width = 1024;
    envCanvas.height = 512;
    const ctx = envCanvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 0, envCanvas.height);
    grad.addColorStop(0.00, "#1c222e");
    grad.addColorStop(0.16, "#e4ebf5");
    grad.addColorStop(0.34, "#f5f8fd");
    grad.addColorStop(0.46, "#131822");
    grad.addColorStop(0.54, "#090c12");
    grad.addColorStop(0.68, "#253145");
    grad.addColorStop(0.82, "#12161f");
    grad.addColorStop(1.00, "#0b0e14");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, envCanvas.width, envCanvas.height);

    const sideBand = ctx.createLinearGradient(0, 0, envCanvas.width, 0);
    sideBand.addColorStop(0.00, "rgba(255,255,255,0)");
    sideBand.addColorStop(0.20, "rgba(235,244,255,0.28)");
    sideBand.addColorStop(0.32, "rgba(255,255,255,0)");
    sideBand.addColorStop(0.70, "rgba(180,210,255,0.18)");
    sideBand.addColorStop(0.82, "rgba(255,85,25,0.10)");
    sideBand.addColorStop(0.92, "rgba(255,255,255,0)");
    ctx.fillStyle = sideBand;
    ctx.fillRect(0, 0, envCanvas.width, envCanvas.height);

    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;

    const envRT = pmrem.fromEquirectangular(envTex);
    this.scene.environment = envRT.texture;
    envTex.dispose();
    pmrem.dispose();
  }

  initLights() {
    const key = new THREE.DirectionalLight(0xf2f7ff, 2.35);
    key.position.set(-5.8, 7.2, 6.4);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xc8dcff, 1.75);
    rim.position.set(6.4, 4.5, -5.2);
    this.scene.add(rim);

    const accent = new THREE.DirectionalLight(0xff5214, 0.7);
    accent.position.set(4.0, -4.5, 4.5);
    this.scene.add(accent);

    const hemi = new THREE.HemisphereLight(0xeef3fa, 0x1e2430, 0.92);
    this.scene.add(hemi);
  }

  // Act 6 Minimalist Horizon Line & Solitary Distant Beacon (subtly behind Stele wings)
  buildHorizonFinale() {
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-18, 0, 0),
      new THREE.Vector3(18, 0, 0),
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x5c6778,
      transparent: true,
      opacity: 0.45,
    });
    this.horizonGroup.add(new THREE.Line(lineGeo, lineMat));

    const dotGeo = new THREE.SphereGeometry(0.048, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xd93800 });
    this.horizonBeacon = new THREE.Mesh(dotGeo, dotMat);
    this.horizonGroup.add(this.horizonBeacon);
  }

  // Public interactive couplings
  triggerFactionPulse(side = "advent", power = 1.0) {
    if (side === "advent") {
      this.adventPulse = Math.min(1.5, Math.max(this.adventPulse, 1.0) * 0.5 + 0.9 * power);
    } else {
      this.empPulse = Math.min(1.5, Math.max(this.empPulse, 1.0) * 0.5 + 1.0 * power);
    }
  }

  setActiveImprint(idx) {
    this.activeImprintIdx = idx;
  }

  triggerWallbreakerPulse(engaged = true) {
    this.wallbreakerPulse = 1.0;
    this.wallbreakerLock = engaged ? 1.0 : 0.0;
  }

  _notifyActiveWork(idx) {
    const n = this.worksData.length;
    if (n === 0) return;
    const cleanIdx = ((idx % n) + n) % n;
    if (cleanIdx !== this.activeWorkIdx) {
      this.activeWorkIdx = cleanIdx;
      if (this.cb.onActiveWorkChange) {
        this.cb.onActiveWorkChange(cleanIdx, this.worksData[cleanIdx]);
      }
    }
  }

  // Step the 3D orbital droplet ring forward (+1) or backward (-1) with shortest wrap-around
  stepWorkRing(deltaSteps = 1) {
    const n = this.worksData.length;
    if (n === 0) return;
    const stepRad = (Math.PI * 2) / n;
    const nextIdx = ((this.activeWorkIdx + deltaSteps) % n + n) % n;
    // Align target cleanly to exact slot multiple while rotating continuously
    const curSlot = Math.round(-this.ringTargetAngle / stepRad);
    this.ringTargetAngle = -(curSlot + deltaSteps) * stepRad;
    this._notifyActiveWork(nextIdx);
  }

  // Shortest-path rotation to place droplet `idx` cleanly at front-center of the 3D ring
  rotateToWork(idx) {
    const n = this.worksData.length;
    if (n === 0) return;
    const stepRad = (Math.PI * 2) / n;
    const targetBase = -idx * stepRad;
    let diff = (targetBase - this.ringTargetAngle) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    this.ringTargetAngle += diff;
    this._notifyActiveWork(idx);
  }

  // Magnetic detent snap after free mouse drag / trackpad horizontal swipe / touch swipe
  snapRingToNearest() {
    const n = this.worksData.length;
    if (n === 0) return;
    const stepRad = (Math.PI * 2) / n;
    const nearestSlot = Math.round(-this.ringTargetAngle / stepRad);
    this.ringTargetAngle = -nearestSlot * stepRad;
    const idx = ((nearestSlot % n) + n) % n;
    this._notifyActiveWork(idx);
  }

  // Rotate droplet to front-center & dock camera for Cinema Detail Panel
  focusAndDockWork(idx) {
    const entry = this.dropletEntries[idx];
    if (!entry) return;
    this.rotateToWork(idx);
    this.dockedIdx = idx;
  }

  undockWork() {
    this.dockedIdx = -1;
    if (this.cb.onHoverChange) this.cb.onHoverChange(-1, null);
  }

  loadAssets() {
    const loader = new GLTFLoader();

    // 1. Act 1 & Act 2 Asset: 80-Plate Proton -> 3-Layer Suspended Architectural IC Flight Deck!
    loader.load(
      "./blender/01_proton/sophon_proton_v3.glb",
      (gltf) => {
        const model = gltf.scene;
        this.icHotMats = [];
        this.icSubtleMats = [];
        this.icColdMats = [];

        model.traverse((node) => {
          if (node.isMesh && node.material) {
            node.material = node.material.clone();
            node.material.envMapIntensity = 1.65;
            const n = (node.name || "").toLowerCase();

            if (n.includes("plate")) {
              node.material.color.setRGB(0.048, 0.055, 0.070);
              node.material.metalness = 0.96;
              node.material.roughness = 0.17;
            } else if (n.includes("sophon_core") || n === "sphere") {
              node.material.color.setRGB(0.015, 0.018, 0.026);
              node.material.metalness = 1.0;
              node.material.roughness = 0.05;
              node.material.emissive = new THREE.Color(0x000000);
              node.material.emissiveIntensity = 0.0;
            } else if (
              n.includes("signalbus_hot") ||
              n.includes("l2_signaltrace") ||
              n.includes("verticalvias_hot") ||
              n.includes("ring_copper")
            ) {
              node.material.color.setRGB(0.95, 0.34, 0.08);
              node.material.emissive = new THREE.Color(0xff4200);
              node.material.emissiveIntensity = 1.75;
              this.icHotMats.push(node.material);
            } else if (n.includes("signalbus_subtle")) {
              node.material.color.setRGB(0.75, 0.34, 0.16);
              node.material.emissive = new THREE.Color(0xd93800);
              node.material.emissiveIntensity = 0.65;
              this.icSubtleMats.push(node.material);
            } else if (n.includes("signalbus_cold")) {
              node.material.color.setRGB(0.82, 0.87, 0.94);
              node.material.metalness = 0.96;
              node.material.roughness = 0.14;
              node.material.emissive = new THREE.Color(0x9bb8e8);
              node.material.emissiveIntensity = 0.25;
              this.icColdMats.push(node.material);
            } else if (n.includes("heatfins") || n.includes("suspendedframes") || n.includes("silvergrid") || n.includes("verticalvias_silver")) {
              node.material.color.setRGB(0.78, 0.82, 0.89);
              node.material.metalness = 0.98;
              node.material.roughness = 0.14;
            } else if (n.includes("substrate") || n.includes("coredies")) {
              node.material.color.setRGB(0.036, 0.043, 0.058);
              node.material.metalness = 0.94;
              node.material.roughness = 0.18;
            }
          }
        });

        this.protonGroup.add(model);

        if (gltf.animations && gltf.animations.length > 0) {
          this.protonMixer = new THREE.AnimationMixer(model);
          this.protonActions = [];
          let maxDur = 0;
          gltf.animations.forEach((clip) => {
            const action = this.protonMixer.clipAction(clip);
            action.setLoop(THREE.LoopOnce);
            action.clampWhenFinished = true;
            action.timeScale = 0;
            action.play();
            this.protonActions.push(action);
            if (clip.duration > maxDur) maxDur = clip.duration;
          });
          this.protonDuration = Math.max(0.1, maxDur);
          this.protonMixer.update(0);
        }

        this.protonLoaded = true;
        if (this.cb.onAssetsReady) this.cb.onAssetsReady("proton");
        loadSecondary();
      },
      undefined,
      (err) => {
        console.error("Proton V3 GLB load failed:", err);
        loadSecondary();
      }
    );

    const loadSecondary = () => {
    // 2. Act 3 (6-Droplet Closed Orbital Ring)
    loader.load(
      "./blender/03_droplet_artifact/droplet_artifact.glb",
      (gltf) => {
        const masterScene = gltf.scene;
        const clips = gltf.animations || [];
        this.buildInfiniteDropletConstellation(masterScene, clips);
        if (this.cb.onAssetsReady) this.cb.onAssetsReady("droplets");
      },
      undefined,
      (err) => console.error("Droplet GLB load failed:", err)
    );

    // 3. Act 4 Asset: Floating Cool-Silver Obsidian Monolith Corridor!
    loader.load(
      "./blender/04_monolith_corridor/monolith_corridor.glb",
      (gltf) => {
        const model = gltf.scene;
        this.corridorSlits = [[], [], [], [], []];
        this.corridorPairs = [null, null, null, null, null];

        model.traverse((node) => {
          const n = node.name || "";
          const nl = n.toLowerCase();
          const pairMatch = n.match(/MonolithPair_0(\d)/);
          if (pairMatch) {
            const idx = Number(pairMatch[1]);
            if (idx >= 0 && idx < 5) this.corridorPairs[idx] = node;
          }

          if (node.isMesh && node.material) {
            node.material = node.material.clone();
            node.material.envMapIntensity = 1.65;

            const slitMatch = n.match(/MonolithSlit_0(\d)/);
            if (slitMatch) {
              const idx = Number(slitMatch[1]);
              node.material.color.setRGB(0.96, 0.34, 0.08);
              node.material.emissive = new THREE.Color(0xff4200);
              node.material.emissiveIntensity = idx === 0 ? 3.2 : 0.45;
              if (idx >= 0 && idx < 5) this.corridorSlits[idx].push(node.material);
            } else if (nl.includes("trim") || nl.includes("caliper")) {
              node.material.color.setRGB(0.76, 0.81, 0.88);
              node.material.metalness = 0.98;
              node.material.roughness = 0.14;
            } else {
              node.material.color.setRGB(0.042, 0.049, 0.064);
              node.material.metalness = 0.96;
              node.material.roughness = 0.18;
            }
          }
        });

        this.corridorGroup.add(model);
        if (this.cb.onAssetsReady) this.cb.onAssetsReady("corridor");
      },
      undefined,
      (err) => console.error("Monolith Corridor GLB load failed:", err)
    );

    // 4. Act 5 & Act 6 Asset: Blender-Sculpted Culminating Obsidian-Titanium Monument Stele!
    loader.load(
      "./blender/05_obsidian_stele/monolith_stele.glb?v=5",
      (gltf) => {
        const model = gltf.scene;
        this.steleSlitMats = [];
        this.steleWings = [];

        model.traverse((node) => {
          const n = node.name || "";
          const nl = n.toLowerCase();
          if (n === "Stele_Wing_L" || n === "Stele_Wing_R") {
            const side = n.endsWith("_L") ? -1 : 1;
            this.steleWings.push({ mesh: node, side, baseX: node.position.x });
          }

          if (node.isMesh && node.material) {
            node.material = node.material.clone();
            node.material.envMapIntensity = 1.75;
            if (nl.includes("slit")) {
              node.material.color.setRGB(0.96, 0.34, 0.08);
              node.material.emissive = new THREE.Color(0xff4200);
              node.material.emissiveIntensity = 1.85;
              this.steleSlitMats.push(node.material);
            } else if (nl.includes("trim") || nl.includes("silver")) {
              node.material.color.setRGB(0.78, 0.83, 0.90);
              node.material.metalness = 0.98;
              node.material.roughness = 0.13;
            } else if (nl.includes("tablet")) {
              node.material.color.setRGB(0.025, 0.031, 0.044);
              node.material.metalness = 0.94;
              node.material.roughness = 0.24;
            } else {
              node.material.color.setRGB(0.040, 0.047, 0.062);
              node.material.metalness = 0.96;
              node.material.roughness = 0.17;
            }
          }
        });

        this.steleGroup.add(model);
        if (this.cb.onAssetsReady) this.cb.onAssetsReady("stele");
      },
      undefined,
      (err) => console.error("Obsidian Stele GLB load failed:", err)
    );
    };
  }

  styleDropletClone(clone, ringCollector = null) {
    clone.traverse((node) => {
      if (node.isMesh && node.material) {
        node.material = node.material.clone();
        node.material.envMapIntensity = 2.0;
        const n = (node.name || "").toLowerCase();
        if (n.includes("droplet")) {
          node.material.color.setRGB(0.46, 0.50, 0.57);
          node.material.metalness = 1.0;
          node.material.roughness = 0.032;
        } else if (n.includes("shard")) {
          node.material.color.setRGB(0.048, 0.055, 0.070);
          node.material.metalness = 0.96;
          node.material.roughness = 0.18;
        } else if (n.includes("gravityring") || (n.includes("环体") && !n.includes("001"))) {
          node.material.color.setRGB(0.96, 0.34, 0.08);
          node.material.emissive = new THREE.Color(0xff4200);
          node.material.emissiveIntensity = 1.85;
          if (ringCollector) ringCollector.push(node.material);
        }
      }
    });
  }

  buildInfiniteDropletConstellation(masterScene, clips) {
    const count = this.worksData.length;
    const R = this.ringRadius;
    const stepRad = (Math.PI * 2) / count;
    const centers = [];

    this.worksData.forEach((work, i) => {
      const clone = SkeletonUtils.clone(masterScene);
      this.styleDropletClone(clone);

      const wrapper = new THREE.Group();
      wrapper.add(clone);

      // True 3D closed orbital ring: i = 0 sits cleanly at front-center (+Z = +R)
      const slotAngle = i * stepRad;
      const x = Math.sin(slotAngle) * R;
      const y = Math.sin(i * 2.094) * 0.12;
      const z = Math.cos(slotAngle) * R;
      wrapper.position.set(x, y, z);

      const baseScale = 0.84;
      wrapper.scale.setScalar(baseScale);

      // Tangent orbital heading with subtle heroic specular cant
      const baseRot = new THREE.Euler(0.05, slotAngle - 0.52, 0.0);
      wrapper.rotation.copy(baseRot);

      const hitGeo = new THREE.SphereGeometry(1.22, 16, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.workIndex = i;
      wrapper.add(hitMesh);

      let mixer = null;
      const actions = [];
      let lockDuration = 1.0;
      if (clips.length > 0) {
        mixer = new THREE.AnimationMixer(clone);
        clips.forEach((clip) => {
          const act = mixer.clipAction(clip);
          act.setLoop(THREE.LoopOnce);
          act.clampWhenFinished = true;
          act.timeScale = 0;
          act.play();
          actions.push(act);
          if (clip.duration > lockDuration) lockDuration = clip.duration;
        });
        mixer.update(0);
      }

      this.constellationRingPivot.add(wrapper);
      centers.push(new THREE.Vector3(x, y, z));

      this.dropletEntries.push({
        root: wrapper,
        clone,
        hitMesh,
        mixer,
        actions,
        lockDuration,
        lockWeight: 0,
        slotAngle,
        basePos: new THREE.Vector3(x, y, z),
        baseRot,
        baseScale,
        phase: i * 1.55,
        work,
        index: i,
      });
    });

    // Whisper-thin continuous closed titanium orbital track encircling all 6 droplets
    const haloGeo = new THREE.TorusGeometry(R, 0.011, 10, 144);
    this.orbitalHaloMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x637082),
      metalness: 0.92,
      roughness: 0.22,
      transparent: true,
      opacity: 0.42,
    });
    const haloMesh = new THREE.Mesh(haloGeo, this.orbitalHaloMat);
    haloMesh.rotation.x = Math.PI * 0.5;
    haloMesh.position.y = -0.32;
    this.constellationRingPivot.add(haloMesh);

    // Closed circular gravity arc tethers linking 0->1->2->3->4->5->0
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      const a0 = i * stepRad;
      const a1 = a0 + stepRad;
      const pts = [];
      const segs = 24;
      for (let s = 0; s <= segs; s++) {
        const f = s / segs;
        const a = a0 + (a1 - a0) * f;
        const arcR = R + Math.sin(f * Math.PI) * 0.14;
        const ay = THREE.MathUtils.lerp(centers[i].y, centers[next].y, f) - Math.sin(f * Math.PI) * 0.12;
        pts.push(new THREE.Vector3(Math.sin(a) * arcR, ay, Math.cos(a) * arcR));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x5c687a : 0xd93800,
        transparent: true,
        opacity: 0.44,
      });
      const line = new THREE.Line(geo, mat);
      this.constellationRingPivot.add(line);
      this.tetherLines.push(line);
    }

    if (this.cb.onActiveWorkChange && this.worksData[0]) {
      this.cb.onActiveWorkChange(0, this.worksData[0]);
    }
  }

  bindEvents() {
    window.addEventListener("resize", () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.applyResponsiveCamera();
      this.renderer.setSize(this.width, this.height, false);
    }, { passive: true });

    window.addEventListener("scroll", () => {
      this.scrollY = window.scrollY;
    }, { passive: true });

    // Dual-axis wheel handler:
    // - Vertical wheel scrolls the page normally
    // - Trackpad two-finger horizontal swipe (deltaX) spins the 3D droplet ring cleanly!
    window.addEventListener("wheel", (e) => {
      this.scrollVel = Math.min(180, this.scrollVel + Math.abs(e.deltaY) * 0.45);

      const inWorks = this.smoothU > 1.52 && this.smoothU < 2.52 && this.dockedIdx === -1;
      if (!inWorks) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isShiftHoriz = e.shiftKey && absY > 2;
      const horizDelta = isShiftHoriz ? e.deltaY : absX > absY * 1.1 && absX > 2 ? e.deltaX : 0;

      if (horizDelta !== 0) {
        e.preventDefault();
        this.ringTargetAngle -= horizDelta * 0.0052;

        // Live-update active index highlight while spinning
        const n = this.worksData.length;
        if (n > 0) {
          const stepRad = (Math.PI * 2) / n;
          const liveSlot = Math.round(-this.ringTargetAngle / stepRad);
          this._notifyActiveWork(((liveSlot % n) + n) % n);
        }

        clearTimeout(this.wheelSnapTimer);
        this.wheelSnapTimer = setTimeout(() => this.snapRingToNearest(), 150);
      }
    }, { passive: false });

    // Keyboard ArrowLeft / ArrowRight spins the 3D droplet ring when viewing Act 3
    window.addEventListener("keydown", (e) => {
      const inWorks = this.smoothU > 1.52 && this.smoothU < 2.52;
      if (!inWorks) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        this.stepWorkRing(1);
        if (this.dockedIdx !== -1 && this.cb.onWorkDock) {
          this.dockedIdx = this.activeWorkIdx;
          this.cb.onWorkDock(this.worksData[this.dockedIdx], this.dockedIdx);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.stepWorkRing(-1);
        if (this.dockedIdx !== -1 && this.cb.onWorkDock) {
          this.dockedIdx = this.activeWorkIdx;
          this.cb.onWorkDock(this.worksData[this.dockedIdx], this.dockedIdx);
        }
      }
    });

    window.addEventListener("pointermove", (e) => {
      this.mouseNDC.x = (e.clientX / this.width) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / this.height) * 2 + 1;

      if (!this.isDragging) return;

      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragTotalX += dx;
      this.dragTotalY += dy;

      // For touchscreens, lock horizontal vs vertical axis cleanly so vertical page scroll is NEVER blocked!
      if (!this.dragAxisLock && Math.hypot(this.dragTotalX, this.dragTotalY) > 10) {
        this.dragAxisLock = Math.abs(this.dragTotalX) > Math.abs(this.dragTotalY) * 1.15 ? "x" : "y";
      }

      if (this.smoothU > 1.52 && this.smoothU < 2.52 && this.dockedIdx === -1) {
        if (this.activePointerType !== "touch" || this.dragAxisLock === "x") {
          // Spin closed 360° orbital droplet ring smoothly!
          this.ringTargetAngle += dx * 0.0085;
          const n = this.worksData.length;
          if (n > 0) {
            const stepRad = (Math.PI * 2) / n;
            const liveSlot = Math.round(-this.ringTargetAngle / stepRad);
            this._notifyActiveWork(((liveSlot % n) + n) % n);
          }
        }
      } else if (this.smoothU < 0.55) {
        if (this.activePointerType !== "touch" || this.dragAxisLock === "x") {
          // Hand-orbit intact 3D Proton in Act 1
          this.protonDragRotY += dx * 0.008;
          this.protonDragRotX = THREE.MathUtils.clamp(this.protonDragRotX + dy * 0.006, -0.7, 0.7);
        }
      }
    }, { passive: true });

    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, input, .modal-card, .dock-panel, .directive-stage, .clash-arena, .bio-cell, .hr-monitor, .imprint-body, .timeline-viewport, .works-control-deck")) {
        return;
      }
      this.isDragging = true;
      this.activePointerType = e.pointerType || "mouse";
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragTotalX = 0;
      this.dragTotalY = 0;
      this.dragAxisLock = null;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointerup", (e) => {
      if (!this.isDragging) return;
      const totalDist = this.pointerDownPos
        ? Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y)
        : 999;
      const wasClick = totalDist < 9;
      const wasHorizSwipe = this.dragAxisLock === "x" && Math.abs(this.dragTotalX) >= 24;
      const swipeDir = this.dragTotalX < 0 ? 1 : -1;
      const inWorks = this.smoothU > 1.52 && this.smoothU < 2.52 && this.dockedIdx === -1;

      this.isDragging = false;
      this.dragAxisLock = null;

      if (inWorks) {
        if (wasClick) {
          // Always raycast from exact tap/click position (crucial for mobile touch where hover never fires!)
          this.mouseNDC.x = (e.clientX / this.width) * 2 - 1;
          this.mouseNDC.y = -(e.clientY / this.height) * 2 + 1;
          this.raycaster.setFromCamera(this.mouseNDC, this.camera);
          const hitMeshes = this.dropletEntries.map((d) => d.hitMesh);
          const hits = this.raycaster.intersectObjects(hitMeshes, false);
          const clickedIdx = hits.length > 0 ? hits[0].object.userData.workIndex : -1;
          if (clickedIdx !== -1) {
            this.focusAndDockWork(clickedIdx);
            const entry = this.dropletEntries[clickedIdx];
            if (this.cb.onWorkDock) this.cb.onWorkDock(entry.work, clickedIdx);
          }
        } else if (wasHorizSwipe) {
          // If quick flick didn't cross a full half-slot, advance 1 crisp detent; otherwise snap nearest!
          const n = this.worksData.length;
          const stepRad = (Math.PI * 2) / Math.max(1, n);
          const curSlot = Math.round(-this.ringTargetAngle / stepRad);
          const nearestIdx = ((curSlot % n) + n) % n;
          if (Math.abs(this.dragTotalX) < 110 && nearestIdx === this.activeWorkIdx) {
            this.stepWorkRing(swipeDir);
          } else {
            this.snapRingToNearest();
          }
        } else {
          this.snapRingToNearest();
        }
      }
    });

    window.addEventListener("pointercancel", () => {
      if (this.isDragging && this.smoothU > 1.52 && this.smoothU < 2.52 && this.dockedIdx === -1) {
        this.snapRingToNearest();
      }
      this.isDragging = false;
      this.dragAxisLock = null;
    });
  }

  // Computes strictly monotonic continuous journey coordinate u in [0.0, 5.0] from actual DOM section positions!
  computeMonotonicScrollU() {
    const vh = this.height;
    const probeY = this.scrollY + vh * 0.45;
    const centers = this.actEls.map((el, i) => {
      if (!el) return i * vh;
      return el.offsetTop + Math.min(el.offsetHeight, vh) * 0.45;
    });

    if (probeY <= centers[0]) return 0;
    const last = centers.length - 1;
    if (probeY >= centers[last]) return last;

    for (let i = 0; i < last; i++) {
      if (probeY >= centers[i] && probeY <= centers[i + 1]) {
        const span = Math.max(1, centers[i + 1] - centers[i]);
        return i + (probeY - centers[i]) / span;
      }
    }
    return 0;
  }

  sampleCameraPath(u, outPos, outLook) {
    const clamped = THREE.MathUtils.clamp(u, 0, CAM_STATIONS.length - 1);
    const i0 = Math.min(CAM_STATIONS.length - 2, Math.floor(clamped));
    const i1 = i0 + 1;
    const f = clamped - i0;
    // Smoothstep easing between acts for buttery cinema inertia without losing monotonic forward velocity!
    const s = f * f * (3 - 2 * f);
    outPos.lerpVectors(CAM_STATIONS[i0].pos, CAM_STATIONS[i1].pos, s);
    outLook.lerpVectors(CAM_STATIONS[i0].look, CAM_STATIONS[i1].look, s);
  }

  updateRaycast() {
    const inWorksZone = this.smoothU > 1.62 && this.smoothU < 2.45;
    if (!inWorksZone || this.dropletEntries.length === 0) {
      if (this.hoveredIdx !== -1) {
        this.hoveredIdx = -1;
        document.body.style.cursor = "";
        if (this.cb.onHoverChange) this.cb.onHoverChange(-1, null);
      }
      return;
    }

    if (this.dockedIdx !== -1) {
      document.body.style.cursor = "";
      return;
    }

    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    const hitMeshes = this.dropletEntries.map((d) => d.hitMesh);
    const hits = this.raycaster.intersectObjects(hitMeshes, false);

    const newIdx = hits.length > 0 ? hits[0].object.userData.workIndex : -1;
    if (newIdx !== this.hoveredIdx) {
      this.hoveredIdx = newIdx;
      document.body.style.cursor = newIdx !== -1 ? "pointer" : "grab";
      if (this.cb.onHoverChange) {
        const entry = newIdx !== -1 ? this.dropletEntries[newIdx] : null;
        this.cb.onHoverChange(newIdx, entry ? { work: entry.work } : null);
      }
    }
  }

  updateICLiveSignals(t) {
    this.adventPulse *= 0.92;
    this.empPulse *= 0.89;
    if (this.adventPulse < 0.005) this.adventPulse = 0;
    if (this.empPulse < 0.005) this.empPulse = 0;

    const liveWave = 0.5 + 0.5 * Math.sin(t * 2.6);
    const empFlicker = this.empPulse > 0.04 ? (Math.sin(t * 95) > -0.15 ? 1 : 0.15) : 0;

    for (let i = 0; i < this.icHotMats.length; i++) {
      const m = this.icHotMats[i];
      if (this.empPulse > 0.08) {
        m.emissive.setRGB(0.18, 0.38, 0.95);
        m.emissiveIntensity = Math.max(0.08, (1 - this.empPulse * 0.85) * empFlicker);
      } else {
        m.emissive.setHex(0xff4200);
        m.emissiveIntensity = 1.45 + liveWave * 0.55 + this.adventPulse * 3.2;
      }
    }

    for (let i = 0; i < this.icSubtleMats.length; i++) {
      const m = this.icSubtleMats[i];
      if (this.empPulse > 0.06) {
        m.emissive.setHex(0x1652f0);
        m.emissiveIntensity = 1.6 + this.empPulse * 2.4 * empFlicker;
      } else {
        m.emissive.setHex(0xd93800);
        m.emissiveIntensity = 0.55 + (1 - liveWave) * 0.35 + this.adventPulse * 2.2;
      }
    }

    for (let i = 0; i < this.icColdMats.length; i++) {
      const m = this.icColdMats[i];
      if (this.empPulse > 0.04) {
        m.emissive.setHex(0x2d7bff);
        m.emissiveIntensity = 1.2 + this.empPulse * 3.6 * empFlicker;
      } else {
        m.emissive.setHex(0x9bb8e8);
        m.emissiveIntensity = 0.22 + liveWave * 0.28;
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const t = this.clock.getElapsedTime();
    this.scrollVel *= 0.86;
    this.smoothMouse.lerp(this.mouseNDC, 0.06);

    // 1. Update strictly monotonic forward progress u in [0, 5]
    this.targetU = this.computeMonotonicScrollU();
    this.smoothU += (this.targetU - this.smoothU) * 0.085;

    // One-time burst trigger passing through Proton Gate (u ~ 0.36)
    if (!this.burstFired && this.targetU > 0.36 && this.scrollVel > 32) {
      this.burstFired = true;
      if (this.cb.onUnfoldBurst) this.cb.onUnfoldBurst();
    } else if (this.targetU < 0.08) {
      this.burstFired = false;
    }

    // Auto-undock if user scrolls away from Act 3
    if (this.dockedIdx !== -1 && (this.smoothU < 1.55 || this.smoothU > 2.55)) {
      this.undockWork();
      if (this.cb.onForceUndock) this.cb.onForceUndock();
    }

    // 2. STATION 0 & 1: PROTON -> MONOTONICALLY UNFOLDED 3-LAYER IC FLIGHT DECK (NEVER RE-FOLDS!)
    const showProtonIC = this.protonLoaded && this.smoothU < 1.85;
    this.protonGroup.visible = showProtonIC;

    if (showProtonIC && this.protonMixer) {
      // Strictly clamped at 1.0 once past Act 2 -> NEVER folds back into a sphere!
      const unfold = THREE.MathUtils.clamp(this.smoothU, 0, 1);
      const scrubSec = unfold * 0.965 * this.protonDuration;
      for (let i = 0; i < this.protonActions.length; i++) {
        this.protonActions[i].time = scrubSec;
      }
      this.protonMixer.update(0);
      this.updateICLiveSignals(t);

      // Smoothly pitch the unfolded 3-Layer IC downward into a dramatic low-altitude silicon runway!
      const pitchDeck = THREE.MathUtils.lerp(0.0, -1.04, Math.pow(unfold, 1.35));
      const deckY = THREE.MathUtils.lerp(Math.sin(t * 0.85) * 0.06, -1.95, unfold);
      const deckZ = THREE.MathUtils.lerp(0.0, -7.8, unfold);

      const isDesktop = this.width > 960;
      const baseSc = THREE.MathUtils.lerp(isDesktop ? 1.18 : 0.88, isDesktop ? 1.42 : 0.96, unfold);
      const punch = 1 + this.adventPulse * 0.03 - this.empPulse * 0.025;
      this.protonGroup.scale.setScalar(baseSc * punch);

      const empJitterX = this.empPulse > 0.04 ? (Math.random() - 0.5) * 0.28 * this.empPulse : 0;
      const empJitterY = this.empPulse > 0.04 ? (Math.random() - 0.5) * 0.12 * this.empPulse : 0;
      this.protonGroup.position.set(empJitterX, deckY + empJitterY, deckZ);

      const dragWeight = Math.max(0, 1 - unfold * 1.4);
      const idleSpin = t * 0.12 * dragWeight;
      this.protonGroup.rotation.set(
        pitchDeck + this.protonDragRotX * dragWeight - this.smoothMouse.y * 0.08,
        idleSpin + this.protonDragRotY * dragWeight + this.smoothMouse.x * (0.28 * dragWeight + 0.08),
        0
      );
    }

    // 3. STATION 2: 6-DROPLET CLOSED ORBITAL RING CAROUSEL (Z = -31.8)
    const showConstellation = this.dropletEntries.length > 0 && this.smoothU > 0.95 && this.smoothU < 3.45;
    this.constellationGroup.visible = showConstellation;

    if (showConstellation) {
      this.ringAngle += (this.ringTargetAngle - this.ringAngle) * 0.095;
      this.constellationRingPivot.rotation.y = this.ringAngle;

      this.dropletEntries.forEach((entry, idx) => {
        const isDocked = idx === this.dockedIdx;
        const isHovered = idx === this.hoveredIdx;
        const isFront = idx === this.activeWorkIdx;
        const isFocused = isDocked || isHovered || (this.dockedIdx === -1 && this.hoveredIdx === -1 && isFront);

        const targetLock = isDocked || isHovered ? 1.0 : isFront ? 0.36 : 0.0;
        entry.lockWeight += (targetLock - entry.lockWeight) * 0.12;
        if (entry.mixer && entry.actions) {
          const lockSec = entry.lockWeight * entry.lockDuration * 0.98;
          for (let a = 0; a < entry.actions.length; a++) {
            entry.actions[a].time = lockSec;
          }
          entry.mixer.update(0);
        }

        const bobY = Math.sin(t * 0.95 + entry.phase) * 0.08;
        const radialLift = isDocked ? 0.24 : isHovered ? 0.14 : isFront ? 0.08 : 0.0;
        entry.root.position.x = entry.basePos.x + Math.sin(entry.slotAngle) * radialLift;
        entry.root.position.y = entry.basePos.y + bobY;
        entry.root.position.z = entry.basePos.z + Math.cos(entry.slotAngle) * radialLift;

        const targetScale =
          entry.baseScale *
          (isDocked ? 1.24 : isHovered ? 1.16 : isFront ? 1.09 : this.dockedIdx !== -1 ? 0.76 : 0.86);
        const curS = entry.root.scale.x + (targetScale - entry.root.scale.x) * 0.09;
        entry.root.scale.setScalar(curS);

        const targetRotY =
          entry.baseRot.y +
          (isFocused
            ? Math.sin(t * 0.65) * 0.18 + this.smoothMouse.x * 0.22
            : Math.sin(t * 0.35 + entry.phase) * 0.12);
        const targetRotX =
          entry.baseRot.x + (isFocused ? -this.smoothMouse.y * 0.16 : Math.cos(t * 0.4 + entry.phase) * 0.05);
        entry.root.rotation.y += (targetRotY - entry.root.rotation.y) * 0.07;
        entry.root.rotation.x += (targetRotX - entry.root.rotation.x) * 0.07;
      });

      const lineOpacity = this.dockedIdx !== -1 ? 0.12 : 0.44;
      this.tetherLines.forEach((line) => {
        line.material.opacity = lineOpacity;
      });
      if (this.orbitalHaloMat) {
        this.orbitalHaloMat.opacity = this.dockedIdx !== -1 ? 0.14 : 0.42;
      }
    }

    // 4. STATION 3: FLOATING COOL-SILVER OBSIDIAN MONOLITH CORRIDOR (Z = -48.5..-64.5)
    const showCorridor = this.smoothU > 1.85 && this.smoothU < 4.55;
    this.corridorGroup.visible = showCorridor;

    if (showCorridor) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      for (let i = 0; i < 5; i++) {
        const isLit = i === this.activeImprintIdx;
        const mats = this.corridorSlits[i] || [];
        const targetEmit = isLit ? 3.2 + pulse * 1.1 : 0.38;
        for (let j = 0; j < mats.length; j++) {
          mats[j].emissiveIntensity += (targetEmit - mats[j].emissiveIntensity) * 0.12;
        }
        // Subtle vertical levitation breath on each monolith gate
        const pairNode = this.corridorPairs[i];
        if (pairNode) {
          const targetY = Math.sin(t * 0.65 + i * 1.1) * 0.10 + (isLit ? 0.16 : 0.0);
          pairNode.position.y += (targetY - pairNode.position.y) * 0.08;
        }
      }
    }

    // 5. STATION 4 & 5: BLENDER-SCULPTED OBSIDIAN-TITANIUM STELE (Act 5 mid-shot -> Act 6 inscribed close-up!)
    const showStele = this.smoothU > 2.85;
    this.steleGroup.visible = showStele;

    if (showStele) {
      this.wallbreakerPulse *= 0.91;
      if (this.wallbreakerPulse < 0.005) this.wallbreakerPulse = 0;

      // Calm down hover & tilt as camera locks onto the Stele's carved inscription face in Act 6 (u -> 5)
      const finaleCalm = THREE.MathUtils.clamp((this.smoothU - 4.15) / 0.85, 0, 1);
      const motionScale = 1.0 - finaleCalm * 0.72;

      this.steleGroup.position.y = Math.sin(t * 0.62) * 0.07 * motionScale;
      const targetRotY = this.smoothMouse.x * 0.09 * motionScale;
      const targetRotX = -this.smoothMouse.y * 0.045 * motionScale;
      this.steleGroup.rotation.y += (targetRotY - this.steleGroup.rotation.y) * 0.06;
      this.steleGroup.rotation.x += (targetRotX - this.steleGroup.rotation.x) * 0.06;

      const emitVal =
        (1.45 - finaleCalm * 0.45) +
        this.wallbreakerLock * 2.0 +
        this.wallbreakerPulse * 3.4 +
        Math.sin(t * 1.9) * 0.28;
      for (let i = 0; i < this.steleSlitMats.length; i++) {
        this.steleSlitMats[i].emissiveIntensity = emitVal;
      }

      for (let i = 0; i < this.steleWings.length; i++) {
        const w = this.steleWings[i];
        const spread = this.wallbreakerLock * 0.30 + this.wallbreakerPulse * 0.22 + finaleCalm * 0.42;
        w.mesh.position.x += (w.baseX + w.side * spread - w.mesh.position.x) * 0.08;
        w.mesh.position.y = Math.sin(t * 0.75 + i * 1.8) * 0.09 * motionScale;
      }
    }

    // 6. Subtle horizon depth cue behind the Stele wings
    this.horizonGroup.visible = this.smoothU > 4.25;
    if (this.horizonBeacon) {
      const s = 0.85 + 0.35 * Math.sin(t * 1.8);
      this.horizonBeacon.scale.setScalar(s);
    }

    // 7. UNIFIED MONOTONIC CAMERA FLIGHT (OR CINEMA DROPLET DOCK!)
    if (this.dockedIdx !== -1 && this.dropletEntries[this.dockedIdx]) {
      const targetEntry = this.dropletEntries[this.dockedIdx];
      const worldPos = new THREE.Vector3();
      targetEntry.root.getWorldPosition(worldPos);
      const isMobile = this.width <= 768;
      if (isMobile) {
        // Center docked droplet in upper viewport cleanly above mobile bottom-sheet dock!
        this.camTargetPos.set(worldPos.x, worldPos.y - 0.55, worldPos.z + 4.4);
        this.camTargetLook.set(worldPos.x, worldPos.y - 0.72, worldPos.z);
      } else {
        this.camTargetPos.set(worldPos.x + 1.15, worldPos.y + 0.18, worldPos.z + 3.45);
        this.camTargetLook.set(worldPos.x + 0.72, worldPos.y, worldPos.z);
      }
    } else {
      this.sampleCameraPath(this.smoothU, this.tmpPos, this.tmpLook);
      // Responsive parallax gaze scaled softly per zone
      const px = this.smoothMouse.x * (this.smoothU > 2.6 && this.smoothU < 3.6 ? 0.65 : 0.48);
      const py = this.smoothMouse.y * 0.26;
      this.camTargetPos.set(this.tmpPos.x + px, this.tmpPos.y + py, this.tmpPos.z);
      this.camTargetLook.set(this.tmpLook.x + px * 0.35, this.tmpLook.y + py * 0.25, this.tmpLook.z);
    }

    this.camPos.lerp(this.camTargetPos, 0.085);
    this.camLook.lerp(this.camTargetLook, 0.09);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.updateRaycast();
    this.renderer.render(this.scene, this.camera);
  }
}
