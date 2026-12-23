/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  componentName?: string;
}

interface State {
  hasError: boolean;
}

/**
 * MotionErrorBoundary
 * Protects parent components from crashes originating inside framer-motion/AnimatePresence.
 * Useful for catching "Invalid hook call" or "Layout not found" errors that often 
 * bubble up from transition components.
 */
export class MotionErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Uncaught error in ${this.props.componentName || 'MotionComponent'}:`, error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/10 text-destructive text-xs font-mono">
          Component Error: {this.props.componentName || 'Animation'}
        </div>
      );
    }

    return this.props.children;
  }
}
