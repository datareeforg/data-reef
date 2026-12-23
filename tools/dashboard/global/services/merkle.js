/**
 * services/merkle.js
 *
 * Simple Merkle tree utilities built on top of sha256Hex.
 */

import { sha256Hex } from './hash.js';

/**
 * Build a Merkle root from an array of hex leaves.
 * Pads odd layers by duplicating the last node.
 */
export function merkleRoot(hexLeaves = []) {
    if (!hexLeaves || hexLeaves.length === 0) return null;
    let layer = hexLeaves.slice().map(h => h.toString());
    while (layer.length > 1) {
        const next = [];
        for (let i = 0; i < layer.length; i += 2) {
            const left = layer[i];
            const right = (i + 1 < layer.length) ? layer[i + 1] : layer[i];
            next.push(sha256Hex(left + right));
        }
        layer = next;
    }
    return layer[0];
}