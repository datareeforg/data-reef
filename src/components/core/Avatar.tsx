/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animate?: boolean;
}

const sizeMap = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-base',
  lg: 'w-20 h-20 text-2xl',
  xl: 'w-32 h-32 text-4xl',
};

const getInitials = (name: string) => {
  if (!name || typeof name !== 'string') return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getBackgroundColor = (name: string) => {
  const colors = [
    'bg-data',
    'bg-positive',
    'bg-warning',
    'bg-negative',
    'bg-data',
    'bg-data',
    'bg-data',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export const Avatar: React.FC<AvatarProps> = ({ 
  src, 
  name, 
  size = 'md', 
  className = '',
  animate = true 
}) => {
  const [error, setError] = useState(false);
  const initials = name ? getInitials(name) : '';
  const bgColor = name ? getBackgroundColor(name) : 'bg-white/10';

  const containerClasses = `
    relative flex items-center justify-center rounded-full overflow-hidden 
    border border-white/10 shrink-0
    ${sizeMap[size]}
    ${className}
  `;

  const content = (
    <>
      {src && !error ? (
        <img
          src={src}
          alt={name || 'User avatar'}
          className="w-full h-full object-cover"
          onError={() => setError(true)}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : name ? (
        <div className={`w-full h-full flex items-center justify-center font-sans text-white ${bgColor} font-semibold`}>
          {initials}
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/65">
          <User size={size === 'xs' ? 12 : size === 'sm' ? 16 : 24} />
        </div>
      )}
    </>
  );

  if (animate) {
    return (
      <motion.div 
        whileHover={{ scale: 1.05 }}
        className={containerClasses}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <div className={containerClasses}>
      {content}
    </div>
  );
};
