/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { db, auth } from '../firebase.ts';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  serverTimestamp, 
  query, 
  where,
  deleteDoc
} from 'firebase/firestore';

export interface PresenceUser {
  uid: string;
  displayName: string;
  photoURL: string;
  cursorX: number;
  cursorY: number;
  lastActive: any;
  focusMetricId: string | null;
}

export function usePresence() {
  const [users, setUsers] = useState<PresenceUser[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const presenceRef = doc(db, 'presence', user.uid);

    const updatePresence = (e: MouseEvent) => {
      setDoc(presenceRef, {
        uid: user.uid,
        displayName: user.displayName || 'Researcher',
        photoURL: user.photoURL || '',
        cursorX: e.clientX / window.innerWidth,
        cursorY: e.clientY / window.innerHeight,
        lastActive: serverTimestamp(),
        focusMetricId: null // Can be updated by components
      }, { merge: true });
    };

    window.addEventListener('mousemove', updatePresence);

    // Initial presence
    setDoc(presenceRef, {
      uid: user.uid,
      displayName: user.displayName || 'Researcher',
      photoURL: user.photoURL || '',
      cursorX: 0.5,
      cursorY: 0.5,
      lastActive: serverTimestamp(),
      focusMetricId: null
    }, { merge: true });

    // Cleanup on disconnect
    const cleanup = () => {
      deleteDoc(presenceRef);
    };
    window.addEventListener('beforeunload', cleanup);

    // Listen to others
    const q = query(collection(db, 'presence'), where('uid', '!=', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const activeUsers: PresenceUser[] = [];
      snapshot.forEach((doc) => {
        activeUsers.push(doc.data() as PresenceUser);
      });
      setUsers(activeUsers);
    });

    return () => {
      unsubscribe();
      window.removeEventListener('mousemove', updatePresence);
      window.removeEventListener('beforeunload', cleanup);
      cleanup();
    };
  }, [user]);

  return { users };
}
