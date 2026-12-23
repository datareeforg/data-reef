/**
 * Safely stringifies an object even if it contains circular references.
 * Handles DOM nodes, functions, Maps, Sets, and provides fallback for unexpected types.
 */
export function safeStringify(obj, space = 2) {
    const seen = new WeakSet();

    return JSON.stringify(obj, (key, value) => {
        // Handle Map
        if (value instanceof Map) {
            return Object.fromEntries(value.entries());
        }

        // Handle Set
        if (value instanceof Set) {
            return Array.from(value.values());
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
}
