/**
 * ui-manager.js
 * DOM wiring and UI control handlers (buttons, selectors, modals, gestures).
 * Provides helpers used by the viewer for showing/hiding controls, scene lists,
 * and performing cache-related actions via the service worker.
 */
// UI management and controls
(() => {
	class UIManager {
		constructor(viewer) {
			this.viewer = viewer;
			this.controlsVisible = true;
			this.touchStartTime = 0;
		}

		setupViewControls() {
			/**
			 * setupViewControls
			 * Wire up the on-screen view navigation and zoom buttons.
			 * Uses a small `moveConfig` to create smooth, predictable camera changes.
			 * The helper `animateViewChange` centralizes safety checks for the Marzipano view.
			 */
			const viewUpBtn = document.getElementById("viewUpBtn");
			const viewDownBtn = document.getElementById("viewDownBtn");
			const viewLeftBtn = document.getElementById("viewLeftBtn");
			const viewRightBtn = document.getElementById("viewRightBtn");
			const zoomInBtn = document.getElementById("zoomInBtn");
			const zoomOutBtn = document.getElementById("zoomOutBtn");

			// Configuration for smooth movement
			const moveConfig = {
				pitchStep: 0.05, // Smaller step for smoother movement
				yawStep: 0.05, // Smaller step for smoother movement
				fovStep: 0.05, // Smaller zoom step
				duration: 200, // Animation duration in ms
				easing: "ease-out", // Easing function
			};

			// Helper function to create smooth animated movement
			const animateViewChange = (targetSetter) => {
				if (!this.viewer.viewer) return;

				const view = this.viewer.viewer.view();
				targetSetter(view);
			};

			if (viewUpBtn) {
				viewUpBtn.addEventListener("click", () => {
					animateViewChange((view) => {
						const currentPitch = view.pitch();
						const newPitch = Math.max(
							currentPitch - moveConfig.pitchStep,
							-Math.PI / 2
						);
						view.setPitch(newPitch, { duration: moveConfig.duration });
					});
				});
			}

			if (viewDownBtn) {
				viewDownBtn.addEventListener("click", () => {
					animateViewChange((view) => {
						const currentPitch = view.pitch();
						const newPitch = Math.min(
							currentPitch + moveConfig.pitchStep,
							Math.PI / 2
						);
						view.setPitch(newPitch, { duration: moveConfig.duration });
					});
				});
			}

			if (viewLeftBtn) {
				viewLeftBtn.addEventListener("click", () => {
					animateViewChange((view) => {
						const currentYaw = view.yaw();
						const newYaw = currentYaw - moveConfig.yawStep;
						view.setYaw(newYaw, { duration: moveConfig.duration });
					});
				});
			}

			if (viewRightBtn) {
				viewRightBtn.addEventListener("click", () => {
					animateViewChange((view) => {
						const currentYaw = view.yaw();
						const newYaw = currentYaw + moveConfig.yawStep;
						view.setYaw(newYaw, { duration: moveConfig.duration });
					});
				});
			}

			if (zoomInBtn) {
				zoomInBtn.addEventListener("click", () => {
					animateViewChange((view) => {
						const fov = view.fov();
						const newFov = Math.max(fov - moveConfig.fovStep, 0.2);
						view.setFov(newFov, { duration: moveConfig.duration });
					});
				});
			}

			if (zoomOutBtn) {
				zoomOutBtn.addEventListener("click", () => {
					animateViewChange((view) => {
						const fov = view.fov();
						const newFov = Math.min(fov + moveConfig.fovStep, 2.2);
						view.setFov(newFov, { duration: moveConfig.duration });
					});
				});
			}
		}

		setupEventListeners() {
			/**
			 * setupEventListeners
			 * Attach handlers for keyboard, navigation buttons, fullscreen and hashchange.
			 * Note: hashchange handling attempts to load a scene or switch area based
			 * on a friendly slug (e.g. `#/<area-slug>` or `#scene=<id>`).
			 */
			const menuBtn = document.getElementById("menuBtn");
			const prevSceneBtn = document.getElementById("prevSceneBtn");
			const nextSceneBtn = document.getElementById("nextSceneBtn");
			const autoRotateBtn = document.getElementById("autoRotateBtn");
			const fullscreenBtn = document.getElementById("fullscreenBtn");
			const closeSceneList = document.getElementById("closeSceneList");

			if (menuBtn) {
				menuBtn.addEventListener("click", () => {
					this.viewer.toggleSceneList();
				});
			}

			if (prevSceneBtn) {
				prevSceneBtn.addEventListener("click", () => {
					this.viewer.previousScene();
				});
			}

			if (nextSceneBtn) {
				nextSceneBtn.addEventListener("click", () => {
					this.viewer.nextScene();
				});
			}

			if (autoRotateBtn) {
				autoRotateBtn.addEventListener("click", () => {
					this.viewer.toggleAutorotate();
				});
			}

			if (fullscreenBtn) {
				fullscreenBtn.addEventListener("click", () => {
					this.viewer.toggleFullscreen();
				});
			}

			if (closeSceneList) {
				closeSceneList.addEventListener("click", () => {
					this.viewer.hideSceneList();
				});
			}

			document.addEventListener("keydown", (e) => {
				this.handleKeyPress(e);
			});

			window.addEventListener("hashchange", async () => {
				const rawHash = (window.location.hash || "").replace(/^#/, "");
				const parts = rawHash.split("/").filter(Boolean);
				if (parts.length === 1) {
					const idx = this.viewer.getAreaIndexBySlug(parts[0]);
					if (idx !== -1) {
						if (idx !== this.viewer.currentArea) this.viewer.currentArea = idx;
						await this.viewer.loadScene(0);
						return;
					}
				}
				const id = this.viewer.parseInitialDeepLink();
				if (id) await this.viewer.sceneManager.loadSceneById(id);
			});
		}

		setupTouchGestures() {
			/**
			 * setupTouchGestures
			 * Minimal touch handling to detect short taps (toggle UI) while allowing
			 * standard Marzipano gestures to operate for longer touches/drags.
			 * We check the touch duration and number of touches to avoid false positives.
			 */
			const pano = document.getElementById("pano");
			if (!pano) return;

			pano.addEventListener(
				"touchstart",
				(e) => {
					this.touchStartTime = Date.now();
				},
				{ passive: true }
			);

			pano.addEventListener(
				"touchend",
				(e) => {
					const touchDuration = Date.now() - this.touchStartTime;
					if (touchDuration < 200 && e.touches.length === 0) {
						this.toggleControls();
					}
				},
				{ passive: true }
			);
		}

		setupAutoHideControls() {
			let hideTimer;
			const resetHideTimer = () => {
				clearTimeout(hideTimer);
				this.showControls();
				hideTimer = setTimeout(() => {
					this.hideControls();
				}, 3000);
			};

			document.addEventListener("mousemove", resetHideTimer);
			document.addEventListener("touchstart", resetHideTimer);
		}

		setupAreaSelector() {
			const areaSelect = document.getElementById("areaSelect");
			if (!areaSelect) return;

			this.viewer.elements.areaSelect = areaSelect;

			this.viewer.sceneManager.areas.forEach((area, index) => {
				const option = document.createElement("option");
				option.value = index;
				option.textContent = area.name;
				areaSelect.appendChild(option);
			});

			if (this.viewer.currentArea != null) {
				areaSelect.value = String(this.viewer.currentArea);
			}

			areaSelect.addEventListener("change", async (e) => {
				const areaIndex = parseInt(e.target.value);
				if (
					areaIndex >= 0 &&
					areaIndex < this.viewer.sceneManager.areas.length
				) {
					this.viewer.currentArea = areaIndex;
					this.viewer.currentScene = 0;
					await this.viewer.loadScene(0);
					const area = this.viewer.sceneManager.areas[this.viewer.currentArea];
					this.viewer.audioSystem.playAreaAudio(area.id);
					this.showSceneTip(area.id, area.scenes?.[0]?.name || "");
					this.viewer.updateDeepLink();
				}
			});
		}

		setupFullscreenListeners() {
			document.addEventListener("fullscreenchange", () => {
				this.viewer.isFullscreen = !!document.fullscreenElement;
			});

			document.addEventListener("webkitfullscreenchange", () => {
				this.viewer.isFullscreen = !!document.webkitFullscreenElement;
			});

			document.addEventListener("msfullscreenchange", () => {
				this.viewer.isFullscreen = !!document.msFullscreenElement;
			});
		}

		updateUI() {
			const sceneCounter = document.getElementById("sceneCounter");
			const areaSelect = document.getElementById("areaSelect");
			const menuBtn = document.getElementById("menuBtn");

			if (
				this.viewer.sceneManager.areas.length &&
				this.viewer.sceneManager.areas[this.viewer.currentArea]
			) {
				const area = this.viewer.sceneManager.areas[this.viewer.currentArea];
				const scene = area.scenes[this.viewer.currentScene];

				if (sceneCounter) {
					sceneCounter.textContent = `${this.viewer.currentScene + 1} / ${
						area.scenes.length
					}`;
				}

				if (areaSelect) {
					areaSelect.value = this.viewer.currentArea;
				}

				if (menuBtn) {
					const hiddenAreas = [];
					menuBtn.style.display = hiddenAreas.includes(area.id)
						? "none"
						: "flex";
				}

				this.showSceneTip(area.id, scene.name);
			}
		}

		populateSceneList() {
			const notRequiredScenes = new Set(
				[
					"-10", "-11", "-12", "-14", "2", "-6.0", "-6.1", "-6.2.1", "-7", "-8", "3",
					"4", "5", "6.2.1", "6.2.3", "6.2.4", "6.2.5", 
				].map((s) => s.toLowerCase())
			);

			const sceneListBody = document.getElementById("sceneListBody");
			if (!sceneListBody || !this.viewer.sceneManager.areas.length) return;

			sceneListBody.innerHTML = "";
			const currentArea =
				this.viewer.sceneManager.areas[this.viewer.currentArea];

			// Deduplicate scenes by baseName
			const uniqueScenes = new Map();
			currentArea.scenes.forEach((scene, index) => {
				const baseName = scene.name.replace(/\s\(\d+\)$/, "").trim();
				if (!uniqueScenes.has(baseName.toLowerCase())) {
					uniqueScenes.set(baseName.toLowerCase(), { baseName, index });
				}
			});

			// Convert to array, filter exclusions, sort alphabetically
			const sortedScenes = Array.from(uniqueScenes.values())
				.filter(
					({ baseName }) => !notRequiredScenes.has(baseName.toLowerCase())
				)
				.sort((a, b) => a.baseName.localeCompare(b.baseName));

			// Render
			for (const { baseName, index } of sortedScenes) {
				const sceneItem = document.createElement("div");
				sceneItem.className = "scene-item";
				if (index === this.viewer.currentScene) {
					sceneItem.classList.add("active");
				}

				sceneItem.innerHTML = `
            <div class="scene-number"><i class="fas fa-location-dot"></i></div>
            <div class="scene-info">
                <h6>${baseName}</h6>
                <small>Click to view this scene</small>
            </div>
        `;

				sceneItem.addEventListener("click", () => {
					this.viewer.loadScene(index);
					this.hideSceneList();
				});

				sceneListBody.appendChild(sceneItem);
			}
		}

		showSceneList() {
			/**
			 * showSceneList
			 * Display the scene list modal for the current area. The list is
			 * populated each time so it reflects the current area/scene state.
			 */
			const modal = document.getElementById("sceneListModal");
			if (modal) {
				this.populateSceneList();
				modal.classList.add("show");
			}
		}

		hideSceneList() {
			/**
			 * hideSceneList
			 * Hide the scene list modal if visible.
			 */
			const modal = document.getElementById("sceneListModal");
			if (modal) {
				modal.classList.remove("show");
			}
		}

		showControls() {
			/**
			 * showControls
			 * Make UI chrome visible. Uses a CSS class `controls-hidden` on <body>
			 * to allow transitions and centralized styling.
			 */
			this.controlsVisible = true;
			document.body.classList.remove("controls-hidden");
		}

		hideControls() {
			/**
			 * hideControls
			 * Hide UI chrome when the user is inactive for an immersive experience.
			 */
			this.controlsVisible = false;
			document.body.classList.add("controls-hidden");
		}

		toggleControls() {
			/**
			 * toggleControls
			 * Convenience wrapper for toggling UI chrome visibility. Called from
			 * short taps on touch devices and other quick actions.
			 */
			if (this.controlsVisible) {
				this.hideControls();
			} else {
				this.showControls();
			}
		}

		showLoadingSpinner() {
			const spinner = document.getElementById("loadingSpinner");
			if (spinner) {
				spinner.classList.remove("hidden");
			}
		}

		hideLoadingSpinner() {
			const spinner = document.getElementById("loadingSpinner");
			if (spinner) {
				spinner.classList.add("hidden");
			}
		}

		/**
		 * showSceneTip(areaId, sceneName)
		 * Placeholder hook that can be overridden to show a small toast or UI hint
		 * about the current scene (for example: scene name, short description,
		 * or contextual controls). Left intentionally empty to keep the UI
		 * implementation minimal in the base project.
		 */
		showSceneTip(areaId, sceneName) {
			return;
		}

		initializeViewerYawUpdates() {
			if (!this.viewer.viewer) return;
			const view = this.viewer.viewer.view();
			const needle = document.getElementById("radarNeedle");
			if (!needle) return;
			const update = () => {
				const yaw = view.yaw();
				const deg = (yaw * 180) / Math.PI;
				needle.style.transform = `translate(-50%, -100%) rotate(${deg}deg)`;
				requestAnimationFrame(update);
			};
			update();
		}

		handleKeyPress(e) {
			switch (e.key) {
				case "ArrowLeft":
					this.viewer.previousScene();
					break;
				case "ArrowRight":
					this.viewer.nextScene();
					break;
				case "Escape":
					this.hideSceneList();
					break;
				case " ":
					e.preventDefault();
					this.viewer.toggleAutorotate();
					break;
			}
		}

		// Cache management utilities for tile preloading
		async preloadSceneTiles(sceneId) {
			/**
			 * preloadSceneTiles(sceneId)
			 * Build a small set of tile URLs (preview + level 1/2 tiles) and send a
			 * `PRELOAD_SCENE_TILES` message to the Service Worker. The SW performs
			 * the heavy work of fetching and storing tiles. This keeps the UI thread
			 * responsive and avoids duplicate fetch logic.
			 */
			if (!navigator.serviceWorker?.controller) {
				return;
			}

			try {
				// Get scene data to build tile URLs
				const sceneData = window.APP_DATA?.scenes?.find(s => s.id === sceneId);
				if (!sceneData) return;

				// Generate tile URLs for different zoom levels
				const tileUrls = [];
				const basePath = `./tiles/${sceneData.path}`;
				
				// Preload preview image first
				tileUrls.push(`${basePath}/preview.jpg`);
				
				// Preload key tiles (level 1 and 2 for quick loading)
				const faces = ['b', 'd', 'f', 'l', 'r', 'u'];
				const levels = [1, 2];
				
				for (const level of levels) {
					for (const face of faces) {
						const tilesPerSide = Math.pow(2, level);
						for (let row = 0; row < tilesPerSide; row++) {
							for (let col = 0; col < tilesPerSide; col++) {
								tileUrls.push(`${basePath}/${level}/${face}/${row}/${col}.jpg`);
							}
						}
					}
				}

				// Send preload message to service worker
				navigator.serviceWorker.controller.postMessage({
					type: 'PRELOAD_SCENE_TILES',
					sceneId,
					tileUrls
				});
			} catch (e) {
				console.error('Error preloading scene tiles:', e);
			}
		}

		async getCacheStats() {
			/**
			 * getCacheStats
			 * Ask the service worker for basic cache counts via MessageChannel. The
			 * returned object has `{ tiles, images, version }` or an `{ error }`.
			 */
			if (!navigator.serviceWorker?.controller) return null;

			return new Promise((resolve) => {
				const channel = new MessageChannel();
				channel.port1.onmessage = (event) => {
					resolve(event.data);
				};

				navigator.serviceWorker.controller.postMessage(
					{ type: 'GET_CACHE_STATS' },
					[channel.port2]
				);
			});
		}

		async clearCaches() {
			/**
			 * clearCaches
			 * Instruct the service worker to delete tile and image caches and return
			 * the result over the message channel. UI can use this to offer a "Clear cache" action.
			 */
			if (!navigator.serviceWorker?.controller) return null;

			return new Promise((resolve) => {
				const channel = new MessageChannel();
				channel.port1.onmessage = (event) => {
					resolve(event.data);
				};

				navigator.serviceWorker.controller.postMessage(
					{ type: 'CLEAR_CACHES' },
					[channel.port2]
				);
			});
		}

		// Preload adjacent scenes when current scene loads
		preloadAdjacentScenes() {
			/**
			 * preloadAdjacentScenes
			 * Attempt to preload tiles for the previous and next scenes to improve
			 * perceived navigation speed. NOTE: some viewer implementations use
			 * `currentScene` instead of `currentSceneIndex`. The existing check
			 * references `this.viewer.currentSceneIndex` — if your viewer uses
			 * `currentScene` the preloader will appear inactive. This is a
			 * non-invasive note; do not change behavior here unless you update the
			 * viewer to provide a consistent property.
			 */
			if (!this.viewer.currentSceneIndex || !window.APP_DATA?.scenes) return;

			const currentIndex = this.viewer.currentSceneIndex;
			const scenes = window.APP_DATA.scenes;
			
			// Preload previous and next scenes
			const toPreload = [];
			if (currentIndex > 0) toPreload.push(scenes[currentIndex - 1].id);
			if (currentIndex < scenes.length - 1) toPreload.push(scenes[currentIndex + 1].id);

			toPreload.forEach(sceneId => {
				setTimeout(() => this.preloadSceneTiles(sceneId), 1000); // Delay to not interfere with current loading
			});
		}
	}

	// Export to global scope
	window.UIManager = UIManager;
})();
