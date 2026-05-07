/* Local-preview stub for MRAID 2.0.
   Real ad servers replace/inject the actual mraid.js at serve time;
   this stub lets the creative run in a plain browser and lets adClick()
   fall back to window.open(). */
(function () {
  if (typeof window.mraid !== 'undefined') return;
  var listeners = {};
  window.mraid = {
    getVersion: function () { return '2.0'; },
    getState: function () { return 'default'; },
    isViewable: function () { return true; },
    addEventListener: function (ev, fn) {
      (listeners[ev] = listeners[ev] || []).push(fn);
      // fire ready immediately
      if (ev === 'ready') { try { fn(); } catch (_) {} }
    },
    removeEventListener: function (ev, fn) {
      if (!listeners[ev]) return;
      listeners[ev] = listeners[ev].filter(function (f) { return f !== fn; });
    },
    open: function (url) {
      try { window.open(url, '_blank'); } catch (_) {}
    },
    close: function () {},
    expand: function () {},
    useCustomClose: function () {},
  };
})();
