<script>
	import { browser } from '$app/environment';
	import { getContext, onDestroy, onMount, tick } from 'svelte';
	import Button from '../components/Button.svelte';
	import theme from '$lib/stores/theme.js';

	const hero3dActive = getContext('hero3dActive');

	const HERO_NAME = 'Bungaran Jeremi Jonatan Butar Butar';
	const HERO_TAGLINE =
		'Bridging sophisticated software engineering and complex hardware control systems.';

	const titles = [
		'Electrical Engineer',
		'IoT & Robotics Developer',
		'Control Systems Specialist'
	];

	const STATIONS = [
		{
			id: 'about',
			title: 'About Me',
			subtitle: 'Control Lab',
			target: '#about',
			position: { x: -10.5, z: -5.5 },
			accentKey: 'blue',
			colliderRadius: 2.35,
			promptRadius: 4.35,
			labelHeight: 4.1
		},
		{
			id: 'skills',
			title: 'Tech Stack',
			subtitle: 'PLC Tower',
			target: '#skills',
			position: { x: 10.5, z: -5.5 },
			accentKey: 'purple',
			colliderRadius: 2.25,
			promptRadius: 4.35,
			labelHeight: 4.6
		},
		{
			id: 'projects',
			title: 'Projects',
			subtitle: 'Helioscope PV',
			target: '#projects',
			position: { x: -9.8, z: 8.6 },
			accentKey: 'blend',
			colliderRadius: 2.45,
			promptRadius: 4.35,
			labelHeight: 3.9
		},
		{
			id: 'contact',
			title: 'Contact',
			subtitle: 'IoT Relay',
			target: '#contact',
			position: { x: 9.8, z: 8.6 },
			accentKey: 'purple',
			colliderRadius: 2.15,
			promptRadius: 4.35,
			labelHeight: 4.9
		}
	];

	const ARENA_RADIUS = 19.2;
	const SPAWN_POS = { x: 0, z: 2.4, yaw: 0 };
	const AUTO_SCROLL_DELAY = 0.75; // seconds inside tower ring before auto-scroll
	const ZONE_EXIT_HYSTERESIS = 0.65;

	let heroSection;
	let canvasEl;
	let heroOverlayEl;
	let hudEl;
	let proximityEl;
	let autoScrollBarEl;
	let loaderEl;
	let labelEls = [];

	let currentTheme = 'dark';
	let currentTitleIndex = 0;
	let displayedTitle = '';
	let isDeleting = false;
	let typingSpeed = 100;
	let typingTimer = null;

	// Scene & UI state
	let loading3d = true;
	let sceneReady = false;
	let webglSupported = true;
	let fallbackMessage = '';
	let driveMode = false;
	let activeStation = null;
	let autoScrollArmed = false;
	let autoScrollProgress = 0;
	let lastTriggeredStationId = null;
	let isTouchDevice = false;
	let isSmallViewport = false;
	let boostActive = false;

	// Runtime references for cleanup & control
	let gsapRef = null;
	let threeRef = null;
	let renderer = null;
	let scene = null;
	let camera = null;
	let animId = null;
	let isDestroyed = false;
	let isHeroVisible = true;
	let isTabHidden = false;
	let isTransitioning = false;
	let lookTween = null;
	let prefersReducedMotion = false;

	// Scene theme-reactive registry
	let themeCallbacks = [];
	let intersectionObserver = null;
	let resizeObserver = null;
	let unsubscribeTheme = null;
	let cleanupListeners = [];

	// Rover control input state
	const keys = {
		forward: false,
		backward: false,
		left: false,
		right: false,
		boost: false
	};

	const touchKeys = {
		forward: false,
		backward: false,
		left: false,
		right: false,
		boost: false
	};

	const roverState = {
		x: SPAWN_POS.x,
		z: SPAWN_POS.z,
		yaw: SPAWN_POS.yaw,
		speed: 0,
		steerVisual: 0,
		pitch: 0,
		roll: 0,
		bobPhase: 0
	};

	let resetRoverFn = null;
	let applyThemeFn = null;
	let enterDriveFn = null;
	let exitDriveFn = null;
	let startLoopFn = null;
	let stopLoopFn = null;

	function clearAllInputs() {
		keys.forward = false;
		keys.backward = false;
		keys.left = false;
		keys.right = false;
		keys.boost = false;
		touchKeys.forward = false;
		touchKeys.backward = false;
		touchKeys.left = false;
		touchKeys.right = false;
		touchKeys.boost = false;
		boostActive = false;
	}

	function setTouchControl(control, pressed, event) {
		if (event) {
			event.preventDefault();
			if (pressed && event.currentTarget?.setPointerCapture && event.pointerId !== undefined) {
				try {
					event.currentTarget.setPointerCapture(event.pointerId);
				} catch {
					// Ignore capture errors on synthetic events
				}
			}
		}
		touchKeys[control] = pressed;
		boostActive = keys.boost || touchKeys.boost;
	}

	function detectWebGL() {
		if (!browser) return false;
		try {
			const testCanvas = document.createElement('canvas');
			const gl =
				testCanvas.getContext('webgl2', { antialias: true }) ||
				testCanvas.getContext('webgl', { antialias: true }) ||
				testCanvas.getContext('experimental-webgl');
			if (!gl) return false;
			if (typeof gl.isContextLost === 'function' && gl.isContextLost()) return false;
			const ext = gl.getExtension('WEBGL_lose_context');
			if (ext && typeof ext.loseContext === 'function') {
				ext.loseContext();
			}
			return true;
		} catch {
			return false;
		}
	}

	function navigateToStation(station) {
		if (!browser || !station) return;
		clearAllInputs();
		roverState.speed = 0;
		autoScrollProgress = 0;
		autoScrollArmed = false;
		lastTriggeredStationId = station.id;
		if (autoScrollBarEl) {
			autoScrollBarEl.style.transform = 'scaleX(0)';
		}
		const targetEl = document.querySelector(station.target);
		if (targetEl) {
			targetEl.scrollIntoView({
				behavior: prefersReducedMotion ? 'auto' : 'smooth',
				block: 'start'
			});
		}
	}

	function handleEnterDrive() {
		if (!sceneReady || !webglSupported) return;
		enterDriveFn?.();
	}

	function handleExitDrive() {
		clearAllInputs();
		exitDriveFn?.();
	}

	function handleResetRover() {
		clearAllInputs();
		resetRoverFn?.();
	}

	function handleFallback(message) {
		webglSupported = false;
		sceneReady = false;
		loading3d = false;
		driveMode = false;
		activeStation = null;
		autoScrollArmed = false;
		autoScrollProgress = 0;
		lastTriggeredStationId = null;
		fallbackMessage = message;
		hero3dActive?.set(false);
		stopLoopFn?.();
	}

	function startTypewriter() {
		const tick = () => {
			if (isDestroyed) return;
			const full = titles[currentTitleIndex];
			if (isDeleting) {
				displayedTitle = full.substring(0, displayedTitle.length - 1);
				typingSpeed = 50;
			} else {
				displayedTitle = full.substring(0, displayedTitle.length + 1);
				typingSpeed = 100;
			}
			if (!isDeleting && displayedTitle === full) {
				typingSpeed = 2200;
				isDeleting = true;
			} else if (isDeleting && displayedTitle === '') {
				isDeleting = false;
				currentTitleIndex = (currentTitleIndex + 1) % titles.length;
				typingSpeed = 500;
			}
			typingTimer = setTimeout(tick, typingSpeed);
		};
		typingTimer = setTimeout(tick, 900);
	}

	function disposeMaterial(mat) {
		if (!mat) return;
		const textureKeys = [
			'map',
			'alphaMap',
			'aoMap',
			'bumpMap',
			'displacementMap',
			'emissiveMap',
			'envMap',
			'lightMap',
			'metalnessMap',
			'normalMap',
			'roughnessMap'
		];
		for (const key of textureKeys) {
			const tex = mat[key];
			if (tex && typeof tex.dispose === 'function') {
				tex.dispose();
			}
		}
		if (typeof mat.dispose === 'function') {
			mat.dispose();
		}
	}

	function disposeSceneResources() {
		if (scene) {
			scene.traverse((obj) => {
				if (obj.geometry && typeof obj.geometry.dispose === 'function') {
					obj.geometry.dispose();
				}
				if (obj.material) {
					if (Array.isArray(obj.material)) {
						obj.material.forEach(disposeMaterial);
					} else {
						disposeMaterial(obj.material);
					}
				}
			});
			scene.clear();
		}
		if (renderer) {
			renderer.dispose();
			renderer = null;
		}
		scene = null;
		camera = null;
		themeCallbacks = [];
	}

	$: showDpad = driveMode && sceneReady && webglSupported && (isSmallViewport || isTouchDevice);

	$: if (browser && activeStation && proximityEl && gsapRef && driveMode) {
		gsapRef.fromTo(
			proximityEl,
			{ opacity: 0, xPercent: -50, y: 14, scale: 0.96 },
			{
				opacity: 1,
				xPercent: -50,
				y: 0,
				scale: 1,
				duration: 0.28,
				ease: 'power2.out',
				overwrite: 'auto'
			}
		);
	}

	onMount(() => {
		if (!browser) return;

		isDestroyed = false;
		prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
		isSmallViewport = window.innerWidth <= 768;
		isTouchDevice =
			window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
		isTabHidden = document.hidden;

		startTypewriter();

		unsubscribeTheme = theme.subscribe((val) => {
			currentTheme = val;
			if (applyThemeFn) {
				requestAnimationFrame(() => {
					if (!isDestroyed) applyThemeFn?.();
				});
			}
		});

		const onViewportResize = () => {
			isSmallViewport = window.innerWidth <= 768;
			isTouchDevice =
				window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
		};
		window.addEventListener('resize', onViewportResize);
		cleanupListeners.push(() => window.removeEventListener('resize', onViewportResize));

		if (!detectWebGL()) {
			handleFallback(
				'Mode 3D tidak tersedia karena WebGL tidak didukung di browser atau perangkat ini.'
			);
			return;
		}

		initWorld();
	});

	async function initWorld() {
		try {
			const [THREE, gsapModule] = await Promise.all([import('three'), import('gsap')]);
			if (isDestroyed || !canvasEl || !heroSection) return;

			threeRef = THREE;
			gsapRef = gsapModule.gsap || gsapModule.default || gsapModule;

			// Allow loading indicator to paint cleanly before constructing meshes
			await new Promise((resolve) => requestAnimationFrame(resolve));
			if (isDestroyed || !canvasEl) return;

			try {
				renderer = new THREE.WebGLRenderer({
					canvas: canvasEl,
					antialias: true,
					alpha: false,
					powerPreference: 'high-performance'
				});
			} catch {
				handleFallback(
					'Gagal menginisialisasi konteks WebGL pada perangkat ini. Menampilkan versi teks.'
				);
				return;
			}

			const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
			renderer.setPixelRatio(pixelRatio);
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			renderer.toneMapping = THREE.ACESFilmicToneMapping;
			renderer.toneMappingExposure = 1.08;
			renderer.shadowMap.enabled = true;
			renderer.shadowMap.type = THREE.PCFShadowMap;

			const onContextLost = (event) => {
				event.preventDefault();
				handleFallback(
					'Konteks grafis 3D (WebGL) terhenti. Menampilkan versi teks agar halaman tetap lancar.'
				);
			};
			canvasEl.addEventListener('webglcontextlost', onContextLost, false);
			cleanupListeners.push(() => canvasEl?.removeEventListener('webglcontextlost', onContextLost));

			scene = new THREE.Scene();
			const fog = new THREE.Fog(new THREE.Color(), 36, 86);
			scene.fog = fog;

			const initialWidth = heroSection.clientWidth || window.innerWidth;
			const initialHeight = heroSection.clientHeight || window.innerHeight;
			camera = new THREE.PerspectiveCamera(44, initialWidth / initialHeight, 0.2, 160);

			const overviewCamTarget = new THREE.Vector3(0, 1.4, 0.6);
			const overviewRadius = 28.5;
			const overviewHeight = 16.5;
			camera.position.set(0, overviewHeight, overviewRadius);
			camera.lookAt(overviewCamTarget);

			renderer.setSize(initialWidth, initialHeight, false);

			function readPalette() {
				const rootStyle = getComputedStyle(document.documentElement);
				const readVar = (name) => {
					const val = rootStyle.getPropertyValue(name).trim();
					return val || getComputedStyle(document.body).getPropertyValue(name).trim();
				};

				const bgBase = new THREE.Color(readVar('--bg-base'));
				const accentBlue = new THREE.Color(readVar('--accent-blue'));
				const accentPurple = new THREE.Color(readVar('--accent-purple'));
				const textPrimary = new THREE.Color(readVar('--text-primary'));
				const textSecondary = new THREE.Color(readVar('--text-secondary'));
				const textMuted = new THREE.Color(readVar('--text-muted'));

				const isLight =
					document.documentElement.getAttribute('data-theme') === 'light' ||
					currentTheme === 'light';
				const accentBlend = accentBlue.clone().lerp(accentPurple, 0.5);

				return {
					isLight,
					bgBase,
					accentBlue,
					accentPurple,
					accentBlend,
					textPrimary,
					textSecondary,
					textMuted,
					water: bgBase.clone().lerp(accentBlue, isLight ? 0.14 : 0.18),
					waterLine: bgBase.clone().lerp(accentBlue, isLight ? 0.28 : 0.34),
					islandTop: bgBase.clone().lerp(textSecondary, isLight ? 0.08 : 0.18),
					islandRim: bgBase.clone().lerp(textMuted, isLight ? 0.22 : 0.28),
					islandUnder: bgBase.clone().lerp(textMuted, isLight ? 0.35 : 0.2),
					road: bgBase.clone().lerp(textSecondary, isLight ? 0.24 : 0.28),
					hill: bgBase.clone().lerp(accentPurple, isLight ? 0.12 : 0.16).lerp(textSecondary, 0.14),
					rock: bgBase.clone().lerp(textMuted, isLight ? 0.32 : 0.3),
					treeTrunk: bgBase.clone().lerp(textMuted, isLight ? 0.5 : 0.42),
					treeLeafA: bgBase.clone().lerp(accentBlue, isLight ? 0.48 : 0.42),
					treeLeafB: bgBase.clone().lerp(accentPurple, isLight ? 0.45 : 0.4),
					stationBase: bgBase.clone().lerp(textPrimary, isLight ? 0.06 : 0.14),
					stationMetal: bgBase.clone().lerp(textSecondary, isLight ? 0.36 : 0.42),
					roverBody: textPrimary.clone().lerp(accentBlue, 0.16),
					roverDark: bgBase.clone().lerp(textMuted, isLight ? 0.65 : 0.38),
					coneBody: accentPurple.clone().lerp(accentBlue, 0.35)
				};
			}

			function registerThemeUpdater(fn) {
				themeCallbacks.push(fn);
			}

			function getAccent(palette, key) {
				if (key === 'blue') return palette.accentBlue;
				if (key === 'purple') return palette.accentPurple;
				return palette.accentBlend;
			}

			// Lights
			const hemiLight = new THREE.HemisphereLight(new THREE.Color(), new THREE.Color(), 1.25);
			scene.add(hemiLight);

			const sunLight = new THREE.DirectionalLight(new THREE.Color(), 2.2);
			sunLight.position.set(18, 28, 16);
			sunLight.castShadow = true;
			const shadowRes = isSmallViewport ? 1024 : 2048;
			sunLight.shadow.mapSize.set(shadowRes, shadowRes);
			sunLight.shadow.camera.near = 6;
			sunLight.shadow.camera.far = 75;
			const shadowBounds = 24;
			sunLight.shadow.camera.left = -shadowBounds;
			sunLight.shadow.camera.right = shadowBounds;
			sunLight.shadow.camera.top = shadowBounds;
			sunLight.shadow.camera.bottom = -shadowBounds;
			sunLight.shadow.bias = -0.0006;
			scene.add(sunLight);

			const rimBlue = new THREE.DirectionalLight(new THREE.Color(), 0.9);
			rimBlue.position.set(-20, 11, -16);
			scene.add(rimBlue);

			const rimPurple = new THREE.DirectionalLight(new THREE.Color(), 0.65);
			rimPurple.position.set(18, 8, -20);
			scene.add(rimPurple);

			registerThemeUpdater((p) => {
				scene.background = p.bgBase.clone();
				fog.color.copy(p.bgBase);
				hemiLight.color.copy(p.isLight ? p.bgBase.clone().lerp(p.textPrimary, 0.04) : p.textPrimary);
				hemiLight.groundColor.copy(p.bgBase.clone().lerp(p.accentBlue, 0.2));
				hemiLight.intensity = p.isLight ? 1.55 : 1.1;

				sunLight.color.copy(p.isLight ? p.bgBase.clone().lerp(p.textPrimary, 0.02) : p.textPrimary);
				sunLight.intensity = p.isLight ? 2.4 : 2.1;

				rimBlue.color.copy(p.accentBlue);
				rimBlue.intensity = p.isLight ? 0.55 : 1.05;

				rimPurple.color.copy(p.accentPurple);
				rimPurple.intensity = p.isLight ? 0.45 : 0.85;
			});

			// Shared materials
			const islandTopMat = new THREE.MeshStandardMaterial({
				roughness: 0.88,
				metalness: 0.04,
				flatShading: true
			});
			const islandRimMat = new THREE.MeshStandardMaterial({
				roughness: 0.85,
				metalness: 0.06,
				flatShading: true
			});
			const islandUnderMat = new THREE.MeshStandardMaterial({
				roughness: 0.95,
				metalness: 0.02,
				flatShading: true
			});
			const waterMat = new THREE.MeshStandardMaterial({
				roughness: 0.4,
				metalness: 0.18,
				flatShading: true
			});
			const roadMat = new THREE.MeshStandardMaterial({
				roughness: 0.92,
				metalness: 0.05
			});
			const hillMat = new THREE.MeshStandardMaterial({
				roughness: 0.86,
				metalness: 0.06,
				flatShading: true
			});
			const rockMat = new THREE.MeshStandardMaterial({
				roughness: 0.9,
				metalness: 0.08,
				flatShading: true
			});
			const trunkMat = new THREE.MeshStandardMaterial({
				roughness: 0.92,
				metalness: 0.04,
				flatShading: true
			});
			const leafMatA = new THREE.MeshStandardMaterial({
				roughness: 0.72,
				metalness: 0.08,
				flatShading: true
			});
			const leafMatB = new THREE.MeshStandardMaterial({
				roughness: 0.72,
				metalness: 0.08,
				flatShading: true
			});
			const stationBaseMat = new THREE.MeshStandardMaterial({
				roughness: 0.68,
				metalness: 0.18,
				flatShading: true
			});
			const stationMetalMat = new THREE.MeshStandardMaterial({
				roughness: 0.42,
				metalness: 0.55,
				flatShading: true
			});
			const accentBlueMat = new THREE.MeshStandardMaterial({
				roughness: 0.35,
				metalness: 0.25,
				emissiveIntensity: 0.55
			});
			const accentPurpleMat = new THREE.MeshStandardMaterial({
				roughness: 0.35,
				metalness: 0.25,
				emissiveIntensity: 0.55
			});
			const accentBlendMat = new THREE.MeshStandardMaterial({
				roughness: 0.35,
				metalness: 0.25,
				emissiveIntensity: 0.55
			});
			const dashBlueMat = new THREE.MeshBasicMaterial();
			const dashPurpleMat = new THREE.MeshBasicMaterial();

			registerThemeUpdater((p) => {
				islandTopMat.color.copy(p.islandTop);
				islandRimMat.color.copy(p.islandRim);
				islandUnderMat.color.copy(p.islandUnder);
				waterMat.color.copy(p.water);
				roadMat.color.copy(p.road);
				hillMat.color.copy(p.hill);
				rockMat.color.copy(p.rock);
				trunkMat.color.copy(p.treeTrunk);
				leafMatA.color.copy(p.treeLeafA);
				leafMatB.color.copy(p.treeLeafB);
				stationBaseMat.color.copy(p.stationBase);
				stationMetalMat.color.copy(p.stationMetal);

				accentBlueMat.color.copy(p.accentBlue);
				accentBlueMat.emissive.copy(p.accentBlue);
				accentBlueMat.emissiveIntensity = p.isLight ? 0.25 : 0.7;

				accentPurpleMat.color.copy(p.accentPurple);
				accentPurpleMat.emissive.copy(p.accentPurple);
				accentPurpleMat.emissiveIntensity = p.isLight ? 0.25 : 0.7;

				accentBlendMat.color.copy(p.accentBlend);
				accentBlendMat.emissive.copy(p.accentBlend);
				accentBlendMat.emissiveIntensity = p.isLight ? 0.25 : 0.65;

				dashBlueMat.color.copy(p.accentBlue);
				dashPurpleMat.color.copy(p.accentPurple);
			});

			// Surrounding low-poly sea plane (gentle wave animation)
			const waterGeo = new THREE.PlaneGeometry(180, 180, 32, 32);
			waterGeo.rotateX(-Math.PI / 2);
			const waterPosAttr = waterGeo.attributes.position;
			const waterBaseY = new Float32Array(waterPosAttr.count);
			for (let i = 0; i < waterPosAttr.count; i++) {
				waterBaseY[i] = waterPosAttr.getY(i);
			}
			const waterMesh = new THREE.Mesh(waterGeo, waterMat);
			waterMesh.position.y = -1.45;
			waterMesh.receiveShadow = true;
			scene.add(waterMesh);

			// Subtle water contour grid
			const waterGrid = new THREE.GridHelper(160, 40, new THREE.Color(), new THREE.Color());
			waterGrid.position.y = -1.32;
			scene.add(waterGrid);
			registerThemeUpdater((p) => {
				const mats = Array.isArray(waterGrid.material) ? waterGrid.material : [waterGrid.material];
				mats.forEach((m, idx) => {
					m.color.copy(idx === 0 ? p.accentBlue : p.waterLine);
					m.transparent = true;
					m.opacity = p.isLight ? 0.25 : 0.16;
				});
			});

			// Low-poly island slab (octadecagonal plateau with rocky cliff bevel)
			const islandGroup = new THREE.Group();
			scene.add(islandGroup);

			const topGeo = new THREE.CylinderGeometry(21.2, 22.0, 0.9, 18, 1);
			topGeo.translate(0, -0.45, 0);
			const topMesh = new THREE.Mesh(topGeo, islandTopMat);
			topMesh.receiveShadow = true;
			islandGroup.add(topMesh);

			// Slight rim ring for crisp engineering bevel
			const rimGeo = new THREE.CylinderGeometry(21.6, 22.6, 0.65, 18, 1);
			const rimPos = rimGeo.attributes.position;
			for (let i = 0; i < rimPos.count; i++) {
				const vx = rimPos.getX(i);
				const vy = rimPos.getY(i);
				const vz = rimPos.getZ(i);
				if (vy < 0) {
					const angle = Math.atan2(vz, vx);
					const jitter = 1 + Math.sin(angle * 5) * 0.04 + Math.cos(angle * 3) * 0.03;
					rimPos.setX(i, vx * jitter);
					rimPos.setZ(i, vz * jitter);
				}
			}
			rimGeo.computeVertexNormals();
			rimGeo.translate(0, -1.12, 0);
			const rimMesh = new THREE.Mesh(rimGeo, islandRimMat);
			rimMesh.receiveShadow = true;
			islandGroup.add(rimMesh);

			// Inverted low-poly floating island underside
			const underGeo = new THREE.CylinderGeometry(21.0, 6.2, 6.2, 12, 2);
			const underPos = underGeo.attributes.position;
			for (let i = 0; i < underPos.count; i++) {
				const vx = underPos.getX(i);
				const vy = underPos.getY(i);
				const vz = underPos.getZ(i);
				const angle = Math.atan2(vz, vx);
				const factor = 1 + Math.sin(angle * 4 + vy * 0.4) * 0.06;
				underPos.setX(i, vx * factor);
				underPos.setZ(i, vz * factor);
			}
			underGeo.computeVertexNormals();
			underGeo.translate(0, -4.4, 0);
			const underMesh = new THREE.Mesh(underGeo, islandUnderMat);
			islandGroup.add(underMesh);

			// Subtle island blueprint grid
			const arenaGrid = new THREE.GridHelper(32, 16, new THREE.Color(), new THREE.Color());
			arenaGrid.position.y = 0.015;
			islandGroup.add(arenaGrid);
			registerThemeUpdater((p) => {
				const mats = Array.isArray(arenaGrid.material) ? arenaGrid.material : [arenaGrid.material];
				mats.forEach((m, idx) => {
					m.color.copy(idx === 0 ? p.accentBlue : p.textMuted);
					m.transparent = true;
					m.opacity = p.isLight ? 0.2 : 0.14;
				});
			});

			// Central Spawn Pad
			const spawnPad = new THREE.Mesh(
				new THREE.CylinderGeometry(2.75, 3.0, 0.09, 24),
				stationBaseMat
			);
			spawnPad.position.set(SPAWN_POS.x, 0.045, SPAWN_POS.z);
			spawnPad.receiveShadow = true;
			islandGroup.add(spawnPad);

			const spawnRingMat = new THREE.MeshBasicMaterial({
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.85
			});
			registerThemeUpdater((p) => spawnRingMat.color.copy(p.accentBlue));
			const spawnRing = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.58, 36), spawnRingMat);
			spawnRing.rotation.x = -Math.PI / 2;
			spawnRing.position.set(SPAWN_POS.x, 0.096, SPAWN_POS.z);
			islandGroup.add(spawnRing);

			// Connecting circuit roads from spawn to each station
			function addRoad(x1, z1, x2, z2, accentKey) {
				const dx = x2 - x1;
				const dz = z2 - z1;
				const len = Math.hypot(dx, dz);
				const angle = Math.atan2(dx, dz);

				const road = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, len), roadMat);
				road.position.set((x1 + x2) / 2, 0.022, (z1 + z2) / 2);
				road.rotation.y = angle;
				road.receiveShadow = true;
				islandGroup.add(road);

				const dashMat = accentKey === 'purple' ? dashPurpleMat : dashBlueMat;
				const dashCount = Math.max(2, Math.floor(len / 2.2));
				for (let i = 1; i < dashCount; i++) {
					const t = i / dashCount;
					const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.72), dashMat);
					dash.position.set(x1 + dx * t, 0.048, z1 + dz * t);
					dash.rotation.y = angle;
					islandGroup.add(dash);
				}
			}

			STATIONS.forEach((st) => {
				addRoad(SPAWN_POS.x, SPAWN_POS.z, st.position.x, st.position.z, st.accentKey);
			});

			// Perimeter low-poly hills, rocks & stylized trees (kept outside driving lane)
			const propCoords = [
				{ kind: 'hill', x: -16.8, z: -11.2, s: 2.3, ry: 0.4 },
				{ kind: 'hill', x: 0.2, z: -16.4, s: 2.7, ry: 1.2 },
				{ kind: 'hill', x: 16.5, z: -11.0, s: 2.4, ry: 2.1 },
				{ kind: 'hill', x: -17.6, z: 2.2, s: 2.0, ry: 0.8 },
				{ kind: 'hill', x: 17.6, z: 2.4, s: 2.1, ry: 1.7 },
				{ kind: 'hill', x: 0.0, z: 17.2, s: 2.0, ry: 2.8 },
				{ kind: 'rock', x: -5.4, z: -14.2, s: 0.9, ry: 0.5 },
				{ kind: 'rock', x: 6.2, z: -13.6, s: 1.1, ry: 1.9 },
				{ kind: 'rock', x: -14.4, z: 13.8, s: 1.0, ry: 1.1 },
				{ kind: 'rock', x: 14.5, z: 13.4, s: 0.95, ry: 0.2 },
				{ kind: 'rock', x: -14.8, z: -0.6, s: 0.8, ry: 2.4 },
				{ kind: 'rock', x: 14.9, z: -0.8, s: 0.85, ry: 1.4 },
				{ kind: 'tree', x: -14.6, z: -9.0, s: 1.05, variant: 0 },
				{ kind: 'tree', x: -3.2, z: -14.8, s: 1.15, variant: 1 },
				{ kind: 'tree', x: 3.6, z: -15.0, s: 0.95, variant: 0 },
				{ kind: 'tree', x: 14.8, z: -9.0, s: 1.1, variant: 1 },
				{ kind: 'tree', x: -16.2, z: 5.5, s: 1.0, variant: 1 },
				{ kind: 'tree', x: 16.0, z: 5.5, s: 1.05, variant: 0 },
				{ kind: 'tree', x: -3.4, z: 15.6, s: 0.95, variant: 0 },
				{ kind: 'tree', x: 3.5, z: 15.8, s: 1.1, variant: 1 }
			];

			for (const prop of propCoords) {
				if (prop.kind === 'hill') {
					const geo = new THREE.ConeGeometry(prop.s * 1.15, prop.s * 1.55, 6);
					const mesh = new THREE.Mesh(geo, hillMat);
					mesh.position.set(prop.x, prop.s * 0.72, prop.z);
					mesh.rotation.y = prop.ry;
					mesh.castShadow = true;
					mesh.receiveShadow = true;
					islandGroup.add(mesh);
				} else if (prop.kind === 'rock') {
					const geo = new THREE.DodecahedronGeometry(prop.s * 0.75, 0);
					const mesh = new THREE.Mesh(geo, rockMat);
					mesh.scale.set(1.2, 0.7, 1.0);
					mesh.position.set(prop.x, prop.s * 0.32, prop.z);
					mesh.rotation.set(0.2, prop.ry, 0.15);
					mesh.castShadow = true;
					mesh.receiveShadow = true;
					islandGroup.add(mesh);
				} else if (prop.kind === 'tree') {
					const tree = new THREE.Group();
					const trunk = new THREE.Mesh(
						new THREE.CylinderGeometry(0.14 * prop.s, 0.2 * prop.s, 0.9 * prop.s, 5),
						trunkMat
					);
					trunk.position.y = 0.45 * prop.s;
					trunk.castShadow = true;
					tree.add(trunk);

					const leafMat = prop.variant === 0 ? leafMatA : leafMatB;
					const crown1 = new THREE.Mesh(
						new THREE.ConeGeometry(0.95 * prop.s, 1.5 * prop.s, 6),
						leafMat
					);
					crown1.position.y = 1.4 * prop.s;
					crown1.castShadow = true;
					tree.add(crown1);

					const crown2 = new THREE.Mesh(
						new THREE.ConeGeometry(0.68 * prop.s, 1.15 * prop.s, 6),
						leafMat
					);
					crown2.position.y = 2.15 * prop.s;
					crown2.rotation.y = 0.5;
					crown2.castShadow = true;
					tree.add(crown2);

					tree.position.set(prop.x, 0, prop.z);
					islandGroup.add(tree);
				}
			}

			// Build the 4 Engineering Stations
			const stationObjects = [];

			function getStationAccentMat(key) {
				if (key === 'blue') return accentBlueMat;
				if (key === 'purple') return accentPurpleMat;
				return accentBlendMat;
			}

			function buildStation(cfg) {
				const group = new THREE.Group();
				group.position.set(cfg.position.x, 0, cfg.position.z);
				islandGroup.add(group);

				const accentMat = getStationAccentMat(cfg.accentKey);

				// Station pad
				const pad = new THREE.Mesh(
					new THREE.CylinderGeometry(3.85, 4.15, 0.14, 24),
					stationBaseMat
				);
				pad.position.y = 0.07;
				pad.receiveShadow = true;
				group.add(pad);

				// Proximity ring on ground
				const ringMat = new THREE.MeshBasicMaterial({
					side: THREE.DoubleSide,
					transparent: true,
					opacity: 0.48
				});
				registerThemeUpdater((p) => ringMat.color.copy(getAccent(p, cfg.accentKey)));

				const ring = new THREE.Mesh(new THREE.RingGeometry(3.45, 3.72, 36), ringMat);
				ring.rotation.x = -Math.PI / 2;
				ring.position.y = 0.155;
				group.add(ring);

				// Outer pulsing beacon halo
				const pulseRingMat = new THREE.MeshBasicMaterial({
					side: THREE.DoubleSide,
					transparent: true,
					opacity: 0.28
				});
				registerThemeUpdater((p) => pulseRingMat.color.copy(getAccent(p, cfg.accentKey)));
				const pulseRing = new THREE.Mesh(new THREE.RingGeometry(3.85, 4.02, 36), pulseRingMat);
				pulseRing.rotation.x = -Math.PI / 2;
				pulseRing.position.y = 0.15;
				group.add(pulseRing);

				const animParts = {};

				if (cfg.id === 'about') {
					// Control Lab Pavilion + Rotating Telemetry Dish
					const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 2.4), stationMetalMat);
					plinth.position.y = 0.34;
					plinth.castShadow = true;
					plinth.receiveShadow = true;
					group.add(plinth);

					const building = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 1.85), stationBaseMat);
					building.position.y = 1.25;
					building.castShadow = true;
					building.receiveShadow = true;
					group.add(building);

					const visor = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.36, 1.92), accentMat);
					visor.position.y = 1.48;
					group.add(visor);

					const mast = new THREE.Mesh(
						new THREE.CylinderGeometry(0.11, 0.15, 1.15, 6),
						stationMetalMat
					);
					mast.position.y = 2.5;
					mast.castShadow = true;
					group.add(mast);

					const dishPivot = new THREE.Group();
					dishPivot.position.y = 3.05;
					const dish = new THREE.Mesh(
						new THREE.ConeGeometry(0.75, 0.42, 8, 1, true),
						accentMat
					);
					dish.rotation.x = Math.PI * 0.72;
					dish.position.z = 0.18;
					dishPivot.add(dish);
					const dishTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
					dishTip.position.set(0, 0.25, 0.45);
					dishPivot.add(dishTip);
					group.add(dishPivot);
					animParts.dishPivot = dishPivot;
				} else if (cfg.id === 'skills') {
					// PLC & Signal Rack Tower with Orbital Rings
					const coreBase = new THREE.Mesh(
						new THREE.CylinderGeometry(1.5, 1.75, 0.42, 8),
						stationMetalMat
					);
					coreBase.position.y = 0.35;
					coreBase.castShadow = true;
					coreBase.receiveShadow = true;
					group.add(coreBase);

					for (let tier = 0; tier < 3; tier++) {
						const h = 0.72;
						const y = 0.92 + tier * 0.85;
						const rack = new THREE.Mesh(
							new THREE.BoxGeometry(1.5 - tier * 0.16, h, 1.25 - tier * 0.12),
							stationBaseMat
						);
						rack.position.y = y;
						rack.castShadow = true;
						group.add(rack);

						const led = new THREE.Mesh(
							new THREE.BoxGeometry(1.56 - tier * 0.16, 0.12, 1.31 - tier * 0.12),
							tier === 1 ? accentBlueMat : accentPurpleMat
						);
						led.position.y = y + 0.14;
						group.add(led);
					}

					const orbitGroup = new THREE.Group();
					orbitGroup.position.y = 2.35;
					const torus1 = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 6, 28), accentMat);
					torus1.rotation.x = Math.PI / 2.6;
					orbitGroup.add(torus1);

					const torus2 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.045, 6, 24), accentBlueMat);
					torus2.rotation.y = Math.PI / 3;
					torus2.rotation.x = -Math.PI / 4;
					orbitGroup.add(torus2);
					group.add(orbitGroup);
					animParts.orbitGroup = orbitGroup;

					const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), accentMat);
					crown.position.y = 3.55;
					group.add(crown);
					animParts.crown = crown;
				} else if (cfg.id === 'projects') {
					// Helioscope Solar PV Array & Floating Rotor Display
					const pedestal = new THREE.Mesh(
						new THREE.BoxGeometry(2.8, 0.45, 2.2),
						stationMetalMat
					);
					pedestal.position.y = 0.36;
					pedestal.castShadow = true;
					pedestal.receiveShadow = true;
					group.add(pedestal);

					// Twin angled solar panels
					for (let s = -1; s <= 1; s += 2) {
						const post = new THREE.Mesh(
							new THREE.CylinderGeometry(0.08, 0.1, 1.1, 6),
							stationMetalMat
						);
						post.position.set(s * 0.9, 1.0, 0.2);
						post.castShadow = true;
						group.add(post);

						const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 1.1), stationMetalMat);
						frame.position.set(s * 0.9, 1.55, 0.2);
						frame.rotation.x = 0.42;
						frame.castShadow = true;
						group.add(frame);

						const cell = new THREE.Mesh(
							new THREE.BoxGeometry(1.14, 0.06, 0.94),
							s === -1 ? accentBlueMat : accentPurpleMat
						);
						cell.position.set(s * 0.9, 1.6, 0.22);
						cell.rotation.x = 0.42;
						group.add(cell);
					}

					// Floating turbine rotor prism behind panels
					const rotor = new THREE.Group();
					rotor.position.set(0, 2.75, -0.55);
					const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), accentMat);
					rotor.add(hub);
					for (let b = 0; b < 3; b++) {
						const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.06), stationBaseMat);
						const pivot = new THREE.Group();
						pivot.rotation.z = (b * Math.PI * 2) / 3;
						blade.position.y = 0.62;
						pivot.add(blade);
						rotor.add(pivot);
					}
					group.add(rotor);
					animParts.rotor = rotor;
				} else if (cfg.id === 'contact') {
					// IoT Relay & Expanding Signal Beacon Tower
					const bunker = new THREE.Mesh(
						new THREE.CylinderGeometry(1.25, 1.55, 0.72, 6),
						stationBaseMat
					);
					bunker.position.y = 0.5;
					bunker.castShadow = true;
					bunker.receiveShadow = true;
					group.add(bunker);

					const mast = new THREE.Mesh(
						new THREE.CylinderGeometry(0.12, 0.36, 3.25, 6),
						stationMetalMat
					);
					mast.position.y = 2.4;
					mast.castShadow = true;
					group.add(mast);

					const emitter = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), accentMat);
					emitter.position.y = 4.15;
					group.add(emitter);
					animParts.emitter = emitter;

					const signalRings = [];
					for (let r = 0; r < 2; r++) {
						const sMat = new THREE.MeshBasicMaterial({
							transparent: true,
							opacity: 0.65,
							side: THREE.DoubleSide
						});
						registerThemeUpdater((p) => sMat.color.copy(p.accentPurple));
						const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 6, 24), sMat);
						sRing.rotation.x = Math.PI / 2;
						sRing.position.y = 3.8;
						group.add(sRing);
						signalRings.push({ mesh: sRing, mat: sMat, phase: r * 0.5 });
					}
					animParts.signalRings = signalRings;
				}

				const obj = {
					cfg,
					group,
					ring,
					ringMat,
					pulseRing,
					pulseRingMat,
					animParts,
					proximityMix: 0
				};
				stationObjects.push(obj);
				return obj;
			}

			STATIONS.forEach(buildStation);

			// Knockable calibration cones near roads
			const cones = [];
			const coneMat = new THREE.MeshStandardMaterial({
				roughness: 0.55,
				metalness: 0.15,
				flatShading: true
			});
			const coneBaseMat = new THREE.MeshStandardMaterial({
				roughness: 0.8,
				metalness: 0.1,
				flatShading: true
			});
			registerThemeUpdater((p) => {
				coneMat.color.copy(p.coneBody);
				coneBaseMat.color.copy(p.roverDark);
			});

			const coneCoords = [
				{ x: -3.8, z: -0.9 },
				{ x: 3.8, z: -0.9 },
				{ x: -4.2, z: 5.1 },
				{ x: 4.2, z: 5.1 },
				{ x: -6.4, z: -3.8 },
				{ x: 6.4, z: -3.8 }
			];
			coneCoords.forEach((cc) => {
				const cg = new THREE.Group();
				const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.52), coneBaseMat);
				base.position.y = 0.05;
				base.castShadow = true;
				cg.add(base);

				const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 6), coneMat);
				body.position.y = 0.4;
				body.castShadow = true;
				cg.add(body);

				cg.position.set(cc.x, 0, cc.z);
				islandGroup.add(cg);
				cones.push({
					mesh: cg,
					x: cc.x,
					z: cc.z,
					vx: 0,
					vz: 0,
					tiltX: 0,
					tiltZ: 0
				});
			});

			// Build Drivable Low-Poly Engineering Rover (nose faces -Z)
			const roverRoot = new THREE.Group();
			roverRoot.position.set(SPAWN_POS.x, 0, SPAWN_POS.z);
			islandGroup.add(roverRoot);

			const roverBodyGroup = new THREE.Group();
			roverRoot.add(roverBodyGroup);

			const roverBodyMat = new THREE.MeshStandardMaterial({
				roughness: 0.42,
				metalness: 0.3,
				flatShading: true
			});
			const roverDarkMat = new THREE.MeshStandardMaterial({
				roughness: 0.72,
				metalness: 0.25,
				flatShading: true
			});
			const roverGlowMat = new THREE.MeshStandardMaterial({
				roughness: 0.25,
				metalness: 0.2,
				emissiveIntensity: 0.9
			});
			const boostFlameMat = new THREE.MeshBasicMaterial({
				transparent: true,
				opacity: 0.85
			});
			registerThemeUpdater((p) => {
				roverBodyMat.color.copy(p.roverBody);
				roverDarkMat.color.copy(p.roverDark);
				roverGlowMat.color.copy(p.accentBlue);
				roverGlowMat.emissive.copy(p.accentBlue);
				roverGlowMat.emissiveIntensity = p.isLight ? 0.45 : 1.0;
				boostFlameMat.color.copy(p.accentPurple);
			});

			// Lower skid frame
			const skid = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 2.08), roverDarkMat);
			skid.position.y = 0.42;
			skid.castShadow = true;
			skid.receiveShadow = true;
			roverBodyGroup.add(skid);

			// Upper aerodynamic shell
			const hull = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.38, 1.88), roverBodyMat);
			hull.position.set(0, 0.72, 0.04);
			hull.castShadow = true;
			roverBodyGroup.add(hull);

			// Cabin deck
			const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.38, 0.96), roverDarkMat);
			cabin.position.set(0, 1.06, 0.14);
			cabin.castShadow = true;
			roverBodyGroup.add(cabin);

			// Glowing front visor (at -Z side of cabin)
			const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.2, 0.1), roverGlowMat);
			windshield.position.set(0, 1.08, -0.34);
			roverBodyGroup.add(windshield);

			// Accent side rails
			for (const sx of [-0.65, 0.65]) {
				const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), accentPurpleMat);
				rail.position.set(sx, 0.74, 0.02);
				roverBodyGroup.add(rail);
			}

			// Twin headlights (front -Z)
			for (const hx of [-0.42, 0.42]) {
				const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), roverGlowMat);
				lamp.position.set(hx, 0.66, -0.98);
				roverBodyGroup.add(lamp);
			}

			// Rear spoiler bar (+Z)
			const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.22), accentPurpleMat);
			spoiler.position.set(0, 1.12, 0.92);
			spoiler.castShadow = true;
			roverBodyGroup.add(spoiler);
			for (const sx of [-0.42, 0.42]) {
				const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.12), roverDarkMat);
				strut.position.set(sx, 0.96, 0.88);
				roverBodyGroup.add(strut);
			}

			// Boost exhaust cones (+Z)
			const boostCones = [];
			for (const ex of [-0.34, 0.34]) {
				const coneGeo = new THREE.ConeGeometry(0.14, 0.75, 6);
				coneGeo.rotateX(Math.PI / 2);
				coneGeo.translate(0, 0, 0.38);
				const flame = new THREE.Mesh(coneGeo, boostFlameMat);
				flame.position.set(ex, 0.44, 1.05);
				flame.scale.set(0.001, 0.001, 0.001);
				roverBodyGroup.add(flame);
				boostCones.push(flame);
			}

			// Top LiDAR sensor turret
			const lidarTurret = new THREE.Group();
			lidarTurret.position.set(0, 1.32, 0.12);
			const lidarBase = new THREE.Mesh(
				new THREE.CylinderGeometry(0.18, 0.22, 0.16, 8),
				stationMetalMat
			);
			lidarTurret.add(lidarBase);
			const lidarLens = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.16), roverGlowMat);
			lidarLens.position.set(0, 0.12, -0.05);
			lidarTurret.add(lidarLens);
			roverBodyGroup.add(lidarTurret);

			// 4 Wheels (front pair has steering pivots)
			const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.26, 12);
			wheelGeo.rotateZ(Math.PI / 2);
			const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.29, 6);
			hubGeo.rotateZ(Math.PI / 2);

			const wheelPositions = [
				{ x: -0.78, z: -0.66, front: true },
				{ x: 0.78, z: -0.66, front: true },
				{ x: -0.78, z: 0.66, front: false },
				{ x: 0.78, z: 0.66, front: false }
			];
			const wheelMeshes = [];
			const frontSteerPivots = [];

			for (const wp of wheelPositions) {
				const pivot = new THREE.Group();
				pivot.position.set(wp.x, 0.32, wp.z);
				const wheelGroup = new THREE.Group();
				const tire = new THREE.Mesh(wheelGeo, roverDarkMat);
				tire.castShadow = true;
				wheelGroup.add(tire);
				const hub = new THREE.Mesh(hubGeo, accentBlueMat);
				wheelGroup.add(hub);
				pivot.add(wheelGroup);
				roverRoot.add(pivot);
				wheelMeshes.push(wheelGroup);
				if (wp.front) frontSteerPivots.push(pivot);
			}

			// Subtle ambient floating data motes
			const moteCount = 64;
			const motePositions = new Float32Array(moteCount * 3);
			for (let i = 0; i < moteCount; i++) {
				const angle = (i / moteCount) * Math.PI * 2 + (i % 7) * 0.5;
				const radius = 5 + ((i * 7.3) % 16.5);
				motePositions[i * 3] = Math.cos(angle) * radius;
				motePositions[i * 3 + 1] = 1.2 + ((i * 3.1) % 6.5);
				motePositions[i * 3 + 2] = Math.sin(angle) * radius;
			}
			const moteGeo = new THREE.BufferGeometry();
			moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
			const moteMat = new THREE.PointsMaterial({
				size: 0.24,
				transparent: true,
				opacity: 0.65,
				sizeAttenuation: true
			});
			registerThemeUpdater((p) => {
				moteMat.color.copy(p.accentBlue);
				moteMat.opacity = p.isLight ? 0.45 : 0.65;
			});
			const motes = new THREE.Points(moteGeo, moteMat);
			scene.add(motes);

			// Theme updater runner
			applyThemeFn = () => {
				const palette = readPalette();
				themeCallbacks.forEach((cb) => cb(palette));
			};
			applyThemeFn();

			// Reset rover helper
			resetRoverFn = () => {
				roverState.x = SPAWN_POS.x;
				roverState.z = SPAWN_POS.z;
				roverState.yaw = SPAWN_POS.yaw;
				roverState.speed = 0;
				roverState.steerVisual = 0;
				roverState.pitch = 0;
				roverState.roll = 0;
				roverRoot.position.set(SPAWN_POS.x, 0, SPAWN_POS.z);
				roverRoot.rotation.y = SPAWN_POS.yaw;
				roverBodyGroup.rotation.set(0, 0, 0);
				autoScrollArmed = false;
				autoScrollProgress = 0;
				lastTriggeredStationId = null;
				if (autoScrollBarEl) {
					autoScrollBarEl.style.transform = 'scaleX(0)';
				}
				if (activeStation) activeStation = null;
			};

			// Smooth transition vectors
			const desiredCamPos = new THREE.Vector3();
			const desiredLookAt = new THREE.Vector3();
			const currentLookAt = overviewCamTarget.clone();
			const projVec = new THREE.Vector3();

			function getFollowCamPose(outPos, outLook) {
				const fx = -Math.sin(roverState.yaw);
				const fz = -Math.cos(roverState.yaw);
				outPos.set(roverState.x - fx * 9.8, 5.4, roverState.z - fz * 9.8);
				outLook.set(roverState.x + fx * 2.2, 0.9, roverState.z + fz * 2.2);
			}

			enterDriveFn = async () => {
				if (isDestroyed || !camera || !gsapRef) return;
				isTransitioning = true;
				driveMode = true;
				clearAllInputs();
				lookTween?.kill();
				await tick();
				if (isDestroyed || !camera || !gsapRef || !driveMode) return;

				const targetPos = new THREE.Vector3();
				const targetLook = new THREE.Vector3();
				getFollowCamPose(targetPos, targetLook);

				if (heroOverlayEl) {
					gsapRef.to(heroOverlayEl, {
						opacity: 0,
						y: -18,
						duration: prefersReducedMotion ? 0.1 : 0.45,
						ease: 'power2.inOut',
						overwrite: 'auto'
					});
				}
				if (hudEl) {
					gsapRef.fromTo(
						hudEl,
						{ opacity: 0, y: 12 },
						{
							opacity: 1,
							y: 0,
							duration: prefersReducedMotion ? 0.1 : 0.45,
							delay: prefersReducedMotion ? 0 : 0.18,
							ease: 'power2.out',
							overwrite: 'auto'
						}
					);
				}

				const lookProxy = {
					x: currentLookAt.x,
					y: currentLookAt.y,
					z: currentLookAt.z
				};

				gsapRef.to(camera.position, {
					x: targetPos.x,
					y: targetPos.y,
					z: targetPos.z,
					duration: prefersReducedMotion ? 0.15 : 0.95,
					ease: 'power3.inOut',
					overwrite: 'auto'
				});
				lookTween = gsapRef.to(lookProxy, {
					x: targetLook.x,
					y: targetLook.y,
					z: targetLook.z,
					duration: prefersReducedMotion ? 0.15 : 0.95,
					ease: 'power3.inOut',
					overwrite: 'auto',
					onUpdate: () => {
						currentLookAt.set(lookProxy.x, lookProxy.y, lookProxy.z);
						camera?.lookAt(currentLookAt);
					},
					onComplete: () => {
						isTransitioning = false;
						lookTween = null;
					}
				});
			};

			exitDriveFn = () => {
				if (isDestroyed || !camera || !gsapRef) return;
				isTransitioning = true;
				driveMode = false;
				activeStation = null;
				clearAllInputs();
				lookTween?.kill();

				const angle = elapsed * (prefersReducedMotion ? 0.03 : 0.11);
				const targetPos = new THREE.Vector3(
					Math.sin(angle) * overviewRadius,
					overviewHeight,
					Math.cos(angle) * overviewRadius
				);

				if (heroOverlayEl) {
					gsapRef.fromTo(
						heroOverlayEl,
						{ opacity: 0, y: 16 },
						{
							opacity: 1,
							y: 0,
							duration: prefersReducedMotion ? 0.1 : 0.55,
							delay: prefersReducedMotion ? 0 : 0.1,
							ease: 'power2.out',
							overwrite: 'auto'
						}
					);
				}

				const lookProxy = {
					x: currentLookAt.x,
					y: currentLookAt.y,
					z: currentLookAt.z
				};
				gsapRef.to(camera.position, {
					x: targetPos.x,
					y: targetPos.y,
					z: targetPos.z,
					duration: prefersReducedMotion ? 0.15 : 0.9,
					ease: 'power3.inOut',
					overwrite: 'auto'
				});
				lookTween = gsapRef.to(lookProxy, {
					x: overviewCamTarget.x,
					y: overviewCamTarget.y,
					z: overviewCamTarget.z,
					duration: prefersReducedMotion ? 0.15 : 0.9,
					ease: 'power3.inOut',
					overwrite: 'auto',
					onUpdate: () => {
						currentLookAt.set(lookProxy.x, lookProxy.y, lookProxy.z);
						camera?.lookAt(currentLookAt);
					},
					onComplete: () => {
						isTransitioning = false;
						lookTween = null;
					}
				});
			};

			// Keyboard controls (only intercepted during active drive mode while hero is visible)
			function isEditableTarget(target) {
				if (!target) return false;
				const tag = target.tagName;
				return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
			}

			const onKeyDown = (event) => {
				if (!driveMode || !isHeroVisible || isEditableTarget(event.target)) return;
				const code = event.code;

				if (code === 'Escape') {
					event.preventDefault();
					handleExitDrive();
					return;
				}
				if (code === 'Enter' && activeStation) {
					event.preventDefault();
					navigateToStation(activeStation);
					return;
				}
				if (code === 'KeyR') {
					event.preventDefault();
					handleResetRover();
					return;
				}

				let handled = false;
				if (code === 'KeyW' || code === 'ArrowUp') {
					keys.forward = true;
					handled = true;
				} else if (code === 'KeyS' || code === 'ArrowDown') {
					keys.backward = true;
					handled = true;
				} else if (code === 'KeyA' || code === 'ArrowLeft') {
					keys.left = true;
					handled = true;
				} else if (code === 'KeyD' || code === 'ArrowRight') {
					keys.right = true;
					handled = true;
				} else if (code === 'Space') {
					keys.boost = true;
					boostActive = true;
					handled = true;
				}

				if (handled) event.preventDefault();
			};

			const onKeyUp = (event) => {
				const code = event.code;
				if (code === 'KeyW' || code === 'ArrowUp') keys.forward = false;
				else if (code === 'KeyS' || code === 'ArrowDown') keys.backward = false;
				else if (code === 'KeyA' || code === 'ArrowLeft') keys.left = false;
				else if (code === 'KeyD' || code === 'ArrowRight') keys.right = false;
				else if (code === 'Space') {
					keys.boost = false;
					boostActive = touchKeys.boost;
				}
			};

			const onWindowBlur = () => clearAllInputs();

			window.addEventListener('keydown', onKeyDown, { passive: false });
			window.addEventListener('keyup', onKeyUp);
			window.addEventListener('blur', onWindowBlur);
			cleanupListeners.push(() => {
				window.removeEventListener('keydown', onKeyDown);
				window.removeEventListener('keyup', onKeyUp);
				window.removeEventListener('blur', onWindowBlur);
			});

			// Resize handling
			function updateRendererSize() {
				if (!renderer || !camera || !heroSection) return;
				const width = heroSection.clientWidth || window.innerWidth;
				const height = heroSection.clientHeight || window.innerHeight;
				if (width <= 0 || height <= 0) return;
				renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
				renderer.setSize(width, height, false);
				camera.aspect = width / height;
				camera.updateProjectionMatrix();
			}

			if (typeof ResizeObserver !== 'undefined') {
				resizeObserver = new ResizeObserver(updateRendererSize);
				resizeObserver.observe(heroSection);
			} else {
				window.addEventListener('resize', updateRendererSize);
				cleanupListeners.push(() => window.removeEventListener('resize', updateRendererSize));
			}

			// Physics & Animation loop
			let lastTime = performance.now();
			let elapsed = 0;

			function updateRover(dt) {
				const forward = (keys.forward || touchKeys.forward ? 1 : 0) - (keys.backward || touchKeys.backward ? 1 : 0);
				const steer = (keys.left || touchKeys.left ? 1 : 0) - (keys.right || touchKeys.right ? 1 : 0);
				const boosting = keys.boost || touchKeys.boost;

				const active = driveMode && isHeroVisible;
				const maxSpeed = boosting ? 14.5 : 9.4;
				const accel = boosting ? 24.0 : 15.5;

				if (active && forward !== 0) {
					roverState.speed += forward * accel * dt;
				} else {
					const drag = Math.exp(-5.4 * dt);
					roverState.speed *= drag;
					if (Math.abs(roverState.speed) < 0.04) roverState.speed = 0;
				}
				roverState.speed = Math.max(-maxSpeed * 0.58, Math.min(maxSpeed, roverState.speed));

				// Smooth steering (slight pivot allowed even from standstill so touch/WASD feels responsive)
				if (active && steer !== 0) {
					const speedFactor = Math.abs(roverState.speed) > 0.35 ? 1 : 0.7;
					const turnSign = roverState.speed < -0.25 ? -1 : 1;
					roverState.yaw += steer * 2.55 * speedFactor * turnSign * dt;
				}

				const targetSteerVisual = active ? steer : 0;
				roverState.steerVisual += (targetSteerVisual - roverState.steerVisual) * Math.min(1, dt * 11);

				const fx = -Math.sin(roverState.yaw);
				const fz = -Math.cos(roverState.yaw);

				roverState.x += fx * roverState.speed * dt;
				roverState.z += fz * roverState.speed * dt;

				// Collide with station centerpieces so rover parks cleanly in the glowing ring
				for (const st of stationObjects) {
					const dx = roverState.x - st.cfg.position.x;
					const dz = roverState.z - st.cfg.position.z;
					const dist = Math.hypot(dx, dz);
					const minDist = st.cfg.colliderRadius + 0.95;
					if (dist < minDist && dist > 0.001) {
						const push = minDist - dist;
						roverState.x += (dx / dist) * push;
						roverState.z += (dz / dist) * push;
						roverState.speed *= 0.45;
					}
				}

				// Keep rover on the island
				const radialDist = Math.hypot(roverState.x, roverState.z);
				if (radialDist > ARENA_RADIUS) {
					const nx = roverState.x / radialDist;
					const nz = roverState.z / radialDist;
					roverState.x = nx * ARENA_RADIUS;
					roverState.z = nz * ARENA_RADIUS;
					roverState.speed *= -0.25;
				}

				// Knockable cone physics
				for (const cone of cones) {
					const dx = cone.x - roverState.x;
					const dz = cone.z - roverState.z;
					const dist = Math.hypot(dx, dz);
					if (dist < 1.35 && dist > 0.001) {
						const impact = Math.max(2.2, Math.abs(roverState.speed) * 0.95);
						cone.vx += (dx / dist) * impact;
						cone.vz += (dz / dist) * impact;
					}

					cone.x += cone.vx * dt;
					cone.z += cone.vz * dt;
					const coneDrag = Math.exp(-3.8 * dt);
					cone.vx *= coneDrag;
					cone.vz *= coneDrag;

					const coneDist = Math.hypot(cone.x, cone.z);
					if (coneDist > ARENA_RADIUS - 0.6) {
						cone.x *= (ARENA_RADIUS - 0.6) / coneDist;
						cone.z *= (ARENA_RADIUS - 0.6) / coneDist;
						cone.vx *= -0.4;
						cone.vz *= -0.4;
					}

					cone.tiltX += (cone.vz * 0.09 - cone.tiltX) * Math.min(1, dt * 8);
					cone.tiltZ += (-cone.vx * 0.09 - cone.tiltZ) * Math.min(1, dt * 8);

					cone.mesh.position.set(cone.x, 0, cone.z);
					cone.mesh.rotation.x = cone.tiltX;
					cone.mesh.rotation.z = cone.tiltZ;
				}

				// Visual updates
				roverRoot.position.set(roverState.x, 0, roverState.z);
				roverRoot.rotation.y = roverState.yaw;

				const targetPitch = active && forward !== 0 ? forward * 0.065 : 0;
				const targetRoll = active ? -roverState.steerVisual * Math.min(0.11, Math.abs(roverState.speed) * 0.012) : 0;
				roverState.pitch += (targetPitch - roverState.pitch) * Math.min(1, dt * 9);
				roverState.roll += (targetRoll - roverState.roll) * Math.min(1, dt * 9);
				roverState.bobPhase += Math.abs(roverState.speed) * dt * 1.9;
				roverBodyGroup.position.y = Math.sin(roverState.bobPhase) * 0.025 * Math.min(1, Math.abs(roverState.speed) * 0.2);
				roverBodyGroup.rotation.x = roverState.pitch;
				roverBodyGroup.rotation.z = roverState.roll;

				for (const pivot of frontSteerPivots) {
					pivot.rotation.y = roverState.steerVisual * 0.42;
				}
				const spinDelta = (roverState.speed * dt) / 0.32;
				for (const wm of wheelMeshes) {
					wm.rotation.x -= spinDelta;
				}

				lidarTurret.rotation.y += dt * (boosting && active ? 4.8 : 1.7);

				const flameTarget = active && boosting && Math.abs(roverState.speed) > 0.6 ? 1.0 + Math.sin(elapsed * 28) * 0.2 : 0.001;
				for (const flame of boostCones) {
					flame.scale.set(
						flameTarget > 0.1 ? 0.95 : 0.001,
						flameTarget > 0.1 ? 0.95 : 0.001,
						flameTarget
					);
				}
			}

			function updateStationsAndLabels(dt) {
				const width = heroSection?.clientWidth || window.innerWidth;
				const height = heroSection?.clientHeight || window.innerHeight;

				let nearest = null;
				let nearestDist = Infinity;

				// Re-arm a previously triggered station once the rover exits its circle
				if (lastTriggeredStationId) {
					const prev = stationObjects.find((s) => s.cfg.id === lastTriggeredStationId);
					if (prev) {
						const prevDist = Math.hypot(
							roverState.x - prev.cfg.position.x,
							roverState.z - prev.cfg.position.z
						);
						if (prevDist > prev.cfg.promptRadius + ZONE_EXIT_HYSTERESIS) {
							lastTriggeredStationId = null;
						}
					} else {
						lastTriggeredStationId = null;
					}
				}

				stationObjects.forEach((st, idx) => {
					const dist = Math.hypot(
						roverState.x - st.cfg.position.x,
						roverState.z - st.cfg.position.z
					);
					const inRange = dist <= st.cfg.promptRadius;
					if (driveMode && inRange && dist < nearestDist) {
						nearestDist = dist;
						nearest = st.cfg;
					}

					const isChargingThis =
						driveMode &&
						isHeroVisible &&
						nearest?.id === st.cfg.id &&
						autoScrollArmed;
					const chargeBoost = isChargingThis ? autoScrollProgress * 0.45 : 0;

					st.proximityMix += ((inRange && driveMode ? 1 : 0) - st.proximityMix) * 0.12;
					const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.8 + idx * 1.4);
					st.ringMat.opacity = Math.min(1, 0.35 + pulse * 0.18 + st.proximityMix * 0.42 + chargeBoost * 0.4);
					st.pulseRing.scale.setScalar(1 + pulse * 0.12 + st.proximityMix * 0.1 + chargeBoost * 0.25);
					st.pulseRingMat.opacity = Math.min(
						1,
						(0.14 + (1 - pulse) * 0.18) * (1 + st.proximityMix * 0.8 + chargeBoost * 1.2)
					);

					// Landmark-specific animation
					if (st.animParts.dishPivot) {
						st.animParts.dishPivot.rotation.y = Math.sin(elapsed * 0.7) * 0.9 + elapsed * 0.25;
					}
					if (st.animParts.orbitGroup) {
						st.animParts.orbitGroup.rotation.y = elapsed * 0.65;
					}
					if (st.animParts.crown) {
						st.animParts.crown.rotation.y = -elapsed * 1.1;
						st.animParts.crown.position.y = 3.55 + Math.sin(elapsed * 2.1) * 0.12;
					}
					if (st.animParts.rotor) {
						st.animParts.rotor.rotation.z = elapsed * (1.5 + st.proximityMix * 1.8);
					}
					if (st.animParts.emitter) {
						st.animParts.emitter.rotation.y = elapsed * 1.4;
						st.animParts.emitter.position.y = 4.15 + Math.sin(elapsed * 2.4) * 0.1;
					}
					if (st.animParts.signalRings) {
						st.animParts.signalRings.forEach((sr) => {
							const t = (elapsed * 0.65 + sr.phase) % 1;
							sr.mesh.scale.setScalar(0.65 + t * 2.4);
							sr.mesh.position.y = 3.85 + t * 0.9;
							sr.mat.opacity = (1 - t) * 0.7;
						});
					}

					// Project floating HTML label in 3D space
					const labelEl = labelEls[idx];
					if (labelEl) {
						if (!driveMode) {
							labelEl.style.opacity = '0';
							labelEl.style.pointerEvents = 'none';
						} else {
							projVec.set(st.cfg.position.x, st.cfg.labelHeight, st.cfg.position.z);
							projVec.project(camera);
							const inFront = projVec.z >= -1 && projVec.z <= 1;
							const sx = (projVec.x * 0.5 + 0.5) * width;
							const sy = (-projVec.y * 0.5 + 0.5) * height;
							if (inFront && sx > -40 && sx < width + 40 && sy > -40 && sy < height + 40) {
								labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
								labelEl.style.opacity = inRange ? '1' : '0.82';
								labelEl.style.pointerEvents = 'auto';
							} else {
								labelEl.style.opacity = '0';
								labelEl.style.pointerEvents = 'none';
							}
						}
					}
				});

				const prevStationId = activeStation?.id || null;
				const nextStationId = nearest?.id || null;
				if (nextStationId !== prevStationId) {
					activeStation = nearest;
					autoScrollProgress = 0;
				}

				if (driveMode && isHeroVisible && nearest && nearest.id !== lastTriggeredStationId) {
					if (!autoScrollArmed) autoScrollArmed = true;
					autoScrollProgress = Math.min(1, autoScrollProgress + dt / AUTO_SCROLL_DELAY);
					if (autoScrollBarEl) {
						autoScrollBarEl.style.transform = `scaleX(${autoScrollProgress.toFixed(3)})`;
					}
					if (autoScrollProgress >= 1) {
						navigateToStation(nearest);
					}
				} else {
					if (autoScrollArmed) autoScrollArmed = false;
					if (autoScrollProgress !== 0) autoScrollProgress = 0;
					if (autoScrollBarEl) {
						autoScrollBarEl.style.transform = 'scaleX(0)';
					}
				}
			}

			function animateEnvironment(dt) {
				// Gentle water vertex wave
				for (let i = 0; i < waterPosAttr.count; i++) {
					const wx = waterPosAttr.getX(i);
					const wz = waterPosAttr.getZ(i);
					waterPosAttr.setY(
						i,
						waterBaseY[i] +
							Math.sin(wx * 0.08 + elapsed * 0.9) * 0.22 +
							Math.cos(wz * 0.08 + elapsed * 0.7) * 0.18
					);
				}
				waterPosAttr.needsUpdate = true;

				// Spawn ring pulse
				const sp = 0.5 + 0.5 * Math.sin(elapsed * 2.2);
				spawnRingMat.opacity = 0.52 + sp * 0.35;

				// Floating data motes drift
				motes.rotation.y += dt * 0.035;
			}

			function updateCamera(dt) {
				if (isTransitioning || !camera) return;

				if (driveMode) {
					getFollowCamPose(desiredCamPos, desiredLookAt);
					const followLerp = 1 - Math.exp(-4.8 * dt);
					camera.position.lerp(desiredCamPos, followLerp);
					currentLookAt.lerp(desiredLookAt, followLerp);
					camera.lookAt(currentLookAt);
				} else {
					const orbitSpeed = prefersReducedMotion ? 0.03 : 0.11;
					const angle = elapsed * orbitSpeed;
					camera.position.set(
						Math.sin(angle) * overviewRadius,
						overviewHeight + Math.sin(elapsed * 0.4) * 0.65,
						Math.cos(angle) * overviewRadius
					);
					currentLookAt.copy(overviewCamTarget);
					camera.lookAt(currentLookAt);
				}
			}

			function renderFrame(now) {
				if (isDestroyed || !renderer || !scene || !camera) {
					animId = null;
					return;
				}
				if (isTabHidden || !isHeroVisible) {
					animId = null;
					return;
				}

				animId = requestAnimationFrame(renderFrame);
				const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
				lastTime = now;
				elapsed += dt;

				animateEnvironment(dt);
				updateRover(dt);
				updateStationsAndLabels(dt);
				updateCamera(dt);

				renderer.render(scene, camera);
			}

			startLoopFn = () => {
				if (isDestroyed || isTabHidden || !isHeroVisible || !renderer || animId !== null) return;
				lastTime = performance.now();
				animId = requestAnimationFrame(renderFrame);
			};

			stopLoopFn = () => {
				if (animId !== null) {
					cancelAnimationFrame(animId);
					animId = null;
				}
			};

			// Pause render loop when tab becomes hidden
			const onVisibilityChange = () => {
				isTabHidden = document.hidden;
				if (isTabHidden) {
					clearAllInputs();
					stopLoopFn?.();
				} else {
					startLoopFn?.();
				}
			};
			document.addEventListener('visibilitychange', onVisibilityChange);
			cleanupListeners.push(() =>
				document.removeEventListener('visibilitychange', onVisibilityChange)
			);

			// Pause render loop when hero section is scrolled out of view
			if (typeof IntersectionObserver !== 'undefined') {
				intersectionObserver = new IntersectionObserver(
					(entries) => {
						const visible = entries.some((entry) => entry.isIntersecting);
						isHeroVisible = visible;
						if (visible) {
							startLoopFn?.();
						} else {
							clearAllInputs();
							stopLoopFn?.();
						}
					},
					{ threshold: 0.05 }
				);
				intersectionObserver.observe(heroSection);
			}

			// First frame render + activate hero 3D flag (disables legacy wave canvas)
			renderer.render(scene, camera);
			sceneReady = true;
			hero3dActive?.set(true);

			// Smoothly hide loading indicator
			if (loaderEl && gsapRef) {
				gsapRef.to(loaderEl, {
					opacity: 0,
					y: -6,
					duration: 0.35,
					ease: 'power2.out',
					onComplete: () => {
						loading3d = false;
					}
				});
			} else {
				loading3d = false;
			}

			startLoopFn();
		} catch {
			if (!isDestroyed) {
				handleFallback(
					'Terjadi kendala saat memuat dunia 3D. Menampilkan versi teks agar tetap dapat digunakan.'
				);
			}
		}
	}

	onDestroy(() => {
		isDestroyed = true;
		clearAllInputs();
		if (typingTimer) {
			clearTimeout(typingTimer);
			typingTimer = null;
		}
		stopLoopFn?.();
		if (unsubscribeTheme) {
			unsubscribeTheme();
			unsubscribeTheme = null;
		}
		if (intersectionObserver) {
			intersectionObserver.disconnect();
			intersectionObserver = null;
		}
		if (resizeObserver) {
			resizeObserver.disconnect();
			resizeObserver = null;
		}
		cleanupListeners.forEach((fn) => fn());
		cleanupListeners = [];

		lookTween?.kill();
		lookTween = null;
		if (gsapRef) {
			if (camera) gsapRef.killTweensOf(camera.position);
			if (heroOverlayEl) gsapRef.killTweensOf(heroOverlayEl);
			if (hudEl) gsapRef.killTweensOf(hudEl);
			if (proximityEl) gsapRef.killTweensOf(proximityEl);
			if (loaderEl) gsapRef.killTweensOf(loaderEl);
		}

		hero3dActive?.set(false);
		disposeSceneResources();
		threeRef = null;
		gsapRef = null;
	});
</script>

<section id="hero" class="hero" bind:this={heroSection}>
	<!-- 3D Interactive Canvas (browser-only via onMount) -->
	{#if webglSupported}
		<canvas bind:this={canvasEl} class="hero-canvas" aria-label="Pulau rekayasa 3D interaktif"></canvas>
		<div class="hero-scrim" class:hero-scrim--hidden={driveMode} aria-hidden="true"></div>
	{/if}

	<!-- Projected 3D Station Labels (visible in drive mode) -->
	{#if webglSupported && sceneReady}
		<div class="station-labels" aria-hidden={!driveMode}>
			{#each STATIONS as station, i (station.id)}
				<button
					type="button"
					class="station-label"
					class:station-label--active={activeStation?.id === station.id}
					bind:this={labelEls[i]}
					on:click={() => navigateToStation(station)}
					tabindex={driveMode ? 0 : -1}
				>
					<span class="station-label__dot" class:station-label__dot--purple={station.accentKey === 'purple'}></span>
					<span class="station-label__title">{station.title}</span>
				</button>
			{/each}
		</div>
	{/if}

	<!-- Corner pills (static hero state) -->
	<div class="hero-pill hero-pill-left" class:hero-pill--hidden={driveMode}>
		<span class="pill-dot" aria-hidden="true"></span>
		<span>Based in Jakarta, ID</span>
	</div>

	<div class="hero-pill hero-pill-right" class:hero-pill--hidden={driveMode}>
		<svg
			class="pill-arrow"
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			aria-hidden="true"
		>
			<line x1="5" y1="19" x2="19" y2="5" />
			<polyline points="8 5 19 5 19 16" />
		</svg>
		<span>Electrical Engineering Student</span>
	</div>

	<!-- Static Hero Content (also serves as non-WebGL fallback) -->
	<div
		class="hero-content container"
		class:hero-content--hidden={driveMode}
		aria-hidden={driveMode}
		bind:this={heroOverlayEl}
	>
		<p class="greeting mono-tag">Hi, I'm</p>

		<h1 class="name">
			{HERO_NAME}
		</h1>

		<div class="role-block">
			<span class="role-eyebrow mono-tag">Role</span>
			<h2 class="typewriter text-gradient">
				{displayedTitle}<span class="cursor">|</span>
			</h2>
		</div>

		<p class="desc">{HERO_TAGLINE}</p>

		<div class="badges">
			<span class="badge">ITPLN Jakarta</span>
			<span class="badge">Control Systems</span>
			<span class="badge">IoT &amp; Robotics</span>
		</div>

		{#if !webglSupported}
			<div class="fallback-notice" role="status">
				<span class="fallback-dot" aria-hidden="true"></span>
				<span>{fallbackMessage}</span>
			</div>
		{:else if loading3d}
			<div class="loading-pill" bind:this={loaderEl} role="status" aria-live="polite">
				<span class="loading-spinner" aria-hidden="true"></span>
				<span>Menyiapkan dunia 3D...</span>
			</div>
		{/if}

		<div class="cta-group">
			{#if webglSupported}
				<button
					type="button"
					class="drive-btn"
					on:click={handleEnterDrive}
					disabled={!sceneReady}
				>
					<svg
						viewBox="0 0 24 24"
						width="18"
						height="18"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<circle cx="12" cy="12" r="2.5" />
						<line x1="12" y1="3" x2="12" y2="9.5" />
						<line x1="4.2" y1="16.5" x2="9.8" y2="13.2" />
						<line x1="19.8" y1="16.5" x2="14.2" y2="13.2" />
					</svg>
					<span>{sceneReady ? 'Kemudikan (WASD)' : 'Menyiapkan 3D...'}</span>
				</button>
			{/if}
			<Button href="#projects" variant="primary">View My Work</Button>
			<Button href="#contact" variant="outline">Contact Me</Button>
		</div>
	</div>

	<!-- Drive Mode HUD -->
	{#if driveMode && webglSupported && sceneReady}
		<div class="drive-hud" bind:this={hudEl}>
			<div class="hud-top">
			<button
					type="button"
					class="hud-btn"
					on:click={handleExitDrive}
				>
					<span>← Keluar Mode Kemudi</span>
					<span class="kbd mono-tag">Esc</span>
				</button>
				<button type="button" class="hud-btn hud-btn--secondary" on:click={handleResetRover}>
					<span>Reset Posisi</span>
					<span class="kbd mono-tag">R</span>
				</button>
			</div>

			{#if activeStation}
				<button
					type="button"
					class="proximity-prompt"
					bind:this={proximityEl}
					on:click={() => navigateToStation(activeStation)}
				>
					<span class="proximity-dot" aria-hidden="true"></span>
					{#if autoScrollArmed}
						<span>Menuju <strong>{activeStation.title}</strong>...</span>
					{:else}
						<span>Tekan Enter untuk buka <strong>{activeStation.title}</strong></span>
					{/if}
					<span class="proximity-arrow" aria-hidden="true">→</span>
					<span
						class="proximity-progress"
						bind:this={autoScrollBarEl}
						aria-hidden="true"
					></span>
				</button>
			{/if}

			{#if !showDpad}
				<div class="hud-hints mono-tag" aria-label="Kontrol rover">
					<span><kbd>WASD</kbd> / <kbd>↑↓←→</kbd> Gerak</span>
					<span><kbd>Space</kbd> Boost</span>
					<span><kbd>Enter</kbd> Buka Stasiun</span>
					<span><kbd>Esc</kbd> Keluar</span>
				</div>
			{/if}

			{#if showDpad}
				<div class="mobile-controls" aria-label="Kontrol sentuh rover">
					<div class="dpad">
						<button
							type="button"
							class="dpad-btn dpad-up"
							aria-label="Maju"
							on:pointerdown={(e) => setTouchControl('forward', true, e)}
							on:pointerup={(e) => setTouchControl('forward', false, e)}
							on:pointercancel={(e) => setTouchControl('forward', false, e)}
							on:pointerleave={(e) => setTouchControl('forward', false, e)}
						>
							▲
						</button>
						<button
							type="button"
							class="dpad-btn dpad-left"
							aria-label="Belok kiri"
							on:pointerdown={(e) => setTouchControl('left', true, e)}
							on:pointerup={(e) => setTouchControl('left', false, e)}
							on:pointercancel={(e) => setTouchControl('left', false, e)}
							on:pointerleave={(e) => setTouchControl('left', false, e)}
						>
							◀
						</button>
						<button
							type="button"
							class="dpad-btn dpad-down"
							aria-label="Mundur"
							on:pointerdown={(e) => setTouchControl('backward', true, e)}
							on:pointerup={(e) => setTouchControl('backward', false, e)}
							on:pointercancel={(e) => setTouchControl('backward', false, e)}
							on:pointerleave={(e) => setTouchControl('backward', false, e)}
						>
							▼
						</button>
						<button
							type="button"
							class="dpad-btn dpad-right"
							aria-label="Belok kanan"
							on:pointerdown={(e) => setTouchControl('right', true, e)}
							on:pointerup={(e) => setTouchControl('right', false, e)}
							on:pointercancel={(e) => setTouchControl('right', false, e)}
							on:pointerleave={(e) => setTouchControl('right', false, e)}
						>
							▶
						</button>
					</div>

					<button
						type="button"
						class="boost-btn"
						class:boost-btn--active={boostActive}
						aria-label="Boost"
						on:pointerdown={(e) => setTouchControl('boost', true, e)}
						on:pointerup={(e) => setTouchControl('boost', false, e)}
						on:pointercancel={(e) => setTouchControl('boost', false, e)}
						on:pointerleave={(e) => setTouchControl('boost', false, e)}
					>
						BOOST
					</button>
				</div>
			{/if}
		</div>
	{/if}

	<div class="scroll-cue" class:scroll-cue--hidden={driveMode} aria-hidden="true">
		<span></span>
	</div>
</section>

<style>
	.hero {
		position: relative;
		width: 100%;
		height: 100vh;
		min-height: 620px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 !important;
		background: transparent !important;
		overflow: hidden;
	}

	.hero::after {
		display: none !important;
	}

	/* ── Full-screen 3D Canvas ── */
	.hero-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		z-index: 0;
		background: var(--bg-base);
	}

	.hero-scrim {
		position: absolute;
		inset: 0;
		z-index: 1;
		pointer-events: none;
		background: radial-gradient(
			circle at 50% 50%,
			color-mix(in srgb, var(--bg-base) 74%, transparent) 0%,
			color-mix(in srgb, var(--bg-base) 42%, transparent) 48%,
			color-mix(in srgb, var(--bg-base) 16%, transparent) 100%
		);
		transition: opacity 0.45s ease;
	}

	.hero-scrim--hidden {
		opacity: 0;
	}

	/* ── Projected 3D Station Labels ── */
	.station-labels {
		position: absolute;
		inset: 0;
		z-index: 3;
		pointer-events: none;
		overflow: hidden;
	}

	.station-label {
		position: absolute;
		top: 0;
		left: 0;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.36rem 0.78rem;
		border-radius: 999px;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.03em;
		color: var(--text-primary);
		background: var(--overlay-bg);
		border: 1px solid var(--border);
		box-shadow: var(--card-shadow);
		cursor: pointer;
		opacity: 0;
		will-change: transform, opacity;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.station-label:hover,
	.station-label--active {
		border-color: var(--accent-blue);
		box-shadow: var(--card-shadow), var(--glow-blue);
	}

	.station-label__dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--accent-blue);
		box-shadow: var(--glow-blue);
	}

	.station-label__dot--purple {
		background: var(--accent-purple);
		box-shadow: var(--glow-purple);
	}

	/* ── Corner pills ── */
	.hero-pill {
		position: absolute;
		top: clamp(1.25rem, 3vw, 1.75rem);
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.76rem;
		letter-spacing: 0.02em;
		color: var(--text-secondary);
		padding: 0.5rem 0.95rem;
		border-radius: 999px;
		background: var(--glass-bg);
		border: 1px solid var(--border);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		z-index: 4;
		transition:
			opacity 0.35s ease,
			transform 0.35s ease;
	}

	.hero-pill-left {
		left: clamp(1rem, 3vw, 2rem);
	}

	/* Cleared from fixed ThemeToggle in +layout.svelte (top: 1.5rem; right: 2rem) */
	.hero-pill-right {
		right: 5.5rem;
	}

	.hero-pill--hidden {
		opacity: 0;
		transform: translateY(-10px);
		pointer-events: none;
	}

	.pill-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--accent-blue);
		box-shadow: var(--glow-blue);
		animation: pillPulse 2s ease-in-out infinite;
	}

	@keyframes pillPulse {
		0%,
		100% {
			opacity: 0.5;
			transform: scale(0.85);
		}
		50% {
			opacity: 1;
			transform: scale(1.1);
		}
	}

	.pill-arrow {
		color: var(--accent-blue);
	}

	/* ── Static Hero Content ── */
	.hero-content {
		position: relative;
		z-index: 3;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 1.25rem;
		padding-top: 2.5rem;
		max-width: 780px;
	}

	.hero-content--hidden {
		pointer-events: none;
	}

	.greeting {
		color: var(--accent-blue);
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.name {
		font-size: clamp(2.15rem, 5.4vw, 4rem);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.03em;
		color: var(--text-primary);
		text-shadow: 0 2px 24px color-mix(in srgb, var(--bg-base) 75%, transparent);
	}

	.role-block {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}

	.role-eyebrow {
		color: var(--text-muted);
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.typewriter {
		font-size: clamp(1.25rem, 2.5vw, 1.85rem);
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.02em;
		min-height: 1.4em;
	}

	.cursor {
		color: var(--accent-blue);
		animation: blink 1s step-end infinite;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	.desc {
		font-size: clamp(0.94rem, 1.4vw, 1.04rem);
		color: var(--text-secondary);
		line-height: 1.75;
		max-width: 540px;
		text-shadow: 0 1px 10px color-mix(in srgb, var(--bg-base) 75%, transparent);
	}

	.badges {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
	}

	.badge {
		display: inline-flex;
		align-items: center;
		font-family: var(--font-mono);
		font-size: 0.73rem;
		padding: 0.36rem 0.85rem;
		border-radius: 6px;
		background: var(--glass-bg);
		border: 1px solid var(--border);
		color: var(--text-secondary);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		transition:
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.badge:hover {
		border-color: var(--border-hover);
		color: var(--text-primary);
	}

	/* ── Loading & Fallback Status ── */
	.loading-pill,
	.fallback-notice {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.5rem 1rem;
		border-radius: 999px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-secondary);
		background: var(--card-bg);
		border: 1px solid var(--glass-border);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		max-width: 92%;
	}

	.fallback-notice {
		border-color: var(--accent-purple);
		color: var(--text-primary);
	}

	.fallback-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent-purple);
		flex-shrink: 0;
	}

	.loading-spinner {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		border: 2px solid var(--accent-blue-dim);
		border-top-color: var(--accent-blue);
		animation: spin 0.9s linear infinite;
		flex-shrink: 0;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ── CTA Buttons ── */
	.cta-group {
		display: flex;
		gap: 0.85rem;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		margin-top: 0.35rem;
	}

	.drive-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.8rem 1.55rem;
		border-radius: 30px;
		font-family: var(--font-primary);
		font-weight: 600;
		font-size: 0.98rem;
		cursor: pointer;
		color: var(--text-primary);
		background: var(--card-bg);
		border: 1.5px solid var(--accent-blue);
		box-shadow: var(--glow-blue);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		transition:
			transform 0.25s ease,
			border-color 0.25s ease,
			box-shadow 0.25s ease,
			background-color 0.25s ease,
			opacity 0.25s ease;
	}

	.drive-btn:hover:not(:disabled) {
		transform: translateY(-2px);
		background: var(--accent-blue-dim);
		border-color: var(--accent-purple);
		box-shadow: var(--glow-purple);
	}

	.drive-btn:disabled {
		opacity: 0.6;
		cursor: wait;
	}

	/* ── Drive Mode HUD ── */
	.drive-hud {
		position: absolute;
		inset: 0;
		z-index: 5;
		pointer-events: none;
	}

	.hud-top {
		position: absolute;
		top: clamp(1rem, 3vw, 1.5rem);
		left: clamp(1rem, 3vw, 2rem);
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		pointer-events: auto;
	}

	.hud-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.52rem 0.95rem;
		border-radius: 999px;
		font-family: var(--font-primary);
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--text-primary);
		background: var(--overlay-bg);
		border: 1px solid var(--border-hover);
		box-shadow: var(--card-shadow);
		cursor: pointer;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease,
			transform 0.2s ease;
	}

	.hud-btn--secondary {
		border-color: var(--border);
		color: var(--text-secondary);
	}

	.hud-btn:hover {
		border-color: var(--accent-blue);
		box-shadow: var(--card-shadow), var(--glow-blue);
		transform: translateY(-1px);
	}

	.kbd {
		padding: 0.1rem 0.4rem;
		border-radius: 5px;
		border: 1px solid var(--border);
		background: var(--glass-bg);
		color: var(--text-muted);
		font-size: 0.68rem;
	}

	.proximity-prompt {
		position: absolute;
		left: 50%;
		bottom: 5.1rem;
		transform: translateX(-50%);
		pointer-events: auto;
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.78rem 1.35rem;
		border-radius: 999px;
		font-family: var(--font-primary);
		font-size: 0.92rem;
		color: var(--text-primary);
		background: var(--overlay-bg);
		border: 1.5px solid var(--accent-blue);
		box-shadow: var(--card-shadow), var(--glow-blue);
		cursor: pointer;
		white-space: nowrap;
		overflow: hidden;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.proximity-progress {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 100%;
		height: 3px;
		transform: scaleX(0);
		transform-origin: left center;
		background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple));
		pointer-events: none;
	}

	.proximity-prompt:hover {
		border-color: var(--accent-purple);
		box-shadow: var(--card-shadow), var(--glow-purple);
	}

	.proximity-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent-blue);
		box-shadow: var(--glow-blue);
		animation: pillPulse 1.4s ease-in-out infinite;
	}

	.proximity-arrow {
		color: var(--accent-blue);
		font-weight: 700;
	}

	.hud-hints {
		position: absolute;
		left: 50%;
		bottom: 1.65rem;
		transform: translateX(-50%);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
		padding: 0.5rem 1.1rem;
		border-radius: 999px;
		background: var(--overlay-bg);
		border: 1px solid var(--border);
		color: var(--text-secondary);
		font-size: 0.72rem;
		white-space: nowrap;
	}

	.hud-hints kbd {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		padding: 0.08rem 0.35rem;
		border-radius: 4px;
		border: 1px solid var(--border-hover);
		color: var(--text-primary);
		margin-right: 0.25rem;
	}

	/* ── Mobile / Touch On-Screen D-Pad ── */
	.mobile-controls {
		position: absolute;
		left: 1rem;
		right: 1rem;
		bottom: 1.25rem;
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		pointer-events: none;
	}

	.dpad {
		display: grid;
		grid-template-columns: repeat(3, 52px);
		grid-template-rows: repeat(2, 52px);
		gap: 0.4rem;
		pointer-events: auto;
	}

	.dpad-up {
		grid-column: 2;
		grid-row: 1;
	}
	.dpad-left {
		grid-column: 1;
		grid-row: 2;
	}
	.dpad-down {
		grid-column: 2;
		grid-row: 2;
	}
	.dpad-right {
		grid-column: 3;
		grid-row: 2;
	}

	.dpad-btn,
	.boost-btn {
		border-radius: 14px;
		border: 1px solid var(--border-hover);
		background: var(--overlay-bg);
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		user-select: none;
		-webkit-user-select: none;
		touch-action: none;
		box-shadow: var(--card-shadow);
		transition:
			background-color 0.12s ease,
			border-color 0.12s ease,
			transform 0.1s ease;
	}

	.dpad-btn:active {
		background: var(--accent-blue-dim);
		border-color: var(--accent-blue);
		transform: scale(0.95);
	}

	.boost-btn {
		pointer-events: auto;
		width: 82px;
		height: 82px;
		border-radius: 50%;
		font-size: 0.78rem;
		letter-spacing: 0.08em;
		border: 1.5px solid var(--accent-purple);
		box-shadow: var(--card-shadow), var(--glow-purple);
	}

	.boost-btn--active,
	.boost-btn:active {
		background: var(--accent-purple-dim);
		transform: scale(0.94);
	}

	/* ── Scroll cue ── */
	.scroll-cue {
		position: absolute;
		bottom: clamp(1.1rem, 3vw, 2rem);
		left: 50%;
		transform: translateX(-50%);
		width: 22px;
		height: 36px;
		border: 1.5px solid var(--border-hover);
		border-radius: 12px;
		z-index: 3;
		transition: opacity 0.3s ease;
	}

	.scroll-cue--hidden {
		opacity: 0;
		pointer-events: none;
	}

	.scroll-cue span {
		position: absolute;
		top: 6px;
		left: 50%;
		transform: translateX(-50%);
		width: 4px;
		height: 8px;
		border-radius: 2px;
		background: var(--accent-blue);
		animation: scrollDown 1.8s ease-in-out infinite;
	}

	@keyframes scrollDown {
		0% {
			opacity: 1;
			top: 6px;
		}
		70% {
			opacity: 0;
			top: 18px;
		}
		100% {
			opacity: 0;
			top: 6px;
		}
	}

	/* ── Responsive ── */
	@media (max-width: 768px) {
		.hero {
			min-height: 100svh;
			height: 100svh;
		}

		.hero-pill-right {
			display: none;
		}

		.hero-pill {
			font-size: 0.68rem;
			padding: 0.42rem 0.78rem;
		}

		.hero-content {
			padding-top: 3.5rem;
			gap: 1rem;
		}

		.name {
			font-size: clamp(1.75rem, 8vw, 2.5rem);
		}

		.desc {
			font-size: 0.88rem;
			max-width: 94%;
		}

		.drive-btn {
			padding: 0.72rem 1.35rem;
			font-size: 0.9rem;
		}

		.hud-top {
			right: 4.5rem;
		}

		.hud-btn {
			font-size: 0.74rem;
			padding: 0.45rem 0.78rem;
		}

		.kbd {
			display: none;
		}

		.proximity-prompt {
			bottom: 9.8rem;
			font-size: 0.82rem;
			padding: 0.62rem 1.05rem;
			max-width: calc(100% - 2rem);
			white-space: normal;
			text-align: center;
		}

		.scroll-cue {
			display: none;
		}
	}
</style>
