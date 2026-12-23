/**
 * services/security.js
 *
 * Security middleware & helper utilities intended for server-side Node/Express.
 * Implements basic API key validation and rate-limit skeleton (to be backed by Redis or Cloud Memorystore in production).
 */

import crypto from 'crypto';
import { safeStringify } from './utils.js';

const VALID_API_KEYS = (process.env.API_KEYS || '').split(',').map(k=>k.trim()).filter(Boolean);

// Basic API key middleware
export function requireApiKey(req, res, next) {
    const key = req.headers['x-api-key'] || req.query.api_key;
    if (!key) return res.status(401).json({ error: 'API key required' });
    if (!VALID_API_KEYS.includes(key)) return res.status(403).json({ error: 'Invalid API key' });
    next();
}

// Simple HMAC signer for payloads
export function signPayload(payload) {
    const secret = process.env.PAYLOAD_SECRET || 'dev-secret';
    return crypto.createHmac('sha256', secret).update(safeStringify(payload)).digest('hex');
}