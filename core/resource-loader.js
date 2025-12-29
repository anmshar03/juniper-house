/**
 * resource-loader.js
 * Lightweight resource loader utilities used during startup to dynamically
 * load scripts and styles (Marzipano, data.js, Tippy tooltips) without
 * blocking initial render. Exposes `ResourceLoader` on window.
 */
// Resource loading utilities
(() => {
	function loadScript(src) {
		return new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = src;
			script.defer = true;
			script.onload = resolve;
			script.onerror = reject;
			document.head.appendChild(script);
		});
	}

	function loadStyle(href) {
		return new Promise((resolve, reject) => {
			const link = document.createElement("link");
			link.rel = "preload";
			link.as = "style";
			link.href = href;
			link.onload = () => {
				link.onload = null;
				link.rel = "stylesheet";
				resolve();
			};
			link.onerror = reject;
			document.head.appendChild(link);
		});
	}

	async function loadMarzipano() {
		const possiblePaths = [
			"vendor/marzipano.js",
			"./vendor/marzipano.js",
			"../vendor/marzipano.js",
			"marzipano.js",
			"./marzipano.js",
		];
		for (const path of possiblePaths) {
			try {
				await loadScript(path);
				if (typeof Marzipano !== "undefined") {
					return true;
				}
			} catch (e) {
				console.error(`Failed to load from: ${path}`, e);
			}
		}
		console.error("All Marzipano loading attempts failed");
		return false;
	}

	async function loadData() {
		const possiblePaths = ["data.js", "./data.js", "../data.js"];
		for (const path of possiblePaths) {
			try {
				await loadScript(path);
				if (typeof APP_DATA !== "undefined") {
					return true;
				}
			} catch (e) {
				console.error(`Failed to load data from: ${path}`, e);
			}
		}
		console.error("All data loading attempts failed");
		return false;
	}

	// Lazy loader for Tippy.js when a tooltip is first needed
	let tippyLoadingPromise = null;
	function ensureTippyLoaded() {
		if (window.tippy) return Promise.resolve();
		if (tippyLoadingPromise) return tippyLoadingPromise;
		tippyLoadingPromise = (async () => {
			try {
				await loadStyle("https://unpkg.com/tippy.js@6/dist/tippy.css");
				await loadScript("https://unpkg.com/@popperjs/core@2");
				await loadScript("https://unpkg.com/tippy.js@6");
			} catch (e) {
				console.warn("Tippy failed to load; continuing without tooltips", e);
			}
		})();
		return tippyLoadingPromise;
	}

	// Export to global scope
	window.ResourceLoader = {
		loadScript,
		loadStyle,
		loadMarzipano,
		loadData,
		ensureTippyLoaded
	};
})();
