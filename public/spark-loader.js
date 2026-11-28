/* Spark loader. Reads window.SPARK_CONFIG (public/spark-config.js), injects the widget script, then calls
 * window.AgentChatWidget.init({ agentId, embedKey, title }). "?spark=off" disables it for that page load. */
(function () {
  'use strict';
  try {
    if (/[?&]spark=off(&|$)/.test(window.location.search)) { window.__SPARK_DISABLED__ = true; return; }
    var me = document.currentScript;
    var base = me && me.src ? me.src.replace(/[^/]*$/, '') : '/';

    function start() {
      var c = window.SPARK_CONFIG;
      if (!c || !c.enabled || !c.scriptUrl || !c.agentId) return;
      var s = document.createElement('script');
      s.src = c.scriptUrl;
      s.async = true;
      s.onload = function () {
        try {
          if (window.AgentChatWidget && typeof window.AgentChatWidget.init === 'function') {
            window.AgentChatWidget.init({ agentId: c.agentId, embedKey: c.embedKey, title: c.title });
          }
        } catch (e) { console.warn('[spark-loader] init failed', e); }
      };
      s.onerror = function () { console.warn('[spark-loader] could not load', c.scriptUrl); };
      document.head.appendChild(s);
    }

    if (window.SPARK_CONFIG) { start(); return; }
    var cfg = document.createElement('script');
    cfg.src = base + 'spark-config.js';
    cfg.onload = start;
    cfg.onerror = function () { /* no config: widget stays off */ };
    document.head.appendChild(cfg);
  } catch (e) { /* never break the page */ }
})();
