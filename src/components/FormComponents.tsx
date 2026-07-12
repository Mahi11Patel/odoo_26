"use client";

import React, { useState, useRef, useEffect } from "react";
import { UploadCloud, AlertCircle, X, Search, Calendar as CalendarIcon, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ==========================================
// 1. Premium Input Component (Height 56-60px)
// ==========================================
interface PremiumInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const PremiumInput = React.forwardRef<HTMLInputElement, PremiumInputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="relative mb-5 font-sans w-full">
        <label className="block text-[15px] font-semibold text-slate-700 mb-2 pl-1 select-none">
          {label}
        </label>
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
          className={`w-full h-[58px] px-5 rounded-[14px] text-[16px] text-slate-800 placeholder-slate-400 bg-white border outline-none transition-all duration-250 ease-in-out ${
            focused
              ? "border-[#1B5E20] shadow-[0_0_15px_rgba(27,94,32,0.12)] bg-white"
              : error
              ? "border-red-500/50 bg-red-50/[0.02]"
              : "border-slate-200 hover:border-slate-300 bg-slate-50/30"
          } ${className}`}
        />
        {error && (
          <span className="flex items-center gap-1.5 mt-2 pl-2 text-sm text-red-500 font-semibold animate-pulse">
            <AlertCircle size={14} /> {error}
          </span>
        )}
      </div>
    );
  }
);
PremiumInput.displayName = "PremiumInput";

// Keep FloatingInput as a wrapper for backwards compatibility
export const FloatingInput = PremiumInput;

// ==========================================
// 2. Premium Text Area
// ==========================================
interface PremiumTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  maxLength?: number;
}

export const PremiumTextArea = React.forwardRef<HTMLTextAreaElement, PremiumTextAreaProps>(
  ({ label, error, maxLength = 500, className = "", ...props }, ref) => {
    const [focused, setFocused] = useState(false);
    const [charCount, setCharCount] = useState(0);

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCharCount(e.target.value.length);
      props.onChange?.(e);
    };

    return (
      <div className="relative mb-5 font-sans w-full">
        <div className="flex items-center justify-between mb-2 px-1">
          <label className="text-[15px] font-semibold text-slate-700 select-none">
            {label}
          </label>
          <span className="text-xs text-slate-400 font-mono font-medium">
            {charCount}/{maxLength}
          </span>
        </div>
        <textarea
          ref={ref}
          {...props}
          maxLength={maxLength}
          onChange={handleInput}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={{ resize: "none" }}
          className={`w-full p-4 rounded-[14px] text-[16px] text-slate-800 placeholder-slate-400 bg-white border outline-none transition-all duration-250 ease-in-out ${
            focused
              ? "border-[#1B5E20] shadow-[0_0_15px_rgba(27,94,32,0.12)] bg-white"
              : error
              ? "border-red-500/50 bg-red-50/[0.02]"
              : "border-slate-200 hover:border-slate-300 bg-slate-50/30"
          } ${className}`}
        />
        {error && (
          <span className="flex items-center gap-1.5 mt-2 pl-2 text-sm text-red-500 font-semibold animate-pulse">
            <AlertCircle size={14} /> {error}
          </span>
        )}
      </div>
    );
  }
);
PremiumTextArea.displayName = "PremiumTextArea";

// ==========================================
// 3. Searchable Select (Modern Dropdown)
// ==========================================
interface SearchableSelectProps {
  label: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  options: { value: string; label: string }[];
  error?: string;
}

export function SearchableSelect({ label, value, onChange, options, error }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (val: string) => {
    onChange({ target: { value: val } });
    setIsOpen(false);
    setSearch("");
  };

  return (
    <div ref={containerRef} className="relative mb-5 font-sans w-full">
      <label className="block text-[15px] font-semibold text-slate-700 mb-2 pl-1 select-none">
        {label}
      </label>
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-[58px] px-5 rounded-[14px] text-[16px] text-left flex items-center justify-between bg-white border transition-all duration-250 ${
          isOpen
            ? "border-[#1B5E20] shadow-[0_0_15px_rgba(27,94,32,0.12)]"
            : error
            ? "border-red-500/50"
            : "border-slate-200 hover:border-slate-300"
        }`}
      >
        <span className={selectedOption ? "text-slate-800" : "text-slate-400"}>
          {selectedOption ? selectedOption.label : `Select ${label}`}
        </span>
        <span className="border-l border-slate-200 pl-3 text-slate-400">▼</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-[14px] shadow-xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center border-b border-slate-100 px-4 py-3 bg-slate-50/50">
              <Search size={18} className="text-slate-400 mr-2.5" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent border-none text-[15px] outline-none text-slate-800 placeholder-slate-400"
              />
            </div>

            {/* Options List */}
            <ul className="max-h-56 overflow-y-auto py-1">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`w-full px-5 py-3 text-left text-[15px] transition-colors ${
                        opt.value === value
                          ? "bg-[#1B5E20]/5 text-[#1B5E20] font-bold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-5 py-4 text-sm text-slate-400 text-center">No options found</li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <span className="flex items-center gap-1.5 mt-2 pl-2 text-sm text-red-500 font-semibold animate-pulse">
          <AlertCircle size={14} /> {error}
        </span>
      )}
    </div>
  );
}

// Backwards compatibility alias
export const CustomSelect = SearchableSelect;

// ==========================================
// 4. Premium Date Picker (Custom Calendar)
// ==========================================
interface PremiumDatePickerProps {
  label: string;
  value: string;
  onChange: (dateStr: string) => void;
  error?: string;
}

export function PremiumDatePicker({ label, value, onChange, error }: PremiumDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = value ? new Date(value) : null;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const targetDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    onChange(targetDate.toISOString().split("T")[0]);
    setIsOpen(false);
  };

  // Helper to calculate calendar days
  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Padding for empty first week slots
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      days.push(d);
    }
    return days;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div ref={containerRef} className="relative mb-5 font-sans w-full">
      <label className="block text-[15px] font-semibold text-slate-700 mb-2 pl-1 select-none">
        {label}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-[58px] px-5 rounded-[14px] text-[16px] text-left flex items-center justify-between bg-white border transition-all duration-250 ${
          isOpen
            ? "border-[#1B5E20] shadow-[0_0_15px_rgba(27,94,32,0.12)]"
            : error
            ? "border-red-500/50"
            : "border-slate-200 hover:border-slate-300"
        }`}
      >
        <span className={selectedDate ? "text-slate-800" : "text-slate-400"}>
          {selectedDate ? selectedDate.toLocaleDateString() : `Pick ${label}`}
        </span>
        <CalendarIcon size={18} className="text-slate-400" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 bg-white border border-slate-200 rounded-[14px] shadow-xl p-4 w-72"
          >
            {/* Header controls */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-600 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-semibold text-slate-800 text-[15px]">
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-600 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
              <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {getDaysInMonth().map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} />;
                }
                const isSelected =
                  selectedDate &&
                  selectedDate.getDate() === day &&
                  selectedDate.getMonth() === currentMonth.getMonth() &&
                  selectedDate.getFullYear() === currentMonth.getFullYear();

                const isToday =
                  new Date().getDate() === day &&
                  new Date().getMonth() === currentMonth.getMonth() &&
                  new Date().getFullYear() === currentMonth.getFullYear();

                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    className={`h-8 w-8 rounded-full text-xs font-semibold flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-[#1B5E20] text-white shadow-sm font-bold"
                        : isToday
                        ? "border border-[#1B5E20] text-[#1B5E20]"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <span className="flex items-center gap-1.5 mt-2 pl-2 text-sm text-red-500 font-semibold animate-pulse">
          <AlertCircle size={14} /> {error}
        </span>
      )}
    </div>
  );
}

// ==========================================
// 5. Premium Drag & Drop File Upload
// ==========================================
interface PremiumDragDropUploadProps {
  onFileSelect: (file: File) => void;
  allowedTypes?: string;
  label?: string;
}

export function PremiumDragDropUpload({ onFileSelect, allowedTypes = "*", label = "evidence" }: PremiumDragDropUploadProps) {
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

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFileName(null);
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="mb-5 font-sans w-full">
      <label className="block text-[15px] font-semibold text-slate-700 mb-2 pl-1 select-none">
        Upload {label}
      </label>
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`w-full py-8 px-5 border border-dashed rounded-[18px] flex flex-col items-center justify-center cursor-pointer transition-all duration-250 ${
          dragActive
            ? "border-[#1B5E20] bg-[#1B5E20]/5"
            : fileName
            ? "border-[#1B5E20]/30 bg-slate-50/50"
            : "border-slate-200 hover:border-[#1B5E20]/50 bg-slate-50/30 hover:bg-slate-50/50"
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
            <UploadCloud size={32} className="text-[#1B5E20]/80 mb-2" />
            <p className="text-sm text-slate-600 text-center font-medium">
              Drag & Drop file here or <span className="text-[#1B5E20] font-bold underline">browse files</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">Supports PDF, JPG, PNG, CSV up to 10MB</p>
          </>
        ) : (
          <div className="w-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <FileText size={22} className="text-[#1B5E20]" />
              <div className="flex-grow min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">{fileName}</p>
                {progress !== null && progress < 100 && (
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="bg-[#1B5E20] h-full rounded-full transition-all duration-100"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
                {progress === 100 && (
                  <span className="text-xs text-emerald-600 font-bold mt-1 inline-block">✓ Evidence uploaded successfully</span>
                )}
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-1.5 rounded-full hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Backwards compatibility alias
export const DragDropUpload = PremiumDragDropUpload;

// ==========================================
// 6. Premium Centered Modal Wrapper
// ==========================================
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string; // Tailwind width, e.g. "max-w-3xl"
}

export function Modal({ isOpen, onClose, children, maxWidth = "max-w-3xl" }: ModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full ${maxWidth} bg-white rounded-[24px] border border-slate-100 shadow-2xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// 7. Modal Header Component
// ==========================================
interface ModalHeaderProps {
  title: string;
  subtitle: string;
  onClose: () => void;
}

export function ModalHeader({ title, subtitle, onClose }: ModalHeaderProps) {
  return (
    <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between flex-shrink-0 bg-slate-50/40">
      <div className="space-y-1">
        <h3 className="text-2xl font-bold text-slate-800 font-serif">{title}</h3>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      <button
        onClick={onClose}
        className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all duration-200"
      >
        <X size={20} />
      </button>
    </div>
  );
}

// ==========================================
// 8. Modal Footer Component
// ==========================================
interface ModalFooterProps {
  onCancel: () => void;
  submitText?: string;
  isSubmitting?: boolean;
  formId?: string;
}

export function ModalFooter({ onCancel, submitText = "Save Changes", isSubmitting = false, formId }: ModalFooterProps) {
  return (
    <div className="px-8 py-5 border-t border-slate-100 flex items-center justify-end gap-3 flex-shrink-0 bg-slate-50/20">
      <button
        type="button"
        onClick={onCancel}
        className="px-5 h-[48px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-sm transition-all"
      >
        Cancel
      </button>
      <button
        type="submit"
        form={formId}
        disabled={isSubmitting}
        className="px-6 h-[48px] rounded-xl bg-[#1B5E20] hover:bg-[#2E7D32] text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isSubmitting ? "Processing..." : submitText}
      </button>
    </div>
  );
}
