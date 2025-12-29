/**
 * scene-manager.js
 * Builds Marzipano scenes from the `APP_DATA` structure, creates hotspots,
 * and provides scene lookup / prefetch helpers. The SceneManager holds an
 * array of areas where each area contains scene objects that wrap Marzipano scenes.
 */
// Scene and area management
(() => {
	class SceneManager {
		constructor(viewer) {
			this.viewer = viewer;
			this.areas = [];
			this.slugMaps = {};
		}

		createDemoAreas() {
			if (!APP_DATA || !APP_DATA.areas) {
				console.error("No areas data found");
				this.viewer.showToast("Something went wrong. Please contact Juniper House (Indigenous Student Resource Centre).");
				return;
			}

			this.areas = APP_DATA.areas.map((area) => {
				const scenes = area.scenes
					.map((scene) => {
						try {
							const base = `tiles/${area.id}/${scene.id}`;
							const source = Marzipano.ImageUrlSource.fromString(
								`${base}/{z}/{f}/{y}/{x}.jpg`,
								{ cubeMapPreviewUrl: `${base}/preview.jpg` }
							);

							const levels = scene.levels.map((level) => ({
								tileSize: level.tileSize,
								size: level.size,
								fallbackOnly: level.fallbackOnly || false,
							}));

							const geometry = new Marzipano.CubeGeometry(levels);
							const view = new Marzipano.RectilinearView(
								scene.initialViewParameters
							);

							const sceneObj = this.viewer.viewer.createScene({
								source: source,
								geometry: geometry,
								view: view,
								pinFirstLevel: true,
							});

							this.addInfoHotspots(sceneObj, scene.infoHotspots || []);
							this.addLinkHotspots(sceneObj, scene.linkHotspots || [], area.id);

							return {
								id: scene.id,
								name: scene.name,
								scene: sceneObj,
							};
						} catch (error) {
							console.error(`Error creating scene ${scene.id}:`, error);
							this.viewer.showToast(
								"Something went wrong. Please contact Juniper House (Indigenous Student Resource Centre)."
							);
							return null;
						}
					})
					.filter((scene) => scene !== null);

				return {
					id: area.id,
					name: area.name,
					scenes: scenes,
				};
			});
		}

		buildSlugMaps() {
			this.slugMaps = {};
			try {
				for (const area of this.areas) {
					const byId = {};
					const bySlug = {};
					const counts = {};
					for (const s of area.scenes) {
						const baseName = (s.name || s.id || "").replace(/\s\(\d+\)$/, "");
						let slug = this.slugifyName(baseName);
						if (!slug) slug = this.slugifyName(s.id);
						if (counts[slug]) {
							counts[slug] += 1;
							slug = `${slug}-${counts[slug]}`;
						} else {
							counts[slug] = 1;
						}
						byId[s.id] = slug;
						bySlug[slug] = s.id;
					}
					this.slugMaps[area.id] = { byId, bySlug };
				}
			} catch (e) {
				console.warn("Failed building slug maps", e);
			}
		}

		slugifyName(name) {
			return String(name || "")
				.normalize("NFKD")
				.replace(/[\u0300-\u036f]/g, "")
				.replace(/[^\w\s-]/g, "")
				.trim()
				.toLowerCase()
				.replace(/\s+/g, "-")
				.replace(/-+/g, "-")
				.replace(/^-+|-+$/g, "");
		}

		addInfoHotspots(scene, hotspots) {
			hotspots.forEach((hotspot) => {
				const element = this.createHotspotElement(hotspot);
				scene.hotspotContainer().createHotspot(element, {
					yaw: hotspot.yaw,
					pitch: hotspot.pitch,
				});
			});
		}

		addLinkHotspots(scene, hotspots, areaId) {
			hotspots.forEach((hotspot) => {
				const element = this.createLinkHotspotElement(hotspot);
				scene.hotspotContainer().createHotspot(element, {
					yaw: hotspot.yaw,
					pitch: hotspot.pitch,
				});
			});
		}

		createHotspotElement(hotspotData) {
			/**
			 * createHotspotElement
			 * Returns a DOM element for an information hotspot. The element supports
			 * both mobile (touch) and desktop (hover + click) interactions:
			 * - Mobile: long-press shows a lightweight tooltip; short tap opens a modal
			 * - Desktop: hover shows a tooltip (tippy.js if available), click opens modal
			 *
			 * The function intentionally keeps markup minimal and defers rich tooltip
			 * behavior to tippy.js when available via ResourceLoader.ensureTippyLoaded().
			 */
			const element = document.createElement("div");
			element.className = "info-hotspot";

			const icon = document.createElement("div");
			icon.className = "info-hotspot-icon";
			icon.innerHTML = '<i class="fas fa-info-circle"></i>';

			// Build tooltip content: show only title unless there's an associated video
			const hasVideo = !!(hotspotData.videoUrl || hotspotData.videoEmbed || hotspotData.youtubeId || hotspotData.video);
			let videoMarkup = '';
			if (hasVideo) {
				if (hotspotData.videoEmbed) {
					videoMarkup = `<div class="info-tooltip-video">${hotspotData.videoEmbed}</div>`;
				} else if (hotspotData.youtubeId) {
					const yid = String(hotspotData.youtubeId).trim();
					const ysrc = `https://www.youtube-nocookie.com/embed/${yid}`;
					videoMarkup = `<div class="info-tooltip-video"><iframe src="${ysrc}" width="260" height="146" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
				} else {
					const vsrc = hotspotData.videoUrl || hotspotData.video;
					videoMarkup = `<div class="info-tooltip-video"><video src="${vsrc}" width="260" height="146" preload="metadata" playsinline controls></video></div>`;
				}
			}

			const tooltipHtml = `
				<div class="info-tooltip-content">
					<h6>${hotspotData.title ?? ''}</h6>
					${hasVideo ? videoMarkup : ''}
				</div>`;

			element.appendChild(icon);

			// Mobile detection - prefer capability checks but include UA/viewport fallbacks
			const isTouchDevice = () => (
				('ontouchstart' in window) ||
				(navigator.maxTouchPoints > 0) ||
				(navigator.msMaxTouchPoints > 0)
			);
			const isMobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
			const isSmallScreen = window.innerWidth <= 768;
			const isMobile = isTouchDevice() || isMobileUserAgent || isSmallScreen;

			// Mobile-specific touch handling
				// --- Mobile interaction handlers ---
				if (isMobile) {
				let longPressTimer = null;
				let isLongPress = false;
				let touchHandled = false;
				
				icon.addEventListener('touchstart', (e) => {
					e.preventDefault();
					e.stopPropagation();
					touchHandled = false;
					isLongPress = false;
					longPressTimer = setTimeout(() => {
						isLongPress = true;
						touchHandled = true;
						// Show a compact mobile tooltip on long-press (visual hint only)
						this.showMobileTooltip(element, tooltipHtml);
					}, 500); // 500ms for long press
				}, { passive: false });

				icon.addEventListener('touchend', (e) => {
					e.preventDefault();
					e.stopPropagation();
					if (longPressTimer) {
						clearTimeout(longPressTimer);
					}
					if (!isLongPress && !touchHandled) {
						touchHandled = true;
						// Short tap - go directly to modal
						this.viewer.showInfoModal(hotspotData);
					}
				}, { passive: false });

				icon.addEventListener('touchcancel', () => {
					if (longPressTimer) {
						clearTimeout(longPressTimer);
					}
					isLongPress = false;
					touchHandled = false;
				});

				// Prevent synthetic click events on mobile which may follow touchend
				// This avoids double-opening the modal when both touch handlers and click
				// listeners are present in some browsers.
				icon.addEventListener('click', (e) => {
					e.preventDefault();
					e.stopPropagation();
				}, { passive: false });

			} else {
				// Desktop behavior - show tooltip on hover, modal on click
				icon.addEventListener("click", () => {
					this.viewer.showInfoModal(hotspotData);
				});

				// Try to initialize a rich tooltip using tippy.js when available; fall
				// back to a simple DOM tooltip if tippy fails to load.
				const initWithTippy = () => {
					if (!window.tippy) return false;
					window.tippy(icon, {
						content: tooltipHtml,
						allowHTML: true,
						interactive: true,
						placement: "top",
						animation: "scale",
						theme: "light",
						maxWidth: 320,
						appendTo: () => document.body,
						delay: [150, 0],
						trigger: 'mouseenter focus',
					});
					return true;
				};

				const initFallbackTooltip = () => {
					const fallback = document.createElement('div');
					fallback.className = 'info-hotspot-tooltip';
					fallback.innerHTML = tooltipHtml;
					element.appendChild(fallback);
					icon.addEventListener('mouseenter', () => fallback.classList.add('visible'));
					icon.addEventListener('mouseleave', () => fallback.classList.remove('visible'));
				};

				if (!initWithTippy()) {
					// Load tippy lazily; if it becomes available initialize it, else keep fallback
					window.ResourceLoader.ensureTippyLoaded().then(() => {
						if (!initWithTippy()) initFallbackTooltip();
					});
				}
			}

			return element;
		}

		showMobileTooltip(element, tooltipHtml) {
			
			// Remove any existing mobile tooltips
			const existingTooltips = document.querySelectorAll('.mobile-tooltip');
			existingTooltips.forEach(tooltip => tooltip.remove());

			// Remove any existing desktop tooltips that might interfere
			const existingDesktopTooltips = document.querySelectorAll('.info-hotspot-tooltip.visible');
			existingDesktopTooltips.forEach(tooltip => tooltip.classList.remove('visible'));

			// Create mobile tooltip
			const tooltip = document.createElement('div');
			tooltip.className = 'mobile-tooltip';
			tooltip.innerHTML = tooltipHtml;
			
			// Position tooltip
			const rect = element.getBoundingClientRect();
			tooltip.style.position = 'fixed';
			tooltip.style.left = rect.left + (rect.width / 2) + 'px';
			tooltip.style.top = (rect.top - 10) + 'px';
			tooltip.style.transform = 'translate(-50%, -100%)';
			tooltip.style.zIndex = '2000';

			document.body.appendChild(tooltip);

			// Auto-hide after 3 seconds
			setTimeout(() => {
				if (tooltip && tooltip.parentNode) {
					tooltip.remove();
				}
			}, 3000);

			// Hide on any touch outside
			const hideTooltip = (e) => {
				if (!tooltip.contains(e.target)) {
					tooltip.remove();
					document.removeEventListener('touchstart', hideTooltip);
				}
			};
			document.addEventListener('touchstart', hideTooltip);
		}

		createLinkHotspotElement(hotspotData) {
			/**
			 * createLinkHotspotElement
			 * Simple hotspot that navigates to another scene. It contains an icon and
			 * a tooltip with the target scene name. Click behavior uses the viewer
			 * `loadSceneById` pass-through which handles slug/id resolution.
			 */
			const element = document.createElement("div");
			element.className = "link-hotspot";

			const icon = document.createElement("div");
			icon.className = "link-hotspot-icon";

			const tooltip = document.createElement("div");
			tooltip.className = "link-hotspot-tooltip";
			tooltip.textContent = this.getSceneNameById(hotspotData.target);

			element.appendChild(icon);
			element.appendChild(tooltip);

			icon.addEventListener("click", () => {
				this.viewer.loadSceneById(hotspotData.target);
			});

			icon.addEventListener("mouseenter", () => {
				tooltip.classList.add("visible");
			});

			icon.addEventListener("mouseleave", () => {
				tooltip.classList.remove("visible");
			});

			return element;
		}

		getSceneNameById(fullId) {
			for (const area of this.areas) {
				for (const scene of area.scenes) {
					if (scene.id === fullId) {
						return scene.name;
					}
				}
			}
			return "Unknown Scene";
		}

		async loadSceneById(key) {
			for (let areaIndex = 0; areaIndex < this.areas.length; areaIndex++) {
				const area = this.areas[areaIndex];
				let sceneIndex = area.scenes.findIndex((s) => s.id === key);
				if (sceneIndex === -1) {
					const map = this.slugMaps?.[area.id]?.bySlug;
					const sceneId = map ? map[key] : undefined;
					if (sceneId) {
						sceneIndex = area.scenes.findIndex((s) => s.id === sceneId);
					}
				}
				if (sceneIndex !== -1) {
					this.viewer.currentArea = areaIndex;
					this.viewer.currentScene = sceneIndex;
					await this.viewer.loadScene(sceneIndex);
					return true;
				}
			}
			return false;
		}

		prefetchAdjacentScenes() {
			try {
				const area = this.areas[this.viewer.currentArea];
				if (!area || area.scenes.length < 2) return;
				const next = (this.viewer.currentScene + 1) % area.scenes.length;
				const prev =
					(this.viewer.currentScene - 1 + area.scenes.length) % area.scenes.length;
				[next, prev].forEach((idx) => {
					const s = area.scenes[idx];
					if (!s) return;
					const preview = `tiles/${area.id}/${s.id}/preview.jpg`;
					const img = new Image();
					img.loading = "eager";
					img.decoding = "async";
					img.src = preview;
				});
			} catch {}
		}
	}

	// Export to global scope
	window.SceneManager = SceneManager;
})();
