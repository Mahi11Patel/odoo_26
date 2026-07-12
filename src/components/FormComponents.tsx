"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, CheckCircle, AlertCircle } from "lucide-react";

interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    const [focused, setFocused] = useState(false);
    const value = props.value !== undefined ? props.value : "";
    const isFilled = value !== "";

    return (
      <div className="relative mb-4 font-sans">
        <input
          ref={ref}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          className={`w-full px-4 pt-5 pb-2 rounded-lg bg-black/45 border text-sm text-slate-100 placeholder-transparent outline-none focus:outline-none transition-all duration-300 ${
            error
              ? "border-accent-red/60 focus:border-accent-red"
              : "border-white/10 focus:border-emerald-500"
          } ${className}`}
          placeholder={label}
        />
        <label
          className={`absolute left-4 top-3.5 origin-[0] -translate-y-2.5 scale-75 text-xs text-emerald-400 duration-300 transform pointer-events-none ${
            !focused && !isFilled
              ? "scale-100 translate-y-0 text-slate-500"
              : "text-emerald-400 font-semibold"
          }`}
        >
          {label}
        </label>
        {error && (
          <span className="flex items-center gap-1 mt-1 text-xs text-accent-red/90 animate-pulse">
            <AlertCircle size={12} /> {error}
          </span>
        )}
      </div>
    );
  }
);
FloatingInput.displayName = "FloatingInput";

interface CustomSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
  error?: string;
}

export const CustomSelect = React.forwardRef<HTMLSelectElement, CustomSelectProps>(
  ({ label, options, error, className = "", ...props }, ref) => {
    return (
      <div className="relative mb-4 font-sans">
        <label className="block text-xs font-semibold text-emerald-400 mb-1 pl-1">
          {label}
        </label>
        <select
          ref={ref}
          {...props}
          className={`w-full px-3 py-2.5 rounded-lg bg-black/45 border text-sm text-slate-200 outline-none focus:outline-none transition-all duration-300 appearance-none ${
            error
              ? "border-accent-red/60 focus:border-accent-red"
              : "border-white/10 focus:border-emerald-500"
          } ${className}`}
          style={{
            backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='white' height='24' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/></svg>")`,
            backgroundPosition: "right 10px center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "16px",
          }}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-200">
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <span className="flex items-center gap-1 mt-1 text-xs text-accent-red/90 animate-pulse">
            <AlertCircle size={12} /> {error}
          </span>
        )}
      </div>
    );
  }
);
CustomSelect.displayName = "CustomSelect";

interface DragDropUploadProps {
  onFileSelect: (file: File) => void;
  allowedTypes?: string;
  label?: string;
}

export function DragDropUpload({ onFileSelect, allowedTypes = "*", label = "evidence" }: DragDropUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    onFileSelect(file);
    // Simulate upload progress
    setProgress(0);
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
      }
    }, 100);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="mb-4 font-sans">
      <label className="block text-xs font-semibold text-emerald-400 mb-1.5 pl-1 uppercase tracking-wider">
        Upload {label}
      </label>
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`w-full py-6 px-4 border border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
          dragActive
            ? "border-emerald-500 bg-emerald-500/5"
            : fileName
            ? "border-emerald-500/30 bg-black/20"
            : "border-white/10 hover:border-emerald-500/40 bg-black/40 hover:bg-black/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={allowedTypes}
          onChange={handleChange}
          className="hidden"
        />

        {!fileName ? (
          <>
            <UploadCloud size={28} className="text-slate-400 mb-2" />
            <p className="text-xs text-slate-300 text-center">
              Drag & Drop file here or <span className="text-emerald-400 font-semibold underline">browse</span>
            </p>
            <p className="text-[10px] text-slate-500 mt-1">Supports PDF, JPG, PNG, CSV up to 10MB</p>
          </>
        ) : (
          <div className="w-full flex items-center gap-3">
            {progress === 100 ? (
              <CheckCircle size={20} className="text-emerald-400 flex-shrink-0" />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">{fileName}</p>
              {progress !== null && progress < 100 && (
                <div className="w-full bg-white/5 h-1 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
              {progress === 100 && (
                <p className="text-[10px] text-emerald-400 mt-0.5 font-medium">Upload successful</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
