/**
 * audio-system.js
 * Handles speech synthesis and voice narration for areas and hotspots.
 *
 * Responsibilities:
 * - Choose an appropriate speechSynthesis voice on supported browsers
 * - Provide helpers to narrate area descriptions and hotspot content
 * - Wire UI volume buttons and lightweight user notification
 */
// Audio system and voice management
(() => {
	class AudioSystem {
		constructor() {
			this.isMuted = true; // Default to muted/disabled
			this.selectedVoice = null;
			this.areaDescriptions = {
				juniper_house:
					"Welcome to Juniper House! This is a great area for seating with your friends and collaborative study.",
			};
			this.initVoiceSelection();
		}

		initVoiceSelection() {
			if (!("speechSynthesis" in window)) {
				console.warn("SpeechSynthesis not supported in this browser.");
				return;
			}

			const selectVoice = () => {
				const voices = speechSynthesis.getVoices();
				console.log(
					"Available voices:",
					voices.map((v) => ({ name: v.name, lang: v.lang }))
				);

				// 1) Prefer Apple’s high-quality en-GB voice (e.g., Daniel)
				let vsel = voices.find(
					(v) => /en-GB/i.test(v.lang) && /Daniel/i.test(v.name)
				);
				// 2) Otherwise, any en-GB voice
				if (!vsel) {
					vsel = voices.find((v) => /en-GB/i.test(v.lang));
				}
				// 3) Otherwise, any high-quality English voice (e.g., en-US Siri voices)
				if (!vsel) {
					vsel = voices.find(
						(v) => /^en-/i.test(v.lang) && /Siri|Alex|Samantha/i.test(v.name)
					);
				}
				// 4) Fallback to any English voice
				if (!vsel) {
					vsel = voices.find((v) => /^en-/i.test(v.lang));
				}
				// 5) Absolute fallback to any voice
				if (!vsel && voices.length > 0) {
					vsel = voices[0];
					console.warn(
						"No English voice found, using default voice:",
						vsel.name
					);
				}

				this.selectedVoice = vsel || null;
				if (!this.selectedVoice) {
					console.error("No voices available for speech synthesis.");
				} else {
					console.log(
						"Selected voice:",
						this.selectedVoice.name,
						this.selectedVoice.lang
					);
				}
			};

			selectVoice();
			speechSynthesis.onvoiceschanged = () => selectVoice();
		}

		// Extract narratable text from an element or string, excluding media-related content
		extractNarratableText(input, element = null) {
			let tempElement = element;
			if (!tempElement && typeof input === "string") {
				// Parse the string into a temporary DOM element
				tempElement = document.createElement("div");
				tempElement.innerHTML = input.trim();
			}
			if (!tempElement) return "";

			let text = "";
			const walk = document.createTreeWalker(
				tempElement,
				NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
				{
					acceptNode: (node) => {
						if (node.nodeType === Node.TEXT_NODE) {
							return NodeFilter.FILTER_ACCEPT;
						}
						if (node.nodeType === Node.ELEMENT_NODE) {
							const tagName = node.tagName.toLowerCase();
							if (
								tagName === "video" ||
								tagName === "img" ||
								tagName === "iframe" ||
								node.classList.contains("no-narrate") ||
								node.hasAttribute("data-no-narrate") ||
								node.hasAttribute("data-video") ||
								node.hasAttribute("data-image") ||
								node.hasAttribute("data-iframe")
							) {
								return NodeFilter.FILTER_REJECT;
							}
						}
						return NodeFilter.FILTER_SKIP;
					},
				}
			);

			while (walk.nextNode()) {
				const node = walk.currentNode;
				const nodeText = node.textContent.trim();
				// Allow descriptive text (e.g. "photos", "picture") to be narrated.
				// Only filter out likely actionable or media-control phrases (video/play/stream/etc.)
				if (
					nodeText &&
					!/^(https?:\/\/)/i.test(nodeText) &&
					!/\b(video|watch|play|stream|movie|clip|iframe|embed)\b/i.test(nodeText)
				) {
					text += nodeText + " ";
				}
			}

			text = text.trim();
			return text;
		}

		// Check if text or element is non-narratable (URLs, media keywords, or fully non-narratable elements)
		isNonNarratable(text, element = null) {
			// Check if text is empty or whitespace
			if (!text || !text.trim()) {
				return true;
			}

			// Check if text is a URL
			if (/^(https?:\/\/)/i.test(text.trim())) {
				return true;
			}

			// Check for video, image, or iframe-related keywords
			// Only treat explicit media/control related words as non-narratable.
			// Descriptive mentions like "photo" or "picture" should not suppress narration.
			const nonNarratableKeywords =
				/\b(video|watch|play|stream|movie|clip|iframe|embed)\b/i;
			if (nonNarratableKeywords.test(text)) {
				return true;
			}

			// Check if element is fully non-narratable
			if (element) {
				const isNonNarratableElement =
					element.tagName.toLowerCase() === "video" ||
					element.tagName.toLowerCase() === "img" ||
					element.tagName.toLowerCase() === "iframe" ||
					element.hasAttribute("data-no-narrate") ||
					element.classList.contains("no-narrate");
				if (isNonNarratableElement) {
					return true;
				}
				// Check if the element is a link to a URL
				if (
					element.tagName.toLowerCase() === "a" &&
					/^(https?:\/\/)/i.test(element.href)
				) {
					return true;
				}
			}

			return false;
		}

		playAreaAudio(areaId) {
			if (
				this.isMuted ||
				!("speechSynthesis" in window) ||
				this.narrationEnabled === false
			) {
				return;
			}

			const description = this.areaDescriptions[areaId];
			if (description) {
				speechSynthesis.cancel();
				const utterance = new SpeechSynthesisUtterance(description);
				if (this.selectedVoice) {
					utterance.voice = this.selectedVoice;
					utterance.lang = this.selectedVoice.lang;
				} else {
					utterance.lang = "en-GB";
				}
				utterance.volume = 1.0;
				utterance.rate = 1.0;
				utterance.pitch = 1.0;
				utterance.onstart = () => console.log("Playing area audio:", areaId);
				utterance.onerror = (e) => console.error("Speech error:", e);
				speechSynthesis.speak(utterance);
			}
		}

		playHotspotAudio(text, element = null) {
			if (
				this.isMuted ||
				!("speechSynthesis" in window) ||
				this.narrationEnabled === false
			) {
				return;
			}

			// Extract narratable text from the input
			let narratableText = this.extractNarratableText(text, element);

			// Check if the text is non-narratable
			if (this.isNonNarratable(narratableText, element)) {
				return;
			}

			// Narrate the text if it’s not empty
			if (narratableText) {
				speechSynthesis.cancel();
				const utterance = new SpeechSynthesisUtterance(narratableText);
				if (this.selectedVoice) {
					utterance.voice = this.selectedVoice;
					utterance.lang = this.selectedVoice.lang;
				} else {
					utterance.lang = "en-GB";
				}
				utterance.volume = 1.0;
				utterance.rate = 1.0;
				utterance.pitch = 1.0;
				utterance.onstart = () =>
					console.log(
						"Playing hotspot audio:",
						narratableText.substring(0, 20) + "..."
					);
				utterance.onerror = (e) => console.error("Speech error:", e);
				speechSynthesis.speak(utterance);
			} else {
				console.log("Skipping narration: No narratable text found");
			}
		}

		stopNarration() {
			try {
				if ("speechSynthesis" in window) {
					speechSynthesis.cancel();
				}
			} catch (e) {
				console.error("Error stopping narration:", e);
			}
		}

		setupVolumeButton() {
			const volumeBtn = document.getElementById("volumeBtn");
			const splashVolumeBtn = document.getElementById("splashVolumeBtn");
			const applyIcon = (btn) => {
				if (!btn) return;
				btn.innerHTML = this.isMuted
					? '<i class="fas fa-volume-mute"></i>'
					: '<i class="fas fa-volume-up"></i>';
				btn.title = this.isMuted
					? "Enable Voice Narration"
					: "Disable Voice Narration";
			};

			const toggle = () => {
				this.isMuted = !this.isMuted;
				if (this.isMuted) {
					this.stopNarration();
				}
				applyIcon(volumeBtn);
				applyIcon(splashVolumeBtn);
			};

			if (volumeBtn) volumeBtn.addEventListener("click", toggle);
			if (splashVolumeBtn) splashVolumeBtn.addEventListener("click", toggle);

			applyIcon(volumeBtn);
			applyIcon(splashVolumeBtn);

			this.showVoiceNotification();
		}

		showVoiceNotification() {
			const notification = document.createElement("div");
			notification.className = "voice-notification";
			notification.innerHTML = `
                <div class="voice-notification-content">
                    <div class="voice-notification-header">
                        <i class="fas fa-volume-up"></i>
                        <span>Voice Narration Available</span>
                    </div>
                    <p>Want to hear area descriptions and hotspot information? Click the volume icon to enable voice narration!</p>
                    <div class="voice-notification-actions">
                        <button class="voice-btn enable" onclick="this.closest('.voice-notification').remove(); document.getElementById('volumeBtn').click();">
                            <i class="fas fa-volume-up"></i> Enable Voice
                        </button>
                        <button class="voice-btn dismiss" onclick="this.closest('.voice-notification').remove();">
                            <i class="fas fa-times"></i> Not Now
                        </button>
                    </div>
                </div>
            `;

			document.body.appendChild(notification);

			const style = document.createElement("style");
			style.textContent = `
                .voice-notification {
                    position: fixed;
                    top: 80px;
                    right: 20px;
                    z-index: 10000;
                    background: rgba(0, 0, 0, 0.9);
                    backdrop-filter: blur(10px);
                    border-radius: 12px;
                    padding: 20px;
                    max-width: 320px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    animation: slideInRight 0.3s ease-out;
                }
                .voice-notification-header {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: #fff;
                    font-weight: 600;
                    margin-bottom: 10px;
                }
                .voice-notification-header i {
                    color: #4CAF50;
                }
                .voice-notification p {
                    color: #ccc;
                    font-size: 14px;
                    line-height: 1.4;
                    margin: 0 0 15px 0;
                }
                .voice-notification-actions {
                    display: flex;
                    gap: 10px;
                }
                .voice-btn {
                    flex: 1;
                    padding: 8px 12px;
                    border: none;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 4px;
                }
                .voice-btn.enable {
                    background: #4CAF50;
                    color: white;
                }
                .voice-btn.enable:hover {
                    background: #45a049;
                }
                .voice-btn.dismiss {
                    background: rgba(255, 255, 255, 0.1);
                    color: #ccc;
                }
                .voice-btn.dismiss:hover {
                    background: rgba(255, 255, 255, 0.2);
                }
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @media (max-width: 480px) {
                    .voice-notification {
                        right: 10px;
                        left: 10px;
                        max-width: none;
                    }
                }
            `;
			document.head.appendChild(style);

			setTimeout(() => {
				if (notification.parentNode) {
					notification.style.animation = "slideInRight 0.3s ease-in reverse";
					setTimeout(() => {
						if (notification.parentNode) {
							notification.parentNode.removeChild(notification);
						}
					}, 300);
				}
			}, 10000);
		}
	}

	window.AudioSystem = AudioSystem;
})();
