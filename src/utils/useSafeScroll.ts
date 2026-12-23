/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMotionValue } from 'framer-motion';
import { useEffect, RefObject } from 'react';

export function useSafeScroll(options?: { target?: RefObject<HTMLElement | null>; offset?: string[] }) {
  const scrollYProgress = useMotionValue(0);

  useEffect(() => {
    const handleScroll = () => {
      if (options?.target?.current) {
        const el = options.target.current;
        const rect = el.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const elementHeight = rect.height;
        const distance = windowHeight - rect.top;
        const total = windowHeight + elementHeight;
        const progress = total > 0 ? Math.min(Math.max(distance / total, 0), 1) : 0;
        scrollYProgress.set(progress);
      } else {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = totalHeight > 0 ? Math.min(Math.max(window.scrollY / totalHeight, 0), 1) : 0;
        scrollYProgress.set(progress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [options?.target, scrollYProgress]);

  return { scrollYProgress };
}
