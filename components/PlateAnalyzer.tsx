import React, { useState, useRef, useEffect } from 'react';
import type { Point } from '../types';

type Step = 'a1' | 'h6' | 'minColor' | 'maxColor' | 'done';

interface PlateAnalyzerProps {
  imageFile: File;
  onAnalysisComplete: (a1: Point, h6: Point, minColor: Point, maxColor: Point) => void;
  onCancel: () => void;
}

export const PlateAnalyzer: React.FC<PlateAnalyzerProps> = ({ imageFile, onAnalysisComplete, onCancel }) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [step, setStep] = useState<Step>('a1');

  const [a1, setA1] = useState<Point | null>(null);
  const [h6, setH6] = useState<Point | null>(null);
  const [minColor, setMinColor] = useState<Point | null>(null);
  const [maxColor, setMaxColor] = useState<Point | null>(null);

  const [crosshair, setCrosshair] = useState<Point | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  const getRelativeCoords = (e: React.MouseEvent<HTMLImageElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return { x, y };
  };

  const getAbsoluteCoords = (relativePoint: Point): Point => {
    if (!imageRef.current) return relativePoint;
    const { naturalWidth, offsetWidth, naturalHeight, offsetHeight } = imageRef.current;
    const scaleX = naturalWidth / offsetWidth;
    const scaleY = naturalHeight / offsetHeight;
    return {
      x: relativePoint.x * scaleX,
      y: relativePoint.y * scaleY,
    };
  };

  const handleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const coords = getRelativeCoords(e);
    switch (step) {
      case 'a1':
        setA1(coords);
        setStep('h6');
        break;
      case 'h6':
        setH6(coords);
        setStep('minColor');
        break;
      case 'minColor':
        setMinColor(coords);
        setStep('maxColor');
        break;
      case 'maxColor':
        setMaxColor(coords);
        setStep('done');
        break;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    setCrosshair(getRelativeCoords(e));
  };
  
  const handleMouseLeave = () => {
    setCrosshair(null);
  }

  const handleAnalyze = () => {
    if (a1 && h6 && minColor && maxColor) {
      onAnalysisComplete(
        getAbsoluteCoords(a1), 
        getAbsoluteCoords(h6),
        getAbsoluteCoords(minColor),
        getAbsoluteCoords(maxColor)
      );
    }
  };

  const handleResetPoints = () => {
    setA1(null);
    setH6(null);
    setMinColor(null);
    setMaxColor(null);
    setStep('a1');
  };
  
  const getDotStyle = (point: Point | null): React.CSSProperties => {
    if (!point) return { display: 'none' };
    return {
      position: 'absolute',
      left: `${point.x}px`,
      top: `${point.y}px`,
      transform: 'translate(-50%, -50%)',
      pointerEvents: 'none',
    };
  };

  const getCrosshairStyle = (): React.CSSProperties => {
    if (!crosshair) return { display: 'none' };
    return {
      position: 'absolute',
      left: `${crosshair.x}px`,
      top: `${crosshair.y}px`,
      width: '100%',
      height: '100%',
    };
  };

  const instructions = {
    a1: "Click the center of well A1 (top-left)",
    h6: "Click the center of well H6 (bottom-right of the 6-column block)",
    minColor: "Click a well representing 0 cells (e.g., a blue well)",
    maxColor: "Click a well representing 10,000 cells (e.g., a pink well)",
    done: "Ready to analyze"
  };
  const instruction = instructions[step];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Calibrate Plate</h2>
      <p className="text-gray-600 dark:text-gray-400 font-semibold">{instruction}</p>
      
      <div className="relative inline-block border rounded-lg overflow-hidden shadow-md cursor-crosshair" onMouseLeave={handleMouseLeave}>
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Well Plate"
          onClick={handleClick}
          onMouseMove={handleMouseMove}
          className="max-w-full max-h-[70vh] block"
        />

        {a1 && <div style={getDotStyle(a1)} className="w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>}
        {h6 && <div style={getDotStyle(h6)} className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>}
        {minColor && <div style={getDotStyle(minColor)} className="w-3 h-3 bg-cyan-400 rounded-full border-2 border-white"></div>}
        {maxColor && <div style={getDotStyle(maxColor)} className="w-3 h-3 bg-fuchsia-500 rounded-full border-2 border-white"></div>}

        {crosshair && step !== 'done' && (
            <div style={getCrosshairStyle()} className="pointer-events-none">
                <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-px bg-white/50" style={{top: `${crosshair.y}px`}}></div>
                <div className="absolute left-1/2 -translate-x-1/2 top-0 h-full w-px bg-white/50" style={{left: `${crosshair.x}px`}}></div>
            </div>
        )}
      </div>

      <div className="flex gap-4">
        <button 
          onClick={handleAnalyze} 
          disabled={step !== 'done'}
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          Analyze
        </button>
        <button onClick={handleResetPoints} className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors">
          Reset Points
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
};
