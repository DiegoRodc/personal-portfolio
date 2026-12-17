/* Runs before first paint (tiny, blocking) so a saved theme never flashes. */
try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
