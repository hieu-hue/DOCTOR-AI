import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import FileUpload from './components/FileUpload';
import ResultDisplay from './components/ResultDisplay';
import { analyzeMedicalRecord, fileToBase64 } from './services/gemini';
import { AppStatus } from './types';
import { useLanguage } from './contexts/LanguageContext';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showDisclaimer, setShowDisclaimer] = useState<boolean>(false);
  
  const { t, language } = useLanguage();

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    // Create preview URL
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    // Reset state on new file
    setStatus(AppStatus.IDLE);
    setResult('');
    setErrorMsg('');
  }, []);

  const handleClear = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setStatus(AppStatus.IDLE);
    setResult('');
    setErrorMsg('');
  }, [previewUrl]);

  const handleAnalyzeClick = () => {
    if (file) {
      setShowDisclaimer(true);
    }
  };

  const performAnalysis = async () => {
    setShowDisclaimer(false);
    if (!file) return;

    setStatus(AppStatus.ANALYZING);
    setErrorMsg('');

    try {
      const base64 = await fileToBase64(file);
      // Pass the current language to the service
      const analysisText = await analyzeMedicalRecord(base64, file.type, language);
      setResult(analysisText);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setErrorMsg(err.message || t.app.defaultError);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 relative">
      <Sidebar />
      
      {/* Disclaimer Modal */}
      {showDisclaimer && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all scale-100">
            <div className="bg-yellow-50 p-6 border-b border-yellow-100 flex items-start gap-4">
              <div className="bg-yellow-100 p-2 rounded-full flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{t.disclaimerModal.title}</h3>
                <div className="mt-3 text-sm text-gray-600 leading-relaxed">
                  <p className="mb-2">{t.disclaimerModal.intro}</p>
                  <p className="font-semibold text-gray-800 mb-1">{t.disclaimerModal.confirm}</p>
                  <ul className="list-disc ml-5 space-y-1 text-gray-700">
                    <li dangerouslySetInnerHTML={{ __html: t.disclaimerModal.point1 }} />
                    <li dangerouslySetInnerHTML={{ __html: t.disclaimerModal.point2 }} />
                    <li>{t.disclaimerModal.point3}</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="p-4 bg-gray-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowDisclaimer(false)}
                className="px-5 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
              >
                {t.disclaimerModal.cancel}
              </button>
              <button 
                onClick={performAnalysis}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {t.disclaimerModal.agree}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 p-4 md:p-8 lg:p-12 md:ml-80">
        <div className="max-w-4xl mx-auto">
          {/* Header Area */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.app.uploadTitle}</h2>
            <p className="text-gray-600">{t.app.uploadDesc}</p>
          </div>

          {/* Upload Section */}
          <FileUpload 
            onFileSelect={handleFileSelect} 
            selectedFile={file} 
            previewUrl={previewUrl}
            onClear={handleClear}
          />

          {/* Action Area */}
          {file && status !== AppStatus.ANALYZING && status !== AppStatus.SUCCESS && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleAnalyzeClick}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full shadow-lg transform hover:-translate-y-1 transition-all duration-200 flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                {t.app.analyzeBtn}
              </button>
            </div>
          )}

          {/* Loading State */}
          {status === AppStatus.ANALYZING && (
            <div className="mt-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
              <p className="text-gray-600 font-medium">{t.app.analyzing}</p>
              <p className="text-gray-400 text-sm mt-1">{t.app.analyzingDesc}</p>
            </div>
          )}

          {/* Error State */}
          {status === AppStatus.ERROR && (
            <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-bold">{t.app.error}</h3>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Result Area */}
          {status === AppStatus.SUCCESS && result && (
            <div className="animate-fade-in-up">
              <ResultDisplay result={result} />
              
              <div className="mt-8 text-center">
                <button 
                  onClick={handleClear}
                  className="text-blue-600 hover:text-blue-800 font-medium underline"
                >
                  {t.app.newAnalysis}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;