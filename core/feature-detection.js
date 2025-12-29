/**
 * feature-detection.js
 * Small utilities to detect browser image format support (AVIF, WEBP) and
 * expose a `SUPPORTS` helper used when selecting tile/image formats.
 */
// Feature detection utilities
(() => {
	// Quick feature detection for image formats
	function supportsImageType(type) {
		try {
			const c = document.createElement('canvas');
			if (!c.getContext) return false;
			return c.toDataURL(type).indexOf(type) !== -1;
		} catch { return false; }
	}

	const SUPPORTS = {
		avif: () => supportsImageType('image/avif'),
		webp: () => supportsImageType('image/webp'),
		jpg: () => true
	};

	// Export to global scope
	window.SUPPORTS = SUPPORTS;
})();
