import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stage, Layer, Image as KonvaImage, Text, Rect, Circle, Line } from 'react-konva';
import useImage from 'use-image';
import { X, Type, Square, Circle as CircleIcon, MousePointer2, Save, Trash2, ZoomIn, ZoomOut, RotateCcw, Pencil, ArrowUpRight, Eraser } from 'lucide-react';
import { db, auth } from '../../firebase.ts';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

interface Annotation {
  id: string;
  type: 'text' | 'rect' | 'circle' | 'line' | 'pen' | 'arrow';
  x: number;
  y: number;
  text?: string;
  width?: number;
  height?: number;
  radius?: number;
  points?: number[];
  color: string;
}

import { safeStringify } from '../../utils/safeStringify.ts';

interface ZoomAnnotateProps {
  imageUrl: string;
  title: string;
  onClose: () => void;
  onSave?: (annotations: Annotation[]) => void;
  initialAnnotations?: Annotation[];
}

export const ZoomAnnotate: React.FC<ZoomAnnotateProps> = ({ 
  imageUrl, title, onClose, onSave, initialAnnotations = [] 
}) => {
  const [image] = useImage(imageUrl, 'anonymous');
  const [annotations, setAnnotations] = useState<Annotation[]>(initialAnnotations);
  const [tool, setTool] = useState<'pointer' | 'text' | 'rect' | 'circle' | 'line' | 'pen' | 'arrow'>('pointer');
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [newAnnotation, setNewAnnotation] = useState<Annotation | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load annotations from Firestore
  useEffect(() => {
    const loadAnnotations = async () => {
      if (!auth.currentUser) return;
      
      try {
        const illustrationId = imageUrl.split('/').pop() || 'unknown';
        const q = query(
          collection(db, 'annotations'), 
          where('userId', '==', auth.currentUser.uid),
          where('illustrationId', '==', illustrationId)
        );
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          // Get the most recent one
          const latestDoc = querySnapshot.docs.sort((a, b) => 
            new Date(b.data().createdAt).getTime() - new Date(a.data().createdAt).getTime()
          )[0];
          const loadedData = JSON.parse(latestDoc.data().data);
          setAnnotations(loadedData);
        }
      } catch (error) {
        console.error('Error loading annotations:', error);
      }
    };

    loadAnnotations();
  }, [imageUrl]);

  // Handle window resize
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const handleResize = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseDown = (e: any) => {
    if (tool === 'pointer') return;

    const pos = e.target.getStage().getRelativePointerPosition();
    setIsDrawing(true);

    const id = Math.random().toString(36).substr(2, 9);
    const color = 'rgba(20, 20, 20, 0.8)'; // Scholarly Ink color

    if (tool === 'text') {
      const text = prompt('Enter annotation text:');
      if (text) {
        setAnnotations([...annotations, { id, type: 'text', x: pos.x, y: pos.y, text, color }]);
      }
      setIsDrawing(false);
      setTool('pointer');
    } else if (tool === 'rect') {
      setNewAnnotation({ id, type: 'rect', x: pos.x, y: pos.y, width: 0, height: 0, color });
    } else if (tool === 'circle') {
      setNewAnnotation({ id, type: 'circle', x: pos.x, y: pos.y, radius: 0, color });
    } else if (tool === 'pen') {
      setNewAnnotation({ id, type: 'pen', x: pos.x, y: pos.y, points: [pos.x, pos.y], color });
    } else if (tool === 'arrow') {
      setNewAnnotation({ id, type: 'arrow', x: pos.x, y: pos.y, points: [pos.x, pos.y, pos.x, pos.y], color });
    }
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing || !newAnnotation) return;

    const stage = e.target.getStage();
    const pos = stage.getRelativePointerPosition();

    if (newAnnotation.type === 'rect') {
      setNewAnnotation({
        ...newAnnotation,
        width: pos.x - newAnnotation.x,
        height: pos.y - newAnnotation.y,
      });
    } else if (newAnnotation.type === 'circle') {
      const radius = Math.sqrt(
        Math.pow(pos.x - newAnnotation.x, 2) + Math.pow(pos.y - newAnnotation.y, 2)
      );
      setNewAnnotation({ ...newAnnotation, radius });
    } else if (newAnnotation.type === 'pen') {
      setNewAnnotation({
        ...newAnnotation,
        points: [...(newAnnotation.points || []), pos.x, pos.y],
      });
    } else if (newAnnotation.type === 'arrow') {
      setNewAnnotation({
        ...newAnnotation,
        points: [newAnnotation.x, newAnnotation.y, pos.x, pos.y],
      });
    }
  };

  const handleMouseUp = () => {
    if (newAnnotation) {
      setAnnotations([...annotations, newAnnotation]);
      setNewAnnotation(null);
    }
    setIsDrawing(false);
  };

  const handleZoom = (delta: number) => {
    setScale(prev => Math.max(0.5, Math.min(5, prev + delta)));
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleDelete = (id: string) => {
    setAnnotations(annotations.filter(a => a.id !== id));
  };

  const handleSave = async () => {
    if (!auth.currentUser) {
      alert('Please sign in to save annotations to your profile.');
      onSave?.(annotations);
      return;
    }

    setIsSaving(true);
    try {
      const annotationData = {
        id: Math.random().toString(36).substr(2, 9),
        userId: auth.currentUser.uid,
        illustrationId: imageUrl.split('/').pop() || 'unknown',
        title: title,
        data: safeStringify(annotations),
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'annotations'), annotationData);
      onSave?.(annotations);
      alert('Annotations saved successfully to your profile.');
    } catch (error) {
      console.error('Error saving annotations:', error);
      alert('Failed to save annotations. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDragEnd = (id: string, e: any) => {
    const { x, y } = e.target.position();
    setAnnotations(prev => prev.map(ann => 
      ann.id === id ? { ...ann, x: ann.x + x, y: ann.y + y } : ann
    ));
    e.target.position({ x: 0, y: 0 }); // Reset relative position
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[500] bg-surface flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="h-20 border-b border-line px-8 flex items-center justify-between bg-surface/80 backdrop-blur-xl z-10">
        <div className="flex items-center gap-6">
          <button 
            onClick={onClose}
            className="p-3 hover:bg-fg/5 rounded-full text-muted transition-colors"
          >
            <X size={20} />
          </button>
          <div className="space-y-1">
            <span className="text-xs text-muted">Annotation Mode</span>
            <h2 className="text-2xl font-sans text-fg leading-none font-semibold">{title}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-fg/5 p-1 rounded-lg border border-line">
            {[
              { id: 'pointer', icon: <MousePointer2 size={16} />, label: 'Select' },
              { id: 'text', icon: <Type size={16} />, label: 'Text' },
              { id: 'rect', icon: <Square size={16} />, label: 'Rectangle' },
              { id: 'circle', icon: <CircleIcon size={16} />, label: 'Circle' },
              { id: 'pen', icon: <Pencil size={16} />, label: 'Pen' },
              { id: 'arrow', icon: <ArrowUpRight size={16} />, label: 'Arrow' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTool(t.id as any)}
                title={t.label}
                className={`p-2 rounded-md transition-all ${tool === t.id ? 'bg-surface text-accent shadow-sm' : 'text-muted hover:text-accent/60'}`}
              >
                {t.icon}
              </button>
            ))}
          </div>

          <div className="h-8 w-px bg-fg/10 mx-2" />

          <div className="flex gap-2">
            <button onClick={() => handleZoom(0.2)} className="p-2 hover:bg-fg/5 rounded-md text-muted"><ZoomIn size={18} /></button>
            <button onClick={() => handleZoom(-0.2)} className="p-2 hover:bg-fg/5 rounded-md text-muted"><ZoomOut size={18} /></button>
            <button onClick={handleReset} className="p-2 hover:bg-fg/5 rounded-md text-muted"><RotateCcw size={18} /></button>
          </div>

          <div className="h-8 w-px bg-fg/10 mx-2" />

          <button
            onClick={() => setAnnotations([])}
            className="p-2 hover:bg-destructive/5 hover:text-destructive rounded-md text-muted transition-colors"
            title="Clear All"
          >
            <Eraser size={18} />
          </button>

          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="ml-4 flex items-center gap-2 px-6 py-2 bg-accent text-surface rounded-full text-xs hover:bg-accent/90 transition-all disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-3 h-3 border-2 border-surface/30 border-t-paper rounded-full animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {isSaving ? 'Saving...' : 'Save View'}
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        ref={containerRef}
        className="flex-1 relative bg-surface cursor-crosshair overflow-hidden"
      >
        <Stage
          width={dimensions.width}
          height={dimensions.height - 80}
          scaleX={scale}
          scaleY={scale}
          x={position.x}
          y={position.y}
          draggable={tool === 'pointer'}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          ref={stageRef}
        >
          <Layer>
            {image && (
              <KonvaImage
                image={image}
                width={dimensions.width}
                height={dimensions.height - 80}
                opacity={0.8}
                // grayscale/sepia effect via filters if needed, but Konva filters are a bit heavy
              />
            )}
            
            {annotations.map((ann) => (
              <React.Fragment key={ann.id}>
                {ann.type === 'text' && (
                  <Text
                    x={ann.x}
                    y={ann.y}
                    text={ann.text}
                    fontSize={20 / scale}
                    fontFamily="Georgia"
                    fontStyle="italic"
                    fill={ann.color}
                    draggable={tool === 'pointer'}
                    onDragEnd={(e) => handleDragEnd(ann.id, e)}
                    onClick={() => tool === 'pointer' && handleDelete(ann.id)}
                    onTap={() => tool === 'pointer' && handleDelete(ann.id)}
                  />
                )}
                {ann.type === 'rect' && (
                  <Rect
                    x={ann.x}
                    y={ann.y}
                    width={ann.width}
                    height={ann.height}
                    stroke={ann.color}
                    strokeWidth={2 / scale}
                    draggable={tool === 'pointer'}
                    onDragEnd={(e) => handleDragEnd(ann.id, e)}
                    onClick={() => tool === 'pointer' && handleDelete(ann.id)}
                    onTap={() => tool === 'pointer' && handleDelete(ann.id)}
                  />
                )}
                {ann.type === 'circle' && (
                  <Circle
                    x={ann.x}
                    y={ann.y}
                    radius={ann.radius}
                    stroke={ann.color}
                    strokeWidth={2 / scale}
                    draggable={tool === 'pointer'}
                    onDragEnd={(e) => handleDragEnd(ann.id, e)}
                    onClick={() => tool === 'pointer' && handleDelete(ann.id)}
                    onTap={() => tool === 'pointer' && handleDelete(ann.id)}
                  />
                )}
                {ann.type === 'pen' && (
                  <Line
                    points={ann.points}
                    stroke={ann.color}
                    strokeWidth={2 / scale}
                    tension={0.5}
                    lineCap="round"
                    lineJoin="round"
                    draggable={tool === 'pointer'}
                    onDragEnd={(e) => handleDragEnd(ann.id, e)}
                    onClick={() => tool === 'pointer' && handleDelete(ann.id)}
                    onTap={() => tool === 'pointer' && handleDelete(ann.id)}
                  />
                )}
                {ann.type === 'arrow' && (
                  <Line
                    points={ann.points}
                    stroke={ann.color}
                    strokeWidth={2 / scale}
                    pointerLength={10 / scale}
                    pointerWidth={10 / scale}
                    draggable={tool === 'pointer'}
                    onDragEnd={(e) => handleDragEnd(ann.id, e)}
                    onClick={() => tool === 'pointer' && handleDelete(ann.id)}
                    onTap={() => tool === 'pointer' && handleDelete(ann.id)}
                  />
                )}
              </React.Fragment>
            ))}

            {newAnnotation && (
              <>
                {newAnnotation.type === 'rect' && (
                  <Rect
                    x={newAnnotation.x}
                    y={newAnnotation.y}
                    width={newAnnotation.width}
                    height={newAnnotation.height}
                    stroke={newAnnotation.color}
                    strokeWidth={2 / scale}
                  />
                )}
                {newAnnotation.type === 'circle' && (
                  <Circle
                    x={newAnnotation.x}
                    y={newAnnotation.y}
                    radius={newAnnotation.radius}
                    stroke={newAnnotation.color}
                    strokeWidth={2 / scale}
                  />
                )}
                {newAnnotation.type === 'pen' && (
                  <Line
                    points={newAnnotation.points}
                    stroke={newAnnotation.color}
                    strokeWidth={2 / scale}
                    tension={0.5}
                    lineCap="round"
                    lineJoin="round"
                  />
                )}
                {newAnnotation.type === 'arrow' && (
                  <Line
                    points={newAnnotation.points}
                    stroke={newAnnotation.color}
                    strokeWidth={2 / scale}
                    pointerLength={10 / scale}
                    pointerWidth={10 / scale}
                  />
                )}
              </>
            )}
          </Layer>
        </Stage>

        {/* Instructions Overlay */}
        <div className="absolute bottom-8 left-8 p-4 bg-surface/40 backdrop-blur-sm rounded-lg border border-line pointer-events-none">
          <p className="text-xs text-muted">
            {tool === 'pointer' ? 'Drag to pan • Scroll to zoom • Click shapes to delete' : `Drawing ${tool}...`}
          </p>
        </div>
      </div>
    </motion.div>
  );
};
