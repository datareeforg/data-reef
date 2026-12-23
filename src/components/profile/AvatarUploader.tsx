/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Check, Loader2, Camera } from 'lucide-react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { storage, db, auth } from '../../firebase.ts';
import { Avatar } from '../core/Avatar.tsx';
import { handleFirestoreError, OperationType } from '../../utils/firestoreErrors.ts';

interface AvatarUploaderProps {
  currentPhotoURL?: string | null;
  displayName?: string | null;
  onUploadSuccess?: (url: string) => void;
}

export const AvatarUploader: React.FC<AvatarUploaderProps> = ({ 
  currentPhotoURL, 
  displayName,
  onUploadSuccess 
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const selectedFile = e.dataTransfer.files?.[0];
    if (selectedFile) validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile: File) => {
    // Validation
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Only JPG, PNG, and WebP are supported');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setSuccess(false);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) validateAndSetFile(selectedFile);
  };

  const processImage = async (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = Math.min(img.width, img.height);
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Center crop
        const offsetX = (img.width - size) / 2;
        const offsetY = (img.height - size) / 2;
        ctx.drawImage(img, offsetX, offsetY, size, size, 0, 0, 512, 512);

        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob'));
        }, 'image/webp', 0.8);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  const handleUpload = async () => {
    if (!file || !auth.currentUser) return;

    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const processedBlob = await processImage(file);
      const timestamp = Date.now();
      const storageRef = ref(storage, `avatars/${auth.currentUser.uid}/${timestamp}.webp`);
      const uploadTask = uploadBytesResumable(storageRef, processedBlob);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(p);
        },
        (err) => {
          setError(err.message);
          setUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          // Update Firestore
          const userRef = doc(db, 'users', auth.currentUser!.uid);
          try {
            await updateDoc(userRef, {
              photoURL: downloadURL,
              avatarUpdatedAt: timestamp,
              updatedAt: new Date().toISOString()
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser!.uid}`);
          }

          setSuccess(true);
          setUploading(false);
          setFile(null);
          setPreview(null);
          if (onUploadSuccess) onUploadSuccess(downloadURL);
          
          setTimeout(() => setSuccess(false), 3000);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-6">
        <div 
          className={`relative group rounded-full p-1 transition-all ${isDragging ? 'ring-4 ring-accent ring-offset-4 ring-offset-paper scale-105' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Avatar 
            src={preview || currentPhotoURL} 
            name={displayName} 
            size="xl" 
            className="border-2 border-line shadow-2xl transition-transform"
          />
          
          {/* Drag Overlay */}
          <AnimatePresence>
            {isDragging && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-accent/40 backdrop-blur-sm rounded-full flex items-center justify-center z-10 pointer-events-none"
              >
                <Upload className="text-fg w-10 h-10 animate-bounce" />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 p-3 bg-accent text-surface rounded-full shadow-lg hover:bg-data transition-all focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 z-20 active:scale-95"
            title="Change avatar"
            aria-label="Upload new avatar"
          >
            <Camera size={20} />
          </button>
        </div>

        <label htmlFor="avatar-upload" className="sr-only">Upload Profile Picture</label>
        <input
          id="avatar-upload"
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
          accept="image/jpeg,image/png,image/webp"
        />

        <div className="w-full max-w-sm space-y-4">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-negative/10 border border-negative/20 rounded-xl text-negative text-xs text-center"
              >
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-positive/10 border border-positive/20 rounded-xl text-positive text-xs text-center flex items-center justify-center gap-2"
              >
                <Check size={14} /> Avatar updated successfully
              </motion.div>
            )}
          </AnimatePresence>

          {file && !uploading && (
            <div className="flex gap-2">
              <button
                onClick={handleUpload}
                className="flex-1 py-2 bg-accent text-surface rounded-xl text-xs hover:bg-data transition-colors"
              >
                Upload New Photo
              </button>
              <button
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                }}
                className="p-2 bg-fg/5 text-muted rounded-xl hover:bg-fg/10 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {uploading && (
            <div className="space-y-2">
              <div className="h-1 bg-fg/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted text-center">
                Uploading... {Math.round(progress)}%
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
