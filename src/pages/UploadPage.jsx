import React, { useState } from 'react';
import { useDataset } from '@/context/DatasetContext';
import FileDropzone from '@/components/FileDropzone';
import ColumnMapper from '@/components/ColumnMapper';
import { processCSV, validateDataset } from '@/lib/dataProcessor';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertTriangle, FileText, ArrowRight, XCircle } from 'lucide-react';

export default function UploadPage() {
    const { setDataset, setPage } = useDataset();
    const [step, setStep] = useState('upload'); // 'upload' | 'mapping' | 'validation'
    const [isProcessing, setIsProcessing] = useState(false);
    const [rawFile, setRawFile] = useState(null);
    const [rawData, setRawData] = useState(null);
    const [validationResult, setValidationResult] = useState(null);
    const [mapping, setMapping] = useState(null);

    const handleFileSelect = async (file) => {
        setIsProcessing(true);
        setRawFile(file);

        try {
            const result = await processCSV(file);
            setRawData(result.data);
            if (result.data && result.data.length > 0) {
                setStep('mapping');
            } else {
                // Handle empty error
                setValidationResult({
                    isValid: false,
                    errors: ["The uploaded file is empty or contains no data."],
                    warnings: [],
                    stats: null
                });
                setStep('validation'); // Show validation with an error
            }
        } catch (error) {
            console.error(error);
            setValidationResult({
                isValid: false,
                errors: ["Failed to parse CSV file. Please ensure it is a valid CSV."],
                warnings: [],
                stats: null
            });
            setStep('validation'); // Show validation with an error
        } finally {
            setIsProcessing(false);
        }
    };

    const handleMappingConfirm = (mapConfig) => {
        setMapping(mapConfig);
        // Now validate with knowledge of what columns are what
        const validation = validateDataset(rawData, mapConfig);
        setValidationResult(validation);

        if (validation.isValid) {
            // Store EVERYTHING in context
            setDataset({ data: rawData, mapping: mapConfig, stats: validation.stats });
        }
        setStep('validation');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Upload Dataset</h2>
                <p className="text-slate-500 text-lg">
                    Upload your credit card transaction data to begin analysis.
                </p>
            </div>

            {step === 'upload' && (
                <Card className="border-2 border-slate-100 shadow-xl">
                    <CardContent className="p-8">
                        <FileDropzone onFileSelect={handleFileSelect} isProcessing={isProcessing} />
                    </CardContent>
                </Card>
            )}

            {step === 'mapping' && rawData && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <ColumnMapper
                        columns={Object.keys(rawData[0])}
                        onConfirm={handleMappingConfirm}
                    />
                </div>
            )}

            {step === 'validation' && validationResult && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Validation Status Card */}
                        <Card className={validationResult.isValid ? "border-green-200 bg-green-50/50" : "border-red-200 bg-red-50/50"}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    {validationResult.isValid ? (
                                        <>
                                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                                            <span className="text-green-800">Validation Successful</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="w-6 h-6 text-red-600" />
                                            <span className="text-red-800">Validation Failed</span>
                                        </>
                                    )}
                                </CardTitle>
                                <CardDescription className={validationResult.isValid ? "text-green-600" : "text-red-600"}>
                                    {validationResult.isValid
                                        ? "Your dataset is ready for training."
                                        : "Please fix the content errors and try again."}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {validationResult.errors.map((err, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-red-700 bg-white/50 p-2 rounded">
                                            <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /> {err}
                                        </li>
                                    ))}
                                    {validationResult.warnings.map((warn, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-amber-700 bg-white/50 p-2 rounded">
                                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" /> {warn}
                                        </li>
                                    ))}
                                    {validationResult.isValid && validationResult.warnings.length === 0 && (
                                        <li className="flex items-center gap-2 text-sm text-green-700">
                                            <CheckCircle2 className="w-4 h-4" /> All structural checks passed
                                        </li>
                                    )}
                                </ul>
                            </CardContent>
                        </Card>

                        {/* Statistics Card */}
                        {validationResult.stats && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-blue-500" />
                                        Dataset Summary
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 bg-slate-50 rounded-lg">
                                            <p className="text-xs text-slate-500 uppercase font-semibold">Total Rows</p>
                                            <p className="text-xl font-bold text-slate-800">{validationResult.stats.totalRows.toLocaleString()}</p>
                                        </div>
                                        <div className="p-3 bg-slate-50 rounded-lg">
                                            <p className="text-xs text-slate-500 uppercase font-semibold">Features</p>
                                            <p className="text-xl font-bold text-slate-800">{validationResult.stats.totalColumns}</p>
                                        </div>
                                        <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                                            <p className="text-xs text-red-600 uppercase font-semibold">Fraud Cases</p>
                                            <p className="text-xl font-bold text-red-700">{validationResult.stats.fraudCount.toLocaleString()}</p>
                                        </div>
                                        <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                                            <p className="text-xs text-green-600 uppercase font-semibold">Legitimate</p>
                                            <p className="text-xl font-bold text-green-700">{validationResult.stats.legitimateCount.toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t text-sm text-slate-500">
                                        Fraud Rate: <span className="font-semibold text-slate-900">{validationResult.stats.fraudRate}%</span>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Action Footer */}
                    <div className="flex justify-end pt-4">
                        <Button
                            size="lg"
                            onClick={() => setPage(2)}
                            disabled={!validationResult.isValid}
                            className="w-full md:w-auto gap-2"
                        >
                            Continue to Training <ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
