/**
 * Safely stringifies an object even if it contains circular references.
 * Handles DOM nodes, functions, Maps, Sets, and providing fallback for unexpected types.
 */
export function safeStringify(obj, space = 2) {
  const seen = new WeakSet();

  try {
    return JSON.stringify(obj, (key, value) => {
      // Handle Map
      if (value instanceof Map) {
        return Object.fromEntries(value.entries());
      }

      // Handle Set
      if (value instanceof Set) {
        return Array.from(value.values());
      }

      // Skip DOM nodes
      if (typeof Node !== 'undefined' && value instanceof Node) {
        return '[DOM Node]';
      }

      // Skip functions
      if (typeof value === 'function') {
        return `[Function: ${value.name || 'anonymous'}]`;
      }

      // Handle circular refs
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) {
          return '[Circular]';
        }
        seen.add(value);
      }

      return value;
    }, space);
  } catch (err) {
    console.warn('safeStringify failed:', err);
    return '[Unserializable Object]';
  }
}

/**
 * Safely deep clones an object by stringifying and parsing.
 */
export function safeDeepClone(obj) {
  return JSON.parse(safeStringify(obj));
}
