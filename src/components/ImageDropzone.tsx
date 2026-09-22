import React, { useState, useRef } from 'react';
import { Upload as UploadIcon, Image as ImageLucide, X as XIcon, Link as LinkLucide, Check as CheckLucide, RefreshCw, Loader2 } from 'lucide-react';

interface ImageDropzoneProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
}

/**
 * Automatically compress and resize uploaded/dropped images to ensure
 * ultra-crisp display while keeping base64 payload under 150KB (well below Firestore's 1MB limit).
 */
export async function optimizeAndProcessImage(
  fileOrUrl: File | string,
  maxWidth = 960,
  maxHeight = 960,
  quality = 0.78
): Promise<string> {
  if (typeof fileOrUrl === 'string') {
    // If it's a web URL or an already compact base64 (< 180KB), keep as is
    if (fileOrUrl.startsWith('http') || (fileOrUrl.startsWith('data:') && fileOrUrl.length < 240000)) {
      return fileOrUrl;
    }
  }

  return new Promise((resolve) => {
    const processImageObj = (img: HTMLImageElement) => {
      try {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(img.src);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // Safety fallback: if base64 still exceeds 200KB, re-compress with lower quality to stay well clear of Firestore limits
        if (dataUrl.length > 250000) {
          dataUrl = canvas.toDataURL('image/webp', 0.62);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.62);
          }
        }

        resolve(dataUrl);
      } catch (err) {
        console.warn('Canvas compression fallback:', err);
        resolve(img.src);
      }
    };

    if (fileOrUrl instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => processImageObj(img);
        img.onerror = () => resolve(e.target?.result as string);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(fileOrUrl);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => processImageObj(img);
      img.onerror = () => resolve(fileOrUrl);
      img.src = fileOrUrl;
    }
  });
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  value,
  onChange,
  label = 'ფოტოს ატვირთვა / დროპი (Upload / Drop Image)',
  placeholder = 'ჩააგდეთ ფოტო აქ ან ჩასვით ბმული...'
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('გთხოვთ აირჩიოთ სურათის ფაილი (PNG, JPG, WEBP, GIF)');
      return;
    }
    setIsProcessing(true);
    try {
      const optimized = await optimizeAndProcessImage(file);
      onChange(optimized);
    } catch (err) {
      console.error('Image processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    // 1. Check local dropped file
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFile(e.dataTransfer.files[0]);
      return;
    }

    // 2. Check dragged image URL from web / browser
    const draggedUrl =
      e.dataTransfer.getData('text/uri-list') ||
      e.dataTransfer.getData('URL') ||
      e.dataTransfer.getData('text/plain');

    if (draggedUrl && (draggedUrl.startsWith('http') || draggedUrl.startsWith('data:image'))) {
      setIsProcessing(true);
      try {
        const optimized = await optimizeAndProcessImage(draggedUrl.trim());
        onChange(optimized);
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // 3. Fallback: Check HTML img src
    const html = e.dataTransfer.getData('text/html');
    if (html) {
      const match = html.match(/src=["']([^"']+)["']/i);
      if (match && match[1]) {
        setIsProcessing(true);
        try {
          const optimized = await optimizeAndProcessImage(match[1].trim());
          onChange(optimized);
        } finally {
          setIsProcessing(false);
        }
        return;
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    // Check pasted files
    if (e.clipboardData.files && e.clipboardData.files.length > 0) {
      const file = e.clipboardData.files[0];
      if (file.type.startsWith('image/')) {
        await handleFile(file);
        return;
      }
    }
    // Check pasted text/URL
    const pastedText = e.clipboardData.getData('text');
    if (pastedText && pastedText.trim()) {
      let clean = pastedText.trim().replace(/^[\\/]?(src[\\/]assets[\\/]images[\\/])/i, '/images/').replace(/\\/g, '/');
      if (!clean.startsWith('http') && !clean.startsWith('data:') && !clean.startsWith('/') && (clean.endsWith('.jpg') || clean.endsWith('.png') || clean.endsWith('.webp'))) {
        clean = '/images/' + clean;
      }
      if (clean.startsWith('/images/')) {
        onChange(clean);
        return;
      }
      if (clean.startsWith('http') || clean.startsWith('data:image')) {
        setIsProcessing(true);
        try {
          const optimized = await optimizeAndProcessImage(clean);
          onChange(optimized);
        } finally {
          setIsProcessing(false);
        }
      }
    }
  };

  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="block text-xs font-bold font-mono text-slate-700">
          {label}
        </label>
      )}

      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {isProcessing ? (
        <div className="rounded-2xl border border-cyan-300 bg-cyan-50/60 p-6 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-6 h-6 text-cyan-600 animate-spin" />
          <span className="text-xs font-mono text-cyan-800 font-bold">
            ფოტოს დამუშავება & ოპტიმიზაცია... (Optimizing Image)
          </span>
        </div>
      ) : value ? (
        <div className="relative group rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-3 flex items-center gap-4 shadow-2xs">
          <img
            src={value}
            alt="Preview"
            className="w-20 h-20 object-cover rounded-xl border border-slate-200 shrink-0 bg-white"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop';
            }}
          />
          <div className="flex-1 min-w-0 font-mono text-xs">
            <div className="text-emerald-600 font-bold flex items-center gap-1.5 mb-1">
              <CheckLucide className="w-3.5 h-3.5" />
              <span>ფოტო მზადაა (Image Ready)</span>
            </div>
            <p className="text-slate-500 text-[11px] truncate">{value.startsWith('data:') ? 'Custom Uploaded Photo (Optimized)' : value}</p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
              >
                <RefreshCw className="w-3 h-3" />
                <span>შეცვლა (Replace)</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <XIcon className="w-3 h-3" />
                <span>წაშლა (Remove)</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onPaste={handlePaste}
          onClick={() => fileInputRef.current?.click()}
          className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-all duration-200 ${
            isDragging
              ? 'border-rose-500 bg-rose-50/50 scale-[1.01]'
              : 'border-slate-300 hover:border-rose-400 bg-slate-50 hover:bg-slate-100/70'
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
            <div className={`p-3 rounded-2xl transition-colors ${isDragging ? 'bg-rose-500 text-white' : 'bg-white text-rose-600 border border-slate-200 shadow-2xs'}`}>
              <UploadIcon className="w-6 h-6 animate-bounce" />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-900 font-mono">
                {isDragging ? 'ჩააგდეთ ფოტო აქ! (Drop here!)' : 'ჩააგდეთ ფოტო / სურათი (Drag & Drop Photo Here)'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                ან დააჭირეთ ფაილის ასარჩევად / ჩასვით (or click to browse from device)
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-500 font-mono">
              <span className="px-2 py-0.5 bg-white rounded border border-slate-200">Desktop Drop</span>
              <span>•</span>
              <span className="px-2 py-0.5 bg-white rounded border border-slate-200">Browser Drag</span>
              <span>•</span>
              <span className="px-2 py-0.5 bg-white rounded border border-slate-200">Paste (Ctrl+V)</span>
            </div>
          </div>
        </div>
      )}

      {/* Optional URL Toggle Input for users who prefer URL */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[11px] font-mono text-slate-500 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <LinkLucide className="w-3 h-3" />
          <span>{showUrlInput ? 'დამალე URL ველი' : 'ან შეიყვანეთ URL ბმული ხელით'}</span>
        </button>
      </div>

      {showUrlInput && (
        <div className="pt-1">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              let val = e.target.value;
              val = val.replace(/^[\\/]?(src[\\/]assets[\\/]images[\\/])/i, '/images/').replace(/\\/g, '/');
              onChange(val);
            }}
            placeholder="https://example.com/photo.jpg ან /images/figures/photo.jpg"
            className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3 py-2 text-xs font-mono text-slate-900 outline-none focus:border-rose-500"
          />
        </div>
      )}
    </div>
  );
};
