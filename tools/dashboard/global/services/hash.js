/**
 * services/hash.js
 *
 * Shared SHA-256 hashing utilities for server-side modules.
 * Uses Node's crypto library and returns hex-encoded hashes.
 */

import crypto from 'crypto';
import { safeStringify } from './utils.js';

export function sha256Hex(input) {
    const buf = typeof input === 'string' ? input : safeStringify(input);
    return crypto.createHash('sha256').update(buf).digest('hex');
}