import React, { useRef, useState } from 'react';
import { Upload, FileText, CheckCircle, X } from 'lucide-react';

interface FileDropzoneProps {
  label: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({ label, file, onFileChange, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        onFileChange(droppedFile);
      } else {
        alert("Please upload a PDF file.");
      }
    }
  };

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileChange(e.target.files[0]);
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{label}</span>
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative flex flex-col items-center justify-center p-8 h-48 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
          ${isDragging 
            ? 'border-green-500 bg-green-50 scale-[1.02]' 
            : file 
              ? 'border-emerald-200 bg-white shadow-sm' 
              : 'border-slate-300 bg-white/50 hover:border-green-400 hover:bg-white'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          type="file"
          ref={inputRef}
          className="hidden"
          accept="application/pdf"
          onChange={handleInputChange}
          disabled={disabled}
        />

        {file ? (
          <div className="flex flex-col items-center animate-fade-in">
            <div className="bg-green-100 p-3 rounded-full mb-3">
              <FileText className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm font-medium text-slate-700 text-center max-w-[200px] truncate">
              {file.name}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
            {!disabled && (
              <button
                onClick={removeFile}
                className="absolute top-2 right-2 p-1 bg-slate-100 hover:bg-red-100 rounded-full text-slate-400 hover:text-red-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="absolute bottom-2 right-2 text-emerald-500">
               <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <Upload className={`w-10 h-10 mb-3 ${isDragging ? 'text-green-500' : 'text-slate-300'}`} />
            <p className="text-sm font-medium text-slate-600">Click to upload or drag & drop</p>
            <p className="text-xs text-slate-400 mt-1">PDF files only</p>
          </div>
        )}
      </div>
    </div>
  );
};
