import React from 'react';
import { UploadIcon } from './icons';

interface ImageUploaderProps {
  id: string;
  label: string;
  onImageUpload: (file: File) => void;
  imagePreviewUrl?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  id, 
  label, 
  onImageUpload, 
  imagePreviewUrl 
}) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <div className="bg-slate-700/50 rounded-xl p-6 border border-slate-600">
      <label htmlFor={id} className="block text-lg font-semibold mb-4 text-slate-200">
        {label}
      </label>
      
      <div className="relative">
        {imagePreviewUrl ? (
          <div className="aspect-square w-full max-w-sm mx-auto bg-slate-800 rounded-lg overflow-hidden">
            <img
              src={imagePreviewUrl}
              alt={label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
              <p className="text-white text-sm font-medium">انقر لتغيير الصورة</p>
            </div>
          </div>
        ) : (
          <div className="aspect-square w-full max-w-sm mx-auto bg-slate-800/50 rounded-lg border-2 border-dashed border-slate-600 flex flex-col items-center justify-center p-6 hover:border-slate-500 transition-colors duration-200">
            <UploadIcon className="w-12 h-12 text-slate-500 mb-3" />
            <p className="text-slate-400 text-center text-sm">
              انقر لرفع صورة<br />
              أو اسحب الصورة هنا
            </p>
          </div>
        )}
        
        <input
          id={id}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      
      <p className="text-xs text-slate-500 mt-2 text-center">
        الحد الأقصى: 4 ميجابايت
      </p>
    </div>
  );
};

export default ImageUploader;