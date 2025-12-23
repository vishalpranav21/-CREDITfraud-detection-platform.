import React, { useCallback, useState } from 'react';
import { Upload, FileType, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function FileDropzone({ onFileSelect, isProcessing }) {
    const [isDragActive, setIsDragActive] = useState(false);
    const [error, setError] = useState(null);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragActive(true);
        } else if (e.type === 'dragleave') {
            setIsDragActive(false);
        }
    }, []);

    const validateFile = (file) => {
        if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
            setError('Invalid file type. Please upload a CSV file.');
            return false;
        }
        if (file.size > 500 * 1024 * 1024) { // 500MB limit
            setError('File is too large. Maximum size is 500MB.');
            return false;
        }
        setError(null);
        return true;
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (validateFile(file)) {
                onFileSelect(file);
            }
        }
    }, [onFileSelect]);

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (validateFile(file)) {
                onFileSelect(file);
            }
        }
    };

    return (
        <div className="w-full">
            <div
                className={cn(
                    "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-all duration-200 ease-in-out cursor-pointer overflow-hidden",
                    isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-white hover:bg-slate-50",
                    error ? "border-red-400 bg-red-50" : "",
                    isProcessing ? "opacity-50 pointer-events-none" : ""
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload').click()}
            >
                <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".csv"
                    onChange={handleChange}
                    disabled={isProcessing}
                />

                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                    {isProcessing ? (
                        <div className="animate-pulse flex flex-col items-center">
                            <div className="h-12 w-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin mb-4" />
                            <p className="text-lg font-medium text-slate-700">Processing Dataset...</p>
                            <p className="text-sm text-slate-500 mt-1">Parsing CSV and validating structure</p>
                        </div>
                    ) : (
                        <>
                            <div className={cn(
                                "p-4 rounded-full mb-3 transition-colors",
                                isDragActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"
                            )}>
                                <Upload className="w-8 h-8" />
                            </div>
                            <p className="mb-2 text-lg font-medium text-slate-700">
                                <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-sm text-slate-500">
                                CSV file (max 500MB)
                            </p>
                            <p className="text-xs text-slate-400 mt-4">
                                Recommended: Kaggle Credit Card Fraud Detection Dataset
                            </p>
                        </>
                    )}
                </div>
            </div>

            {error && (
                <div className="mt-3 flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-100">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
}
