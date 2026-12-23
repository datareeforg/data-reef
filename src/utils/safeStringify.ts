/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Safely stringifies an object even if it contains circular references.
 * Handles DOM nodes, functions, Maps, Sets, and provides fallback for unexpected types.
 */
export function safeStringify(obj: any, space: string | number = 2): string {
  const seen = new WeakSet();

  try {
    return JSON.stringify(obj, (key, value) => { // eslint-disable-line no-restricted-syntax
      // Handle Map serialization
      if (value instanceof Map) {
        return Object.fromEntries(value.entries());
      }

      // Handle Set serialization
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
    console.warn('safeStringify failed, using fallback:', err);
    return '[Unserializable Object]';
  }
}

/**
 * Safely deep clones an object by stringifying and parsing.
 * Handles circularity by replacing circular refs with '[Circular]'.
 */
export function safeDeepClone<T>(obj: T): T {
  return JSON.parse(safeStringify(obj));
}

/**
 * Validates if an object can be safely serialized without using the safe utility.
 */
export function isSerializable(obj: any): boolean {
  try {
    JSON.stringify(obj); // eslint-disable-line no-restricted-syntax
    return true;
  } catch {
    return false;
  }
}

/**
 * Wrapped serialization with error boundary
 */
export function trySerialize(data: any, fallback = '{}'): string {
  try {
    return safeStringify(data);
  } catch (err) {
    console.error('Serialization failed:', err);
    return fallback;
  }
}
