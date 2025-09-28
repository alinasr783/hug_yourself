
import React, { useState } from 'react';
import type { UploadedImage } from './types';
import { editImageWithGemini } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import Spinner from './components/Spinner';
import { SparklesIcon, ResultIcon, DownloadIcon } from './components/Icons';

const App: React.FC = () => {
  const [adultImage, setAdultImage] = useState<UploadedImage | null>(null);
  const [childImage, setChildImage] = useState<UploadedImage | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File, type: 'adult' | 'child') => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) { // 4MB limit
        setError("حجم الصورة كبير جداً. الرجاء اختيار صورة أصغر من 4 ميجابايت.");
        return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const imageData: UploadedImage = {
        base64: base64String.split(',')[1],
        mimeType: file.type,
        previewUrl: base64String,
      };
      if (type === 'adult') {
        setAdultImage(imageData);
      } else {
        setChildImage(imageData);
      }
    };
    reader.onerror = () => {
        setError("حدث خطأ أثناء قراءة الصورة.");
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateImage = async () => {
    if (!adultImage || !childImage) {
      setError('الرجاء رفع الصورتين للمتابعة.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await editImageWithGemini(adultImage, childImage);
      if (result) {
        setGeneratedImage(`data:image/png;base64,${result}`);
      } else {
        setError('لم نتمكن من إنشاء الصورة. قد يكون المحتوى غير مناسب أو حدث خطأ في الخادم.');
      }
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'حدث خطأ غير متوقع.';
      setError(`فشل إنشاء الصورة: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-5xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
          احضن نفسك
        </h1>
        <p className="mt-4 text-lg text-slate-400">
          ادمج صورة لك وأنت كبير مع صورة لك وأنت طفل في لحظة مؤثرة.
        </p>
      </header>

      <main className="w-full max-w-5xl flex-grow">
        <div className="bg-slate-800/50 rounded-2xl shadow-2xl p-6 md:p-8 border border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
            <ImageUploader
              id="adult-image"
              label="صورتك وأنت كبير"
              onImageUpload={(file) => handleImageUpload(file, 'adult')}
              imagePreviewUrl={adultImage?.previewUrl}
            />
            <ImageUploader
              id="child-image"
              label="صورتك وأنت طفل"
              onImageUpload={(file) => handleImageUpload(file, 'child')}
              imagePreviewUrl={childImage?.previewUrl}
            />
          </div>

          <div className="text-center mb-8">
            <button
              onClick={handleGenerateImage}
              disabled={isLoading || !adultImage || !childImage}
              className="relative inline-flex items-center justify-center px-8 py-3 text-lg font-bold text-white bg-gradient-to-r from-purple-600 to-cyan-500 rounded-full shadow-lg hover:from-purple-700 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  <span>جاري الإنشاء...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6 mr-2 transition-transform duration-300 group-hover:scale-125" />
                  <span>اصنع الصورة</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center mb-8">
              <p>{error}</p>
            </div>
          )}

          <div className="w-full">
            {isLoading && (
              <div className="text-center p-8 bg-slate-800 rounded-lg">
                <p className="text-slate-400 animate-pulse">
                  يقوم الذكاء الاصطناعي برسم لحظتك... قد يستغرق هذا بعض الوقت.
                </p>
              </div>
            )}
            {generatedImage && (
              <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700">
                <h3 className="text-2xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                  <ResultIcon className="w-7 h-7" />
                  النتيجة
                </h3>
                <div className="aspect-square w-full max-w-lg mx-auto bg-slate-800 rounded-xl overflow-hidden shadow-inner">
                  <img
                    src={generatedImage}
                    alt="Generated hug"
                    className="w-full h-full object-contain"
                  />
                </div>
                 <div className="text-center mt-6">
                    <a
                        href={generatedImage}
                        download="hug_yourself.png"
                        className="inline-flex items-center justify-center px-6 py-3 text-md font-bold text-white bg-gradient-to-r from-green-500 to-teal-400 rounded-full shadow-lg hover:from-green-600 hover:to-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-teal-500 transition-all duration-300 ease-in-out group"
                    >
                        <DownloadIcon className="w-6 h-6 mr-2 transition-transform duration-300 group-hover:scale-110" />
                        <span>تنزيل الصورة</span>
                    </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="w-full max-w-5xl text-center mt-8 py-4">
        <p className="text-slate-500">
          تم إنشاؤه بواسطة الذكاء الاصطناعي من Gemini
        </p>
      </footer>
    </div>
  );
};

export default App;
