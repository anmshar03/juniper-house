/**
 * app-init.js
 * Entry point that constructs the main MarzipanoViewer instance and exposes
 * a small set of global helper functions for debug/consumption by HTML UI.
 *
 * This file intentionally avoids application logic: it creates the viewer
 * and wires a lightweight global API surface used by buttons in the DOM.
 */
// Main application initialization using modular core architecture
(() => {
	let viewer = null;

	function initializeApp() {
		// Initialize the Marzipano viewer with all core modules
		viewer = new window.MarzipanoViewer();
	}

	// Global function exports for external compatibility
	window.viewer = () => viewer;
	window.jumpToArea = (areaId) => viewer?.jumpToArea(areaId);
	window.loadSceneById = (key) => viewer?.loadSceneById(key);
	window.loadScene = (sceneIndex) => viewer?.loadScene(sceneIndex);
	window.previousScene = () => viewer?.previousScene();
	window.nextScene = () => viewer?.nextScene();
	window.toggleAutorotate = () => viewer?.toggleAutorotate();
	window.toggleFullscreen = () => viewer?.toggleFullscreen();
	window.showTutorial = () => viewer?.showTutorial();
	window.showSceneList = () => viewer?.showSceneList();
	window.hideSceneList = () => viewer?.hideSceneList();
	// Toggle the scene list modal. Note: the viewer implementation only
	// exposes a scene list for the QEII Library area (area index 2). Calling
	// this in other areas will log an error from the viewer but will not throw.
	window.toggleSceneList = () => viewer?.toggleSceneList();
	window.nextTutorialStep = () => viewer?.nextTutorialStep();
	window.prevTutorialStep = () => viewer?.prevTutorialStep();
	window.finishTutorial = () => viewer?.finishTutorial();
	window.closeTutorial = () => viewer?.closeTutorial();
	window.hideWelcomeMessage = () => viewer?.hideWelcomeMessage();
	window.takeScreenshot = () => viewer?.takeScreenshot();
	window.shareTour = () => viewer?.shareTour();
	window.showHelp = () => viewer?.showHelp();

	// Initialize app when DOM is ready
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initializeApp);
	} else {
		initializeApp();
	}
})();
