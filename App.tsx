import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { PlateAnalyzer } from './components/PlateAnalyzer';
import { ResultsDisplay } from './components/ResultsDisplay';
import { processWellPlate } from './services/wellPlateProcessor';
import type { WellResult, Point } from './types';

type AppState = 'uploading' | 'analyzing' | 'processing' | 'results' | 'error';

function App() {
  const [appState, setAppState] = useState<AppState>('uploading');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [results, setResults] = useState<WellResult[]>([]);
  const [error, setError] = useState<string>('');
  const [a1, setA1] = useState<Point>({x: 0, y: 0});
  const [h6, setH6] = useState<Point>({x: 0, y: 0});
  const [minColorPoint, setMinColorPoint] = useState<Point>({x: 0, y: 0});
  const [maxColorPoint, setMaxColorPoint] = useState<Point>({x: 0, y: 0});

  const handleImageUpload = useCallback((file: File) => {
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setAppState('analyzing');
  }, []);

  const handleAnalysisComplete = useCallback(async (a1Point: Point, h6Point: Point, minColorP: Point, maxColorP: Point) => {
    if (!imageUrl) return;
    setA1(a1Point);
    setH6(h6Point);
    setMinColorPoint(minColorP);
    setMaxColorPoint(maxColorP);
    setAppState('processing');
    try {
      const wellResults = await processWellPlate(imageUrl, a1Point, h6Point, minColorP, maxColorP);
      setResults(wellResults);
      setAppState('results');
    } catch (e) {
      console.error("Analysis failed:", e);
      const errorMessage = e instanceof Error ? e.message : "Analysis failed. Please try again.";
      setError(errorMessage);
      setAppState('error');
    }
  }, [imageUrl]);
  
  const handleReset = useCallback(() => {
    setAppState('uploading');
    setImageFile(null);
    if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
    }
    setImageUrl('');
    setResults([]);
    setError('');
    setA1({x: 0, y: 0});
    setH6({x: 0, y: 0});
    setMinColorPoint({x: 0, y: 0});
    setMaxColorPoint({x: 0, y: 0});
  }, [imageUrl]);
  
  const renderContent = () => {
    switch (appState) {
      case 'uploading':
        return <ImageUploader onImageUpload={handleImageUpload} />;
      case 'analyzing':
        if (!imageFile) {
            handleReset(); // Should not happen
            return null;
        }
        return <PlateAnalyzer imageFile={imageFile} onAnalysisComplete={handleAnalysisComplete} onCancel={handleReset} />;
      case 'processing':
        return (
          <div className="flex flex-col items-center justify-center p-8">
            <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-4 text-lg font-semibold">Analyzing plate, please wait...</p>
          </div>
        );
      case 'results':
        return <ResultsDisplay results={results} imageUrl={imageUrl} a1={a1} h6={h6} onReset={handleReset} />;
      case 'error':
        return (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <h2 className="text-2xl font-bold text-red-600">An Error Occurred</h2>
            <p className="text-red-500 mt-2">{error}</p>
            <button onClick={handleReset} className="mt-6 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors">
              Try Again
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold leading-tight">Well Plate Analyzer</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg p-4 sm:p-6 md:p-8">
            {renderContent()}
          </div>
        </div>
      </main>
      <footer className="text-center py-4 text-sm text-gray-500">
        <p>Built with React & TypeScript.</p>
      </footer>
    </div>
  );
}

export default App;