/**
 * marzipano-viewer.js
 * Core viewer class that wires Marzipano, SceneManager, UIManager and AudioSystem
 * into a single application-level object. It manages scene loading, autorotate,
 * deep links, and provides convenience methods used by UI controls.
 */
// Main MarzipanoViewer class using the core modules
(() => {
	class MarzipanoViewer {
		constructor() {
			this.viewer = null;
			this.currentArea = null;
			this.currentScene = 0;
			this.isAutoRotating = false;
			this.isFullscreen = false;
			this.marzipanoLoaded = false;
			this.dataLoaded = false;
			this.autorotate = null;
			this.elements = {
				autorotateToggle: document.getElementById("autoRotateBtn"),
				areaSelect: null,
			};
			this.splashScreen = document.getElementById("splash-screen");
			this.welcomeMessage = document.getElementById("welcomeMessage");

			// Initialize core systems
			this.audioSystem = new window.AudioSystem();
			this.sceneManager = new window.SceneManager(this);
			this.uiManager = new window.UIManager(this);
			this.enhancedFeatures = new window.EnhancedFeatures(this);

			// Initialize enhanced features and start the app
			this.enhancedFeatures.initEnhancedFeatures();
			this.init();
		}

		// Parse initial deep link from URL
		parseInitialDeepLink() {
			try {
				const url = new URL(window.location.href);
				const qScene = (url.searchParams.get("scene") || "").trim();
				if (qScene) return qScene;

				let hash = (window.location.hash || "").replace(/^#/, "").trim();
				if (!hash) return null;

				const sceneEq = hash.match(/^scene=([^&]+)/i);
				if (sceneEq) return decodeURIComponent(sceneEq[1]);

				const parts = hash.split("/").filter(Boolean);
				if (parts.length >= 2 && /^(s|scene)$/i.test(parts[0])) {
					return decodeURIComponent(parts[1]);
				}

				if (parts.length >= 2) {
					return decodeURIComponent(parts[parts.length - 1]);
				}

				return decodeURIComponent(hash);
			} catch (e) {
				return null;
			}
		}

		async init() {
			try {
				this.showSplashScreen();
				this.updateLoadingProgress(10);
				// Register service worker early so updates can be applied during load
				this.registerServiceWorker();

				this.marzipanoLoaded = await window.ResourceLoader.loadMarzipano();
				if (!this.marzipanoLoaded) {
					console.error("Failed to load Marzipano library");
					throw new Error(
						"Marzipano library not found. Please ensure marzipano.js is in the correct location."
					);
				}
				this.updateLoadingProgress(40);

				this.dataLoaded = await window.ResourceLoader.loadData();
				if (!this.dataLoaded) {
					console.error("Failed to load data.js");
					throw new Error(
						"Data file not found. Please ensure data.js is in the correct location."
					);
				}
				this.updateLoadingProgress(70);

				await this.initializeViewer();
				this.updateLoadingProgress(85);
				this.uiManager.setupViewControls();
				this.uiManager.setupEventListeners();
				this.uiManager.setupTouchGestures();
				this.uiManager.setupAutoHideControls();
				this.uiManager.setupAreaSelector();
				this.uiManager.setupFullscreenListeners();
				this.uiManager.initializeViewerYawUpdates();
				this.audioSystem.setupVolumeButton();

				this.updateLoadingProgress(100);
				this.showExploreButton();
			} catch (error) {
				this.showError(error.message);
			}
		}

		showSplashScreen() {
			if (this.splashScreen) {
				this.splashScreen.style.display = "flex";
				this.updateLoadingProgress(0);
			}
		}

		updateLoadingProgress(progress) {
			const progressFill = document.getElementById("progressFill");
			const loadingText = document.getElementById("loadingText");

			if (progressFill) {
				progressFill.style.width = `${progress}%`;
			}

			if (loadingText) {
				const messages = [
					"Loading your virtual experience...",
					"Preparing 3D environment...",
					"Loading campus data...",
					"Setting up navigation...",
					"Almost ready...",
				];
				const messageIndex = Math.floor((progress / 100) * messages.length);
				loadingText.textContent =
					messages[Math.min(messageIndex, messages.length - 1)];
			}
		}

		hideSplashScreen() {
			if (this.splashScreen) {
				this.splashScreen.classList.add("fade-out");
				setTimeout(() => {
					this.splashScreen.style.display = "none";
				}, 800);
			}
		}

		showExploreButton() {
			const exploreBtn = document.getElementById("exploreBtn");
			const loadingDiv = document.querySelector(".splash-loading");
			if (exploreBtn && loadingDiv) {
				loadingDiv.style.display = "none";
				exploreBtn.style.display = "flex";

				exploreBtn.addEventListener("click", () => {
					this.startTour();
				});
			} else {
				console.error("Explore button or loading div not found");
				this.showToast("Something went wrong. Please contact Juniper House (Indigenous Student Resource Centre).");
			}
		}

		startTour() {
			this.hideSplashScreen();
			this.enhancedFeatures.showTutorial();

			if (
				this.sceneManager.areas.length &&
				this.sceneManager.areas[this.currentArea]
			) {
				const area = this.sceneManager.areas[this.currentArea];
				this.audioSystem.playAreaAudio(area.id);
			}
		}

		async initializeViewer() {
			try {
				this.uiManager.showLoadingSpinner();

				this.viewer = new Marzipano.Viewer(document.getElementById("pano"), {
					swipe: { enabled: true },
					stage: { preload: false },
				});

				this.sceneManager.createDemoAreas();
				this.sceneManager.buildSlugMaps();

				if (this.sceneManager.areas.length === 0) {
					throw new Error(
						"No valid areas could be created. Please check your data structure."
					);
				}

				let loadedFromDeepLink = false;
				const deeplinkId = this.parseInitialDeepLink();
				if (deeplinkId) {
					loadedFromDeepLink = await this.sceneManager.loadSceneById(
						deeplinkId
					);
				}
				if (!loadedFromDeepLink) {
					const rawHash = (window.location.hash || "").replace(/^#/, "");
					const parts = rawHash.split("/").filter(Boolean);
					if (parts.length === 1) {
						const idx = this.getAreaIndexBySlug(parts[0]);
						if (idx !== -1) {
							this.currentArea = idx;
							this.currentScene = 0;
							await this.loadScene(0);
							loadedFromDeepLink = true;
						}
					}
				}
				if (!loadedFromDeepLink) {
					this.currentArea = 0;
					this.currentScene = 0;
					await this.loadScene(0);
				}

				this.setupScrollZoomLimits();
				this.setupPinchZoomLimits();
				this.uiManager.initializeViewerYawUpdates();
				this.uiManager.hideLoadingSpinner();
				this.uiManager.updateUI();
			} catch (error) {
				this.uiManager.hideLoadingSpinner();
				throw error;
			}
		}

		setupScrollZoomLimits() {
			if (!this.viewer) return;

			// Get the controls and override scroll zoom behavior
			const controls = this.viewer.controls();
			if (!controls) return;

			// Remove default scroll zoom and add custom one
			controls.unregisterMethod("scrollZoom");

			// Add custom scroll zoom with FOV limits
			const element = document.getElementById("pano");
			if (element) {
				element.addEventListener(
					"wheel",
					(e) => {
						e.preventDefault();
						const view = this.viewer.view();
						if (!view) return;

						const currentFov = view.fov();
						const delta = e.deltaY > 0 ? 0.05 : -0.05; // Same as your fovStep

						let newFov = currentFov + delta;
						newFov = Math.max(0.2, Math.min(2.2, newFov));

						if (newFov !== currentFov) {
							view.setFov(newFov, { duration: 200 });
						}
					},
					{ passive: false }
				);
			}
		}

		setupPinchZoomLimits() {
			if (!this.viewer) return;

			const controls = this.viewer.controls();
			if (controls) {
				// Try to remove Marzipano's default pinch handler (name may vary by version)
				try {
					controls.unregisterMethod("pinchZoom");
				} catch (e) {}
				try {
					controls.unregisterMethod("pinch");
				} catch (e) {}
			}
			const el = document.getElementById("pano");
			if (!el) return;
			// remove any previous listeners
			el.removeEventListener("touchstart", this._pinchTouchStart);
			el.removeEventListener("touchmove", this._pinchTouchMove);
			el.removeEventListener("touchend", this._pinchTouchEnd);

			this._pinchActive = false;
			this._pinchStartDist = 0;
			this._pinchStartFov = 0;

			this._pinchTouchStart = (e) => {
				if (!e.touches || e.touches.length !== 2) return;
				e.preventDefault();
				e.stopPropagation();
				const t0 = e.touches[0];
				const t1 = e.touches[1];
				const dx = t1.clientX - t0.clientX;
				const dy = t1.clientY - t0.clientY;
				this._pinchStartDist = Math.hypot(dx, dy);
				const view = this.viewer && this.viewer.view();
				if (!view) return;
				this._pinchStartFov = view.fov();
				this._pinchActive = true;
			};

			this._pinchTouchMove = (e) => {
				if (!this._pinchActive || !e.touches || e.touches.length !== 2) return;
				e.preventDefault();
				e.stopPropagation();

				const t0 = e.touches[0];
				const t1 = e.touches[1];
				const dx = t1.clientX - t0.clientX;
				const dy = t1.clientY - t0.clientY;
				const dist = Math.hypot(dx, dy);
				if (this._pinchStartDist <= 0) return;

				// scale = newDist / startDist
				const scale = dist / this._pinchStartDist;

				// Map scale to FOV: larger scale (fingers apart) -> zoom in (smaller FOV)
				let newFov = this._pinchStartFov / scale;

				// Clamp to same limits as buttons
				newFov = Math.max(0.2, Math.min(2.2, newFov));

				const view = this.viewer && this.viewer.view();
				if (!view) return;
				view.setFov(newFov, { duration: 0 }); // immediate during gesture
			};

			this._pinchTouchEnd = (e) => {
				// end when less than 2 touches remain
				if (!this._pinchActive) return;
				if (!e.touches || e.touches.length < 2) {
					// optionally animate to a smooth final fov using duration if desired
					const view = this.viewer && this.viewer.view();
					if (view) {
						// ensure final value is clamped (already clamped during move)
						const finalFov = Math.max(0.2, Math.min(2.2, view.fov()));
						view.setFov(finalFov, { duration: 200 });
					}
					this._pinchActive = false;
					this._pinchStartDist = 0;
					this._pinchStartFov = 0;
				}
			};

			el.addEventListener("touchstart", this._pinchTouchStart, {
				passive: false,
			});
			el.addEventListener("touchmove", this._pinchTouchMove, {
				passive: false,
			});
			el.addEventListener("touchend", this._pinchTouchEnd, { passive: false });
			el.addEventListener("touchcancel", this._pinchTouchEnd, {
				passive: false,
			});
		}

		jumpToArea(areaId) {
			const index = this.sceneManager.areas.findIndex((a) => a.id === areaId);
			if (index === -1) {
				this.showToast("Area not found", "error");
				return;
			}
			this.currentArea = index;
			this.currentScene = 0;
			this.loadScene(0);
			this.uiManager.updateUI();
			this.audioSystem.playAreaAudio(areaId);
		}

		// Pass-through method for scene loading
		async loadSceneById(key) {
			return await this.sceneManager.loadSceneById(key);
		}

		async loadScene(sceneIndex) {
			if (
				!this.sceneManager.areas.length ||
				!this.sceneManager.areas[this.currentArea]
			) {
				return;
			}

			const area = this.sceneManager.areas[this.currentArea];

			if (sceneIndex >= 0 && sceneIndex < area.scenes.length) {
				this.currentScene = sceneIndex;
				const scene = area.scenes[sceneIndex];
				scene.scene.switchTo();
				this.uiManager.updateUI();
				this.updateDeepLink();
				this.sceneManager.prefetchAdjacentScenes();

				// Preload adjacent scenes for better performance
				setTimeout(() => {
					this.uiManager.preloadAdjacentScenes();
				}, 500); // Delay to not interfere with current scene loading
			} else {
				console.error("Invalid scene index:", sceneIndex);
				this.showToast("Something went wrong. Please contact Juniper House (Indigenous Student Resource Centre).");
			}
		}

		previousScene() {
			if (!this.sceneManager.areas.length) return;
			const area = this.sceneManager.areas[this.currentArea];
			const newIndex =
				this.currentScene > 0 ? this.currentScene - 1 : area.scenes.length - 1;
			this.loadScene(newIndex);
		}

		nextScene() {
			if (!this.sceneManager.areas.length) return;
			const area = this.sceneManager.areas[this.currentArea];
			const newIndex =
				this.currentScene < area.scenes.length - 1 ? this.currentScene + 1 : 0;
			this.loadScene(newIndex);
		}

		startAutorotate() {
			if (!this.viewer) return;
			const yawSpeed = parseFloat(
				localStorage.getItem("autorotateSpeed") || "0.03"
			);
			this.autorotate = Marzipano.autorotate({
				yawSpeed,
				targetPitch: 0,
				targetFov: Math.PI / 2,
			});
			this.viewer.startMovement(this.autorotate);
			this.isAutoRotating = true;
			const btn = this.elements.autorotateToggle;
			if (btn) {
				btn.innerHTML = '<i class="fas fa-pause"></i>';
				btn.title = "Stop Auto Rotate";
			}
		}

		stopAutorotate() {
			if (this.viewer) {
				this.viewer.stopMovement();
			}
			this.autorotate = null;
			this.isAutoRotating = false;
			const btn = this.elements.autorotateToggle;
			if (btn) {
				btn.innerHTML = '<i class="fas fa-play"></i>';
				btn.title = "Start Auto Rotate";
			}
		}

		toggleAutorotate() {
			if (this.isAutoRotating) {
				this.stopAutorotate();
			} else {
				this.startAutorotate();
			}
		}

		toggleFullscreen() {
			if (!this.isFullscreen) {
				if (document.documentElement.requestFullscreen) {
					document.documentElement.requestFullscreen();
				} else if (document.documentElement.webkitRequestFullscreen) {
					document.documentElement.webkitRequestFullscreen();
				} else if (document.documentElement.msRequestFullscreen) {
					document.documentElement.msRequestFullscreen();
				}
			} else {
				if (document.exitFullscreen) {
					document.exitFullscreen();
				} else if (document.webkitExitFullscreen) {
					document.webkitExitFullscreen();
				} else if (document.msExitFullscreen) {
					document.msExitFullscreen();
				}
			}
		}

		toggleSceneList() {
			if (this.currentArea === 0) {
				const modal = document.getElementById("sceneListModal");
				if (modal.classList.contains("show")) {
					this.uiManager.hideSceneList();
				} else {
					this.uiManager.showSceneList();
				}
			} else {
				console.error("Scene list only available for QEII Library");
			}
		}

		showSceneList() {
			this.uiManager.showSceneList();
		}

		hideSceneList() {
			this.uiManager.hideSceneList();
		}

		showError(message) {
			this.showToast("Something went wrong. Please contact Juniper House (Indigenous Student Resource Centre).");
		}

		showToast(message, type = "error", duration = 5000) {
			const toast = document.createElement("div");
			toast.className = `toast toast-${type}`;
			toast.innerHTML = `
				<div class="toast-content">
					<i class="fas ${
						type === "error" ? "fa-exclamation-triangle" : "fa-info-circle"
					}"></i>
					<span class="toast-message">${message}</span>
					<button class="toast-close" aria-label="Close toast">
						<i class="fas fa-times"></i>
					</button>
				</div>
			`;

			document.body.appendChild(toast);

			setTimeout(() => {
				toast.classList.add("toast-show");
			}, 100);

			const hideTimeout = setTimeout(() => {
				this.hideToast(toast);
			}, duration);

			const closeBtn = toast.querySelector(".toast-close");
			closeBtn.addEventListener("click", () => {
				clearTimeout(hideTimeout);
				this.hideToast(toast);
			});

			return toast;
		}

		hideToast(toast) {
			toast.classList.add("toast-hide");
			setTimeout(() => {
				if (toast.parentNode) {
					toast.parentNode.removeChild(toast);
				}
			}, 300);
		}

		showInfoModal(hotspotData) {
			const modalBackdrop = document.createElement("div");
			modalBackdrop.className = "info-modal-backdrop";

			const modalContent = document.createElement("div");
			modalContent.className = "info-modal-content";

			// Prepare body content: extract any iframe/video from text and render responsively
			const rawText = String(hotspotData.text || "");
			let videoHtml = "";
			let bodyText = rawText;
			const iframeMatch = rawText.match(/<iframe[\s\S]*?<\/iframe>/i);
			const videoMatch = !iframeMatch
				? rawText.match(/<video[\s\S]*?<\/video>/i)
				: null;
			if (iframeMatch) {
				videoHtml = iframeMatch[0];
				bodyText = rawText.replace(iframeMatch[0], "").trim();
			} else if (videoMatch) {
				videoHtml = videoMatch[0];
				bodyText = rawText.replace(videoMatch[0], "").trim();
			}

			const videoBlock = videoHtml
				? `<div class="info-modal-video"><div class="responsive-embed">${videoHtml}</div></div>`
				: "";
			const textBlock = bodyText
				? `<div class="info-modal-text"><p>${bodyText}</p></div>`
				: "";

			modalContent.innerHTML = `
				<div class="info-modal-header">
					<h5>${hotspotData.title ?? ""}</h5>
					<button class="info-modal-close" aria-label="Close modal">
						<i class="fas fa-times"></i>
					</button>
				</div>
				<div class="info-modal-body">
				    ${textBlock}
					${videoBlock}
				</div>
			`;

			modalBackdrop.appendChild(modalContent);
			document.body.appendChild(modalBackdrop);

			setTimeout(() => {
				modalBackdrop.classList.add("visible");
			}, 10);

			const closeBtn = modalContent.querySelector(".info-modal-close");
			const escHandler = (e) => {
				if (e.key === "Escape") {
					this.hideInfoModal(modalBackdrop);
					this.audioSystem?.stopNarration?.();
					document.removeEventListener("keydown", escHandler);
				}
			};

			closeBtn.addEventListener("click", () => {
				this.hideInfoModal(modalBackdrop);
				this.audioSystem?.stopNarration?.();
				document.removeEventListener("keydown", escHandler);
			});

			modalBackdrop.addEventListener("click", (e) => {
				if (e.target === modalBackdrop) {
					this.hideInfoModal(modalBackdrop);
					this.audioSystem?.stopNarration?.();
					document.removeEventListener("keydown", escHandler);
				}
			});

			document.addEventListener("keydown", escHandler);

			if (hotspotData.text) {
				this.audioSystem.playHotspotAudio(hotspotData.text);
			}
		}

		hideInfoModal(modalBackdrop) {
			modalBackdrop.classList.remove("visible");
			setTimeout(() => {
				if (modalBackdrop.parentNode) {
					modalBackdrop.parentNode.removeChild(modalBackdrop);
				}
			}, 300);
		}

		showWelcomeMessage() {
			if (this.welcomeMessage) {
				this.welcomeMessage.classList.remove("hidden");
				setTimeout(() => {
					this.welcomeMessage.classList.add("hidden");
				}, 8000);
			}
		}

		hideWelcomeMessage() {
			if (this.welcomeMessage) {
				this.welcomeMessage.classList.add("hidden");
			}
		}

		updateDeepLink() {
			const area = this.sceneManager.areas[this.currentArea];
			if (!area) return;
			const areaSlug = this.getAreaSlug(area.id);
			const url = new URL(window.location.href);
			const pretty = `#/${areaSlug}`;
			const nextUrl = `${url.pathname}${url.search}${pretty}`;
			if (window.location.hash !== pretty) {
				history.replaceState(null, "", nextUrl);
			}
		}

		getAreaSlug(areaId) {
			const areaSlugMap = {
				juniper_house: "juniper-house",
			};
			return areaSlugMap[areaId] || areaId;
		}

		getAreaIndexBySlug(slug) {
			const normalize = (s) => (s || "").toLowerCase();
			const target = normalize(slug);
			for (let i = 0; i < this.sceneManager.areas.length; i++) {
				if (
					normalize(this.getAreaSlug(this.sceneManager.areas[i].id)) === target
				)
					return i;
			}
			return -1;
		}

		// Service Worker registration + update flow helper
		registerServiceWorker() {
			if (!("serviceWorker" in navigator)) return;

			try {
				navigator.serviceWorker
					.register("/sw.js")
					.then((reg) => {
						// If there's an already waiting worker, ask it to skip waiting
						if (reg.waiting) {
							reg.waiting.postMessage({ type: "SKIP_WAITING" });
						}

						reg.addEventListener("updatefound", () => {
							const newSW = reg.installing;
							if (!newSW) return;
							newSW.addEventListener("statechange", () => {
								if (
									newSW.state === "installed" &&
									navigator.serviceWorker.controller
								) {
									// New content is available; instruct it to activate
									newSW.postMessage({ type: "SKIP_WAITING" });
								}
							});
						});
					})
					.catch((err) => {
						// Registration failed; ignore silently
						console.debug("SW registration failed:", err);
					});

				// Listen for controller change to reload the page once
				navigator.serviceWorker.addEventListener("controllerchange", () => {
					if (this._swReloading) return;
					this._swReloading = true;
					window.location.reload();
				});
			} catch (e) {
				// Defensive: silently fail if any permission/runtime errors occur
			}
		}

		// Pass-through methods for enhanced features
		showTutorial() {
			this.enhancedFeatures.showTutorial();
		}

		nextTutorialStep() {
			this.enhancedFeatures.nextTutorialStep();
		}

		prevTutorialStep() {
			this.enhancedFeatures.prevTutorialStep();
		}

		finishTutorial() {
			this.enhancedFeatures.finishTutorial();
		}

		closeTutorial() {
			this.enhancedFeatures.closeTutorial();
		}

		takeScreenshot() {
			this.enhancedFeatures.takeScreenshot();
		}

		shareTour() {
			this.enhancedFeatures.shareTour();
		}

		showHelp() {
			this.enhancedFeatures.showHelp();
		}
	}

	// Export to global scope
	window.MarzipanoViewer = MarzipanoViewer;
})();
