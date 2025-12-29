/**
 * enhanced-features.js
 * Augments the viewer with optional UX features: tutorial flow, screenshots,
 * share dialog, user preferences, and a lightweight cache manager UI.
 *
 * This module expects a `viewer` instance with some public helpers (showToast, uiManager, etc.).
 */
// Enhanced features and tutorial system
(() => {
	class EnhancedFeatures {
		// Constructor
		// - viewer: the main viewer instance this feature module augments
		// Initializes internal state used by tutorial, screenshots, and cache UI
		constructor(viewer) {
				this.viewer = viewer;
			this.tutorialStep = 0;
			this.totalTutorialSteps = 0;
			this.tutorialCompleted = false;
			this.screenshots = [];
			this.tourProgress = {
				areasVisited: new Set(),
				hotspotsClicked: new Set(),
				totalTime: 0,
			};
			this.startTime = Date.now();
		}

		// Public initializer
		// Wires up the optional enhanced features. Safe to call once after viewer is ready.
		// Side effects: registers event listeners, starts progress timer, and loads prefs.
		initEnhancedFeatures() {
			this.setupTutorialSystem();
			this.setupProgressTracking();
			this.setupEnhancedModals();
			this.setupQuickActions();
			this.loadUserPreferences();
		}

		// Tutorial wiring
		// Finds the tutorial button (if present) and opens the tutorial overlay when clicked.
		setupTutorialSystem() {
			const tutorialBtn = document.getElementById("tutorialBtn");
			if (tutorialBtn) {
				tutorialBtn.addEventListener("click", () => this.showTutorial());
			}
		}

		// Progress tracking
		// Starts a lightweight timer that updates the tour duration every second.
		// Stores elapsed time in `this.tourProgress.totalTime`.
		setupProgressTracking() {
			setInterval(() => {
				this.tourProgress.totalTime = Date.now() - this.startTime;
			}, 1000);
		}

		// Prepare modal placeholders for enhanced UI elements
		// Currently only sets a reference; modals are created lazily when shown.
		setupEnhancedModals() {
			this.enhancedInfoModal = null;
		}

		// Expose a few convenience functions globally for quick access
		// e.g. window.takeScreenshot() can be used by custom UI or keyboard shortcuts.
		setupQuickActions() {
			window.takeScreenshot = () => this.takeScreenshot();
			window.shareTour = () => this.shareTour();
			window.showHelp = () => this.showHelp();
			window.showCacheManager = () => this.showCacheManager();
		}

	// Load persisted user preferences from localStorage
	// Restores tutorial completed flag, audio mute state and preferred TTS voice if available
	loadUserPreferences() {
			const preferences = localStorage.getItem("tourPreferences");
			if (preferences) {
				try {
					const prefs = JSON.parse(preferences);
					this.tutorialCompleted = prefs.tutorialCompleted || false;
					// Load voice preference, but default to muted if no preference exists
					this.viewer.audioSystem.isMuted = prefs.isMuted !== undefined ? prefs.isMuted : true;
					if (prefs.voiceName && "speechSynthesis" in window) {
						const tryAssign = () => {
							const v = speechSynthesis
								.getVoices()
								.find((v) => v.name === prefs.voiceName);
							if (v) this.viewer.audioSystem.selectedVoice = v;
						};
						tryAssign();
						speechSynthesis.onvoiceschanged = () => {
							tryAssign();
						};
					}
				} catch (e) {
					console.error("Error loading preferences:", e);
				}
			}
			const defaultVoice = "Google UK English Male";
			if ("speechSynthesis" in window) {
				const assignDefault = () => {
					const v = speechSynthesis
						.getVoices()
						.find((vv) => /Google UK English Male/i.test(vv.name));
					if (v) this.viewer.audioSystem.selectedVoice = v;
				};
				assignDefault();
				speechSynthesis.onvoiceschanged = () => assignDefault();
			}
			try {
				const prefs = {
					tutorialCompleted: this.tutorialCompleted,
					isMuted: this.viewer.audioSystem.isMuted,
					lastVisit: Date.now(),
					voiceName: defaultVoice,
				};
				localStorage.setItem("tourPreferences", JSON.stringify(prefs));
			} catch {}
		}

		// Persist user preferences to localStorage
		// Includes tutorial completion, mute state, last visit timestamp and selected voice name
		saveUserPreferences() {
			const preferences = {
				tutorialCompleted: this.tutorialCompleted,
				isMuted: this.viewer.audioSystem.isMuted,
				lastVisit: Date.now(),
				voiceName: this.viewer.audioSystem.selectedVoice?.name || null,
			};
			localStorage.setItem("tourPreferences", JSON.stringify(preferences));
		}

		// Open the tutorial overlay and reset progress
		// Finds tutorial steps in DOM and shows the first step
		showTutorial() {
			const tutorialOverlay = document.getElementById("tutorialOverlay");
			if (tutorialOverlay) {
				tutorialOverlay.style.display = "flex";
				this.tutorialStep = 0;
				this.totalTutorialSteps = document.querySelectorAll('.tutorial-step').length;
				this.showTutorialStep(0);
			}
		}

		// Display a specific tutorial step by index
		// - Hides all steps, activates the requested one, and updates progress dots
		showTutorialStep(step) {
			const steps = document.querySelectorAll(".tutorial-step");
			steps.forEach((s) => s.classList.remove("active"));

			const currentStep = document.getElementById(`tutorialStep${step + 1}`);
			if (currentStep) {
				currentStep.classList.add("active");
				// Ensure progress dots reflect total steps and current index
				const total = this.totalTutorialSteps || document.querySelectorAll('.tutorial-step').length;
				const progress = currentStep.querySelector('.tutorial-progress');
				if (progress) {
					progress.innerHTML = '';
					for (let i = 0; i < total; i++) {
						const dot = document.createElement('div');
						dot.className = 'tutorial-dot' + (i === step ? ' active' : '');
						progress.appendChild(dot);
					}
				}
			}
		}

		// Move the tutorial forward one step. If at the end, mark tutorial finished.
		nextTutorialStep() {
			this.tutorialStep++;
			const total = this.totalTutorialSteps || document.querySelectorAll('.tutorial-step').length;
			if (this.tutorialStep >= total) {
				// If user clicks Next on the last step, finish the tutorial
				this.finishTutorial();
				this.tutorialStep = total - 1;
				return;
			}
			this.showTutorialStep(this.tutorialStep);
		}

		// Move the tutorial back one step (clamped to 0)
		prevTutorialStep() {
			this.tutorialStep--;
			if (this.tutorialStep < 0) this.tutorialStep = 0;
			this.showTutorialStep(this.tutorialStep);
		}

		// Mark tutorial as finished, hide the overlay and persist preference
		finishTutorial() {
			const tutorialOverlay = document.getElementById("tutorialOverlay");
			if (tutorialOverlay) {
				tutorialOverlay.style.display = "none";
			}
			this.tutorialCompleted = true;
			this.saveUserPreferences();
			this.viewer.showToast("Tutorial completed! Enjoy exploring!", "success");
		}

		// Close the tutorial without showing the 'completed' message (but mark completed)
		closeTutorial() {
			const tutorialOverlay = document.getElementById("tutorialOverlay");
			if (tutorialOverlay) {
				tutorialOverlay.style.display = "none";
			}
			this.tutorialCompleted = true;
			this.saveUserPreferences();
		}

	// Capture a screenshot of the viewer canvas and trigger a download
	// Side effects: creates a temporary link to download the PNG and stores metadata in `this.screenshots`
	takeScreenshot() {
			try {
				// Get the Marzipano viewer's canvas element
				const panoElement = document.getElementById("pano");
				const canvas = panoElement.querySelector("canvas");
				
				if (!canvas) {
					this.viewer.showToast("Unable to capture screenshot. Please try again.", "error");
					return;
				}

				// Create a new canvas to capture the screenshot
				const screenshotCanvas = document.createElement("canvas");
				const ctx = screenshotCanvas.getContext("2d");
				
				screenshotCanvas.width = canvas.width;
				screenshotCanvas.height = canvas.height;
				
				// Draw the current frame to our screenshot canvas
				ctx.drawImage(canvas, 0, 0);
				
				// Convert to blob and trigger download. toBlob is async and provides a blob callback.
				// If successful we create an object URL, click a temporary link, then revoke the URL.
				screenshotCanvas.toBlob((blob) => {
					if (blob) {
						const url = URL.createObjectURL(blob);
						const link = document.createElement("a");
						const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
						link.download = `virtual-tour-screenshot-${timestamp}.png`;
						link.href = url;
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
						URL.revokeObjectURL(url);
						
						this.viewer.showToast("Screenshot saved successfully!", "success");
						
						this.screenshots.push({
							timestamp: Date.now(),
							area: this.viewer.currentArea,
							scene: this.viewer.currentScene,
						});
					} else {
						this.viewer.showToast("Failed to generate screenshot.", "error");
					}
				}, "image/png");
				
			} catch (error) {
				console.error("Screenshot error:", error);
				this.viewer.showToast("Screenshot failed. Please try again.", "error");
			}
		}

	// Share the tour using Web Share API when available, with clipboard and modal fallbacks
	shareTour() {
			const shareData = {
				title: "The Commons Virtual Tour",
				text: "Check out this amazing virtual tour of Memorial University!",
				url: window.location.href,
			};

			// Try Web Share API first (mobile/modern browsers)
			if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
				navigator.share(shareData)
					.then(() => {
						this.viewer.showToast("Tour shared successfully!", "success");
					})
					.catch((error) => {
						console.error("Share failed:", error);
						// Fallback to clipboard if share was cancelled or failed
						this.copyToClipboard();
					});
			} else if (navigator.clipboard && navigator.clipboard.writeText) {
				// Fallback to clipboard copy
				this.copyToClipboard();
			} else {
				// Final fallback - create a modal with the URL
				this.showShareModal();
			}
		}

		// Try to write the tour URL to the clipboard. On failure, open the share modal as fallback.
		copyToClipboard() {
			navigator.clipboard.writeText(window.location.href)
				.then(() => {
					this.viewer.showToast("Tour URL copied to clipboard!", "success");
				})
				.catch((error) => {
					console.error("Clipboard copy failed:", error);
					this.showShareModal();
				});
		}

		// Fallback share dialog
		// Creates a simple modal with the current URL and a button to copy it
		showShareModal() {
			const modal = document.createElement("div");
			modal.className = "info-modal-backdrop";
			modal.innerHTML = `
				<div class="info-modal-content">
					<div class="info-modal-header">
						<h5>Share Virtual Tour</h5>
						<button class="info-modal-close" aria-label="Close modal">
							<i class="fas fa-times"></i>
						</button>
					</div>
					<div class="info-modal-body">
						<p>Copy this URL to share the virtual tour:</p>
						<div style="background: rgba(255,255,255,0.1); padding: 10px; border-radius: 5px; margin: 10px 0; word-break: break-all; font-family: monospace;">
							${window.location.href}
						</div>
						<button id="copyUrlBtn" class="tutorial-btn primary" style="width: 100%; margin-top: 10px;">
							<i class="fas fa-copy"></i> Copy URL
						</button>
					</div>
				</div>
			`;

			document.body.appendChild(modal);
			setTimeout(() => modal.classList.add("visible"), 10);

			const closeBtn = modal.querySelector(".info-modal-close");
			const copyBtn = modal.querySelector("#copyUrlBtn");

			const closeModal = () => {
				modal.classList.remove("visible");
				setTimeout(() => {
					if (modal.parentNode) {
						modal.parentNode.removeChild(modal);
					}
				}, 300);
			};

			closeBtn.addEventListener("click", closeModal);
			modal.addEventListener("click", (e) => {
				if (e.target === modal) closeModal();
			});

			copyBtn.addEventListener("click", () => {
				// Try to copy using the Clipboard API; on fail, select the text for manual copy
				if (navigator.clipboard) {
					navigator.clipboard.writeText(window.location.href).then(() => {
						this.viewer.showToast("URL copied to clipboard!", "success");
						closeModal();
					}).catch(() => {
						// Fallback: select the text
						this.selectUrlText(modal);
					});
				} else {
					this.selectUrlText(modal);
				}
			});
		}

		// Helper used by the share modal: selects the URL text so users can manually copy it
		selectUrlText(modal) {
			const urlDiv = modal.querySelector("div[style*='background']");
			const range = document.createRange();
			range.selectNodeContents(urlDiv);
			const selection = window.getSelection();
			selection.removeAllRanges();
			selection.addRange(range);
			this.viewer.showToast("URL selected. Press Ctrl+C to copy.", "info");
		}

	// Display a help modal with short instructions about controls and features
	showHelp() {
			const helpContent = `
				<div class="info-modal-content-enhanced">
					<div class="info-modal-header-enhanced">
						<div class="info-modal-title">
							<i class="fas fa-life-ring"></i>
							Help & Support
						</div>
						<button class="info-modal-close-enhanced" onclick="this.closest('.info-modal-enhanced').style.display='none'">
							<i class="fas fa-times"></i>
						</button>
					</div>
					<div class="info-modal-body-enhanced">
						<div class="info-modal-description">
							Need help navigating the virtual tour? Here are some tips:
						</div>
						<div class="info-modal-features">
							<div class="info-feature">
								<div class="info-feature-icon">
									<i class="fas fa-mouse-pointer"></i>
								</div>
								<div class="info-feature-title">Navigation</div>
								<div class="info-feature-desc">Click and drag to look around, use arrow keys for movement</div>
							</div>
							<div class="info-feature">
								<div class="info-feature-icon">
									<i class="fa-solid fa-circle-info"></i>
								</div>
								<div class="info-feature-title">Hotspots</div>
								<div class="info-feature-desc">Click on glowing dots for information and navigation</div>
							</div>
							<div class="info-feature">
								<div class="info-feature-icon">
									<i class="fas fa-expand"></i>
								</div>
								<div class="info-feature-title">Fullscreen</div>
								<div class="info-feature-desc">Click the expand button for immersive viewing</div>
							</div>
							<div class="info-feature">
								<div class="info-feature-icon">
									<i class="fas fa-play"></i>
								</div>
								<div class="info-feature-title">Auto Rotate</div>
								<div class="info-feature-desc">Toggle automatic rotation with the play/pause button in the top-right</div>
							</div>
							<div class="info-feature">
								<div class="info-feature-icon">
									<i class="fa-solid fa-circle"></i>
								</div>
								<div class="info-feature-title">Link Hotspot</div>
								<div class="info-feature-desc">Follow circular markers to move between connected scenes</div>
							</div>
							<div class="info-feature">
								<div class="info-feature-icon">
									<i class="fas fa-volume-up"></i>
								</div>
								<div class="info-feature-title">Audio</div>
								<div class="info-feature-desc">Toggle audio narration for accessibility</div>
							</div>
						</div>
						<div class="info-modal-description">
							For <a href="https://www.mun.ca/indigenous/students/st-johns-campus/juniper-house/" style="color:#D4AF37; text-decoration: underline;">Technical Support</a>, please visit our contact page.
						</div>
					</div>
				</div>
			`;

			const helpModal = document.createElement("div");
			helpModal.className = "info-modal-enhanced";
			helpModal.style.display = "flex";
			helpModal.innerHTML = helpContent;
			document.body.appendChild(helpModal);

			helpModal.addEventListener("click", (e) => {
				if (e.target === helpModal) {
					helpModal.remove();
				}
			});
		}

		// Cache Management System
	// Show the cache manager modal
	// - wires up buttons inside the modal to refresh stats, preload current area, or clear caches
	async showCacheManager() {
			const modal = document.getElementById('cacheManagerModal');
			const closeBtn = document.getElementById('closeCacheManager');
			const refreshBtn = document.getElementById('refreshCacheStats');
			const preloadBtn = document.getElementById('preloadCurrentArea');
			const clearBtn = document.getElementById('clearCacheBtn');

			if (!modal) return;

			// Show modal
			modal.classList.add('show');

			// Setup event listeners
			const closeModal = () => {
				modal.classList.remove('show');
			};

			closeBtn.addEventListener('click', closeModal);
			modal.addEventListener('click', (e) => {
				if (e.target === modal) closeModal();
			});

			// Cache action handlers
			refreshBtn.addEventListener('click', () => this.updateCacheStats());
			preloadBtn.addEventListener('click', () => this.preloadCurrentArea());
			clearBtn.addEventListener('click', () => this.clearAllCaches());

			// Load initial cache stats
			this.updateCacheStats();
		}

	// Query cache statistics from uiManager and display them in the modal
	// If cache support is not available, shows a helpful message.
	async updateCacheStats() {
			const statsContent = document.getElementById('cacheStatsContent');
			if (!statsContent) return;

			statsContent.innerHTML = '<p>Loading cache information...</p>';

			try {
				if (!this.viewer?.uiManager?.getCacheStats) {
					statsContent.innerHTML = '<p style="color: #dc3545;">Cache management not available</p>';
					return;
				}

				const stats = await this.viewer.uiManager.getCacheStats();
				
				if (stats && !stats.error) {
					const totalCached = stats.tiles + stats.images;
					statsContent.innerHTML = `
						<p><strong>Cache Version:</strong> ${stats.version}</p>
						<p><strong>Panorama Tiles:</strong> ${stats.tiles} cached</p>
						<p><strong>Other Images:</strong> ${stats.images} cached</p>
						<p><strong>Total Items:</strong> ${totalCached}</p>
						<p style="color: #D4AF37; margin-top: 0.5rem;">
							<i class="fas fa-info-circle"></i> 
							Cached items load instantly on repeat visits
						</p>
					`;
				} else {
					statsContent.innerHTML = '<p style="color: #dc3545;">Unable to load cache statistics</p>';
				}
			} catch (e) {
				console.error('Error loading cache stats:', e);
				statsContent.innerHTML = '<p style="color: #dc3545;">Error loading cache information</p>';
			}
		}

	// Trigger preloading of adjacent scenes for the current area
	// Provides UI feedback by swapping button text and updating stats after completion
	async preloadCurrentArea() {
			const btn = document.getElementById('preloadCurrentArea');
			if (!btn || !this.viewer?.uiManager?.preloadAdjacentScenes) return;

			const originalText = btn.innerHTML;
			btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Preloading...';
			btn.disabled = true;

			try {
				// Preload current area scenes
				this.viewer.uiManager.preloadAdjacentScenes();
				
				// Show success feedback
				btn.innerHTML = '<i class="fas fa-check"></i> Preloaded!';
				setTimeout(() => {
					btn.innerHTML = originalText;
					btn.disabled = false;
				}, 2000);

				// Update stats after preloading
				setTimeout(() => this.updateCacheStats(), 1000);
			} catch (e) {
				console.error('Error preloading area:', e);
				btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
				setTimeout(() => {
					btn.innerHTML = originalText;
					btn.disabled = false;
				}, 2000);
			}
		}

	// Clear all cached panorama tiles/images via uiManager.clearCaches (if available)
	// Prompts the user for confirmation and shows progress/error states on the button
	async clearAllCaches() {
			const btn = document.getElementById('clearCacheBtn');
			if (!btn) return;

			// Confirm action
			if (!confirm('Are you sure you want to clear all cached images? This will remove all stored panorama tiles and images.')) {
				return;
			}

			const originalText = btn.innerHTML;
			btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Clearing...';
			btn.disabled = true;

			try {
				if (this.viewer?.uiManager?.clearCaches) {
					const result = await this.viewer.uiManager.clearCaches();
					
					if (result && !result.error) {
						btn.innerHTML = '<i class="fas fa-check"></i> Cleared!';
						// Update stats to show empty cache
						setTimeout(() => this.updateCacheStats(), 500);
					} else {
						btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
					}
				} else {
					btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Not Available';
				}

				setTimeout(() => {
					btn.innerHTML = originalText;
					btn.disabled = false;
				}, 2000);
			} catch (e) {
				console.error('Error clearing caches:', e);
				btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
				setTimeout(() => {
					btn.innerHTML = originalText;
					btn.disabled = false;
				}, 2000);
			}
		}
	}

	// Export to global scope
	window.EnhancedFeatures = EnhancedFeatures;
})();
