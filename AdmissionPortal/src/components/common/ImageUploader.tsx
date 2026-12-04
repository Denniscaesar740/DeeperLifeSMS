import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { portalApi } from '../../lib/api';

interface ImageUploaderProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
    folder?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
    value,
    onChange,
    label = 'Upload Passport Photo',
    folder = 'student_photos'
}) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            setError('File size must be less than 5MB');
            return;
        }

        setUploading(true);
        setError(null);

        try {
            const reader = new FileReader();
            reader.onloadend = async () => {
                try {
                    const res = await portalApi.upload.uploadImage(reader.result as string, folder);
                    onChange(res.url);
                } catch (err: any) {
                    setError(err.message || 'Failed to upload image');
                } finally {
                    setUploading(false);
                }
            };
            reader.readAsDataURL(file);
            return;
        } catch (err: any) {
            setError(err.message || 'Failed to upload image');
            setUploading(false);
        }

    };

    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                </label>
            )}

            {value ? (
                <div className="relative inline-block group">
                    <img
                        src={value}
                        alt="Uploaded preview"
                        className="w-32 h-32 object-cover rounded-xl border-2 border-brand-primary/30 shadow-sm"
                    />
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-90 group-hover:opacity-100 hover:bg-red-600 transition-all shadow-md"
                        title="Remove image"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ) : (
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl cursor-pointer hover:border-brand-primary dark:hover:border-brand-primary bg-gray-50/50 dark:bg-gray-800/50 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {uploading ? (
                            <Loader2 className="w-8 h-8 text-brand-primary animate-spin mb-2" />
                        ) : (
                            <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                        )}
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {uploading ? 'Uploading to server...' : 'Click or drag photo to upload'}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            PNG, JPG or WEBP (Max 5MB)
                        </p>
                    </div>
                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={uploading}
                    />
                </label>
            )}

            {error && (
                <p className="text-xs text-red-500 font-medium">{error}</p>
            )}
        </div>
    );
};
