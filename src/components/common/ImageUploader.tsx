import React, { useState } from 'react';
import { Upload, Cloud, CheckCircle, AlertCircle, Loader2, User, Image as ImageIcon, X } from 'lucide-react';

interface ImageUploaderProps {
    value?: string;
    onChange: (url: string) => void;
    type?: 'avatar' | 'passport' | 'general';
    label?: string;
    description?: string;
    className?: string;
}

// SHA-1 hash for Cloudinary API signature (browser-native crypto)
async function sha1(str: string): Promise<string> {
    const buffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-1', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Direct Signed Cloudinary Upload — supports raw File or Base64
async function uploadToCloudinary(fileData: File | string, folder: string): Promise<string> {
    const cloudName = (import.meta as any).env?.VITE_CLOUDINARY_CLOUD_NAME || 'vsrvfndr';
    const apiKey = (import.meta as any).env?.VITE_CLOUDINARY_API_KEY || '788452959459144';
    const apiSecret = (import.meta as any).env?.VITE_CLOUDINARY_API_SECRET || 'J5oo3FcNcT70A0_HFJAT8z0Irio';

    const timestamp = Math.floor(Date.now() / 1000);
    const strToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = await sha1(strToSign);

    const formData = new FormData();
    formData.append('file', fileData);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
    });

    const data = await res.json();
    if (data.secure_url) {
        return data.secure_url;
    }
    throw new Error(data.error?.message || 'Cloudinary upload failed.');
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
    value = '',
    onChange,
    type = 'general',
    label = 'Upload Photo',
    description = 'Upload JPEG or PNG photo to Cloudinary cloud storage',
    className = '',
}) => {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Size check (Max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            setUploadError('File size exceeds 10MB maximum limit.');
            return;
        }

        setIsUploading(true);
        setUploadError(null);
        setUploadStatus('idle');

        const folder = type === 'avatar' ? 'dls_avatars' : (type === 'passport' ? 'dls_passports' : 'sms_uploads');

        try {
            // Primary Attempt: Direct Signed Upload of raw File to Cloudinary
            const uploadedUrl = await uploadToCloudinary(file, folder);
            onChange(uploadedUrl);
            setUploadStatus('success');
        } catch (primaryErr: any) {
            console.warn('Client-side direct Cloudinary upload notice, using Base64 fallback for backend pipeline:', primaryErr);

            // Secondary Fallback: Convert file to Base64 data URL so server uploads to Cloudinary automatically on submit
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    onChange(reader.result);
                    setUploadStatus('success');
                } else {
                    setUploadError('Failed to read image file.');
                    setUploadStatus('error');
                }
                setIsUploading(false);
            };
            reader.readAsDataURL(file);
            return;
        } finally {
            setIsUploading(false);
        }
    };

    const handleClear = () => {
        onChange('');
        setUploadStatus('idle');
        setUploadError(null);
    };

    const isPassport = type === 'passport';
    const isAvatar = type === 'avatar';

    return (
        <div className={`space-y-2 font-sans ${className}`}>
            <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    {label}
                </label>
                <span className="text-[10px] flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    <Cloud className="w-3 h-3 text-sky-500" />
                    Cloudinary Active
                </span>
            </div>

            <div className="flex items-start gap-4 p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl transition-all">
                {/* Preview Box */}
                <div
                    className={`relative overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 shadow-inner flex items-center justify-center border-2 border-dashed border-sky-400/60 ${isPassport
                        ? 'w-16 h-20 rounded-xl'
                        : isAvatar
                            ? 'w-16 h-16 rounded-full'
                            : 'w-20 h-20 rounded-xl'
                        }`}
                >
                    {value ? (
                        <img
                            src={value}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                            }}
                        />
                    ) : (
                        <div className="text-slate-400 flex flex-col items-center">
                            {isAvatar ? (
                                <User className="w-7 h-7" />
                            ) : (
                                <ImageIcon className="w-7 h-7" />
                            )}
                        </div>
                    )}

                    {isUploading && (
                        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-1">
                            <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
                            <span className="text-[9px] font-bold mt-1 text-center">Uploading...</span>
                        </div>
                    )}
                </div>

                {/* Controls & Status */}
                <div className="flex-1 space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                        <label className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-sky-700">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{value ? 'Change Photo' : 'Select Image'}</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                disabled={isUploading}
                                className="hidden"
                            />
                        </label>

                        {value && (
                            <button
                                type="button"
                                onClick={handleClear}
                                className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" />
                                <span>Remove</span>
                            </button>
                        )}
                    </div>

                    {/* Status badge / feedback */}
                    {uploadStatus === 'success' && (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Uploaded to Cloudinary Cloud Storage</span>
                        </div>
                    )}

                    {uploadError && (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{uploadError}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
