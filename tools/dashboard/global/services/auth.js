/**
 * services/auth.js
 *
 * Firebase Auth helpers (server-side). Provides user role management utilities.
 */

import admin from 'firebase-admin';

export async function createUserWithRole({ email, password, displayName, role = 'analyst' }) {
    const user = await admin.auth().createUser({ email, password, displayName });
    // store custom claims for RBAC
    await admin.auth().setCustomUserClaims(user.uid, { role });
    // Persist to Firestore users collection (optional)
    await admin.firestore().collection('users').doc(user.uid).set({
        email,
        displayName,
        role,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return user;
}

export async function requireAdmin(req, res, next) {
    // Express middleware for Cloud Functions verifying ID token and role
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer (.*)$/);
    if (!match) return res.status(401).send('Missing token');
    const idToken = match[1];
    try {
        const decoded = await admin.auth().verifyIdToken(idToken);
        if (decoded?.role !== 'admin') return res.status(403).send('Admin role required');
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).send('Invalid token');
    }
}