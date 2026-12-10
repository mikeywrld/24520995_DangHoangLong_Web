/**
 * W3C WebMCP browser-side runtime shim & consent bridge.
 *
 * When a browser natively implements navigator.modelContext, we use it directly.
 * Otherwise (when VITE_WEBMCP_SHIM !== 'false'), we attach a standards-aligned
 * shim on navigator.modelContext so the in-page Agent Copilot simulator can
 * list, invoke, and test Human-in-the-Loop consent gates in any standard browser.
 */
const listeners = new Set();
let consentHandler = null;

function notify() {
  listeners.forEach((fn) => fn());
}

export function setConsentHandler(fn) {
  consentHandler = fn;
  return () => {
    if (consentHandler === fn) consentHandler = null;
  };
}

export function subscribeTools(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function ensureModelContext() {
  if (typeof navigator === 'undefined') return null;

  if (!('modelContext' in navigator) && import.meta.env.VITE_WEBMCP_SHIM !== 'false') {
    const registry = new Map();
    const shim = {
      __isShim: true,
      registerTool(def) {
        if (!def?.name || typeof def.execute !== 'function') {
          throw new Error('Invalid WebMCP tool definition');
        }
        registry.set(def.name, def);
        notify();
      },
      unregisterTool(name) {
        registry.delete(name);
        notify();
      },
      listTools() {
        return [...registry.values()];
      },
      async invokeTool(name, args = {}) {
        const tool = registry.get(name);
        if (!tool) throw new Error(`Tool "${name}" is not registered`);
        const client = {
          async requestUserInteraction(options) {
            if (!consentHandler) {
              throw new Error('Human consent handler unavailable – mutation blocked');
            }
            const approved = await consentHandler({ toolName: name, args, ...options });
            if (!approved) throw new Error('Action canceled by user');
            return true;
          },
        };
        return tool.execute(args, client);
      },
    };
    Object.defineProperty(navigator, 'modelContext', {
      value: shim,
      configurable: true,
      writable: true,
    });
  }

  return 'modelContext' in navigator ? navigator.modelContext : null;
}

export function getRegisteredTools() {
  const mc = typeof navigator !== 'undefined' ? navigator.modelContext : null;
  if (!mc || typeof mc.listTools !== 'function') return [];
  return mc.listTools();
}
