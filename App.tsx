import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { ImageFile, ProcessingStatus } from './types';
import { editImageWithGemini } from './services/geminiService';

const SUGGESTED_PROMPTS = [
  "Remove the background and make it white",
  "Add a soft shadow and studio lighting",
  "Place the product on a wooden table",
  "Make it look like a vintage film photo",
  "Add a neon cyberpunk glow effect",
  "Clean up the image and enhance colors"
];

const App: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = (image: ImageFile) => {
    setCurrentImage(image);
    setGeneratedImage(null);
    setError(null);
    setStatus(ProcessingStatus.IDLE);
  };

  const handleGenerate = async () => {
    if (!currentImage || !prompt) return;

    setStatus(ProcessingStatus.PROCESSING);
    setError(null);
    setGeneratedImage(null);

    try {
      const resultImageUrl = await editImageWithGemini(
        currentImage.base64,
        currentImage.mimeType,
        prompt
      );
      setGeneratedImage(resultImageUrl);
      setStatus(ProcessingStatus.SUCCESS);
    } catch (err) {
      console.error(err);
      setError("Failed to generate image. Please try a different prompt or image.");
      setStatus(ProcessingStatus.ERROR);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `edited-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 rounded-lg p-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-white">
                <path d="M21.721 12.752a9.711 9.711 0 00-.945-5.003 12.754 12.754 0 01-4.339 2.708 18.991 18.991 0 01-.214 4.772 17.165 17.165 0 005.498-2.477zM14.634 15.55a17.324 17.324 0 00.332-4.647c-.952.227-1.945.347-2.966.347-1.021 0-2.014-.12-2.966-.347a17.515 17.515 0 00.332 4.647 17.387 17.387 0 005.268 0zM9.772 17.119a18.963 18.963 0 004.456 0A17.182 17.182 0 0112 21.724a17.165 17.165 0 01-2.228-4.605zM7.79 14.996a18.993 18.993 0 01-.214-4.772 12.754 12.754 0 01-4.339-2.708 9.711 9.711 0 00-.944 5.003 17.165 17.165 0 005.498 2.477zM21.356 14.752a9.765 9.765 0 01-7.478 6.817 18.64 18.64 0 001.988-4.718 18.627 18.627 0 005.49-2.098zM2.644 14.752c1.682.971 3.53 1.688 5.49 2.099a18.64 18.64 0 001.988 4.718 9.765 9.765 0 01-7.478-6.817zM13.878 2.43a9.755 9.755 0 016.116 3.981 11.267 11.267 0 01-3.746 2.562 1.834 1.834 0 00-2.37-2.37 11.266 11.266 0 01-2.562-3.746 9.758 9.758 0 012.562-.427zM12 3a.75.75 0 01.75.75v.006a.75.75 0 01-1.5 0V3.75A.75.75 0 0112 3zM3.902 9.75a.75.75 0 01.53-.22 11.267 11.267 0 013.746-2.562 1.834 1.834 0 002.37 2.37 11.266 11.266 0 012.562 3.746.75.75 0 01-1.06 1.06 9.764 9.764 0 00-2.457 1.096A9.73 9.73 0 004.12 6.41a9.73 9.73 0 00-1.096 2.458.75.75 0 01-.219.53.75.75 0 01-.53.22h6.63z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Product Studio AI</h1>
            <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full font-medium border border-indigo-200">Beta</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm text-slate-500 font-medium">Powered by Gemini 2.5 Flash</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Panel: Inputs */}
        <div className="w-full lg:w-1/2 flex flex-col gap-6">
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-slate-900">1. Upload Image</h2>
              {currentImage && (
                <button 
                  onClick={() => setCurrentImage(null)}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Clear
                </button>
              )}
            </div>
            <ImageUploader 
              onImageSelected={handleImageSelected} 
              currentImage={currentImage} 
            />
          </section>

          <section className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-200 transition-opacity duration-300 ${!currentImage ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">2. Edit Instructions</h2>
            
            <div className="mb-4">
              <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-2">
                What would you like to do?
              </label>
              <textarea
                id="prompt"
                rows={3}
                className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 placeholder-slate-400 resize-none"
                placeholder="e.g., Remove the background, Add a sunny beach background, Make it black and white..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <div className="mb-6">
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2">Suggestions</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(suggestion)}
                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full border border-slate-200 transition-colors text-left"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <Button 
              className="w-full h-12 text-lg" 
              onClick={handleGenerate}
              disabled={!prompt.trim() || status === ProcessingStatus.PROCESSING}
              isLoading={status === ProcessingStatus.PROCESSING}
            >
              {status === ProcessingStatus.PROCESSING ? 'Generating...' : 'Generate New Image'}
            </Button>

            {error && (
              <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200 flex items-start gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 flex-shrink-0 mt-0.5">
                  <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}
          </section>
        </div>

        {/* Right Panel: Output */}
        <div className="w-full lg:w-1/2">
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Result</h2>
              {generatedImage && (
                <Button variant="ghost" className="text-sm px-2 py-1 h-auto" onClick={handleDownload}>
                  Download High-Res
                </Button>
              )}
            </div>

            <div className="flex-1 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 relative overflow-hidden flex items-center justify-center min-h-[400px]">
              {status === ProcessingStatus.PROCESSING ? (
                <div className="flex flex-col items-center gap-4 animate-pulse">
                  <div className="w-16 h-16 bg-indigo-200 rounded-full flex items-center justify-center">
                    <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-indigo-900">Dreaming up your image...</p>
                    <p className="text-sm text-indigo-600">This usually takes about 5-10 seconds</p>
                  </div>
                </div>
              ) : generatedImage ? (
                <div className="relative w-full h-full flex items-center justify-center group">
                  <img 
                    src={generatedImage} 
                    alt="AI Generated Result" 
                    className="max-w-full max-h-full object-contain shadow-lg rounded-lg"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
                     <Button onClick={handleDownload} variant="primary">
                        Download Image
                     </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 max-w-sm">
                  <div className="w-16 h-16 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                    </svg>
                  </div>
                  <h3 className="text-slate-900 font-medium mb-1">No Image Generated Yet</h3>
                  <p className="text-slate-500 text-sm">Upload an image and provide a prompt to see the magic happen.</p>
                </div>
              )}
            </div>
          </section>
        </div>

      </main>
    </div>
  );
};

export default App;
