import React, { useState } from 'react';
import { useDataset } from '@/context/DatasetContext';
import { trainModel } from '@/lib/mlSimulator';
import MetricsDashboard from '@/components/MetricsDashboard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, ArrowRight, RefreshCw, BarChart2, CheckCircle2 } from 'lucide-react';

export default function TrainingPage() {
    const { state, trainingComplete, setPage } = useDataset();
    const [log, setLog] = useState([]);

    // Local state for performance (prevents global context thrashing)
    const [localProgress, setLocalProgress] = useState(0);
    const [isTraining, setIsTraining] = useState(false);
    const [error, setError] = useState(null);

    const handleStartTraining = () => {
        setLog(prev => [...prev, "Initializing training environment..."]);
        setIsTraining(true);
        setLocalProgress(0);
        setError(null);

        // Safe access to data structure (Robust extraction)
        const dataContext = state.validatedData || state.rawDataset;
        const dataset = dataContext?.data || dataContext;
        const mapping = dataContext?.mapping || { target: 'Class' };

        if (!dataset || (Array.isArray(dataset) && dataset.length === 0)) {
            setLog(prev => [...prev, "Error: No dataset found."]);
            setError("No dataset found. Please upload a CSV file first.");
            setIsTraining(false);
            return;
        }

        // Run simulation with LOCAL state updates
        trainModel(dataset, mapping, (progress) => {
            setLocalProgress(progress);

            // Simulation Logs
            if (progress === 10) setLog(prev => [...prev, "Analyzing dataset structure..."]);
            if (progress === 30) setLog(prev => [...prev, "Preprocessing features..."]);
            if (progress === 60) setLog(prev => [...prev, "Optimizing Random Forest hyperparameters..."]);
            if (progress === 90) setLog(prev => [...prev, "Validating model accuracy..."]);
        })
            .then(({ metrics, model }) => {
                setLog(prev => [...prev, "Training complete! Model ready."]);
                trainingComplete(metrics, model); // Update global context
            })
            .catch(err => {
                console.error("Training Error:", err);
                setLog(prev => [...prev, "Error: Training failed."]);
                setError(err.message || "Training failed.");
            })
            .finally(() => {
                setIsTraining(false); // ALWAYS stop the spinner
            });
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Model Training</h2>
                    <p className="text-slate-500 text-lg">
                        Train a Random Forest Classifier on your dataset.
                    </p>
                </div>
                {!state.metrics && (
                    <Button
                        size="lg"
                        onClick={handleStartTraining}
                        disabled={isTraining || localProgress === 100}
                        className="gap-2 bg-blue-600 hover:bg-blue-700 md:w-auto w-full"
                    >
                        {isTraining ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                        {isTraining ? "Training in progress..." : "Start Training"}
                    </Button>
                )}
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-md border border-red-200">
                    <strong className="font-bold">Error:</strong> {error}
                </div>
            )}

            {/* Progress Section */}
            {(isTraining || localProgress > 0) && (
                <Card className="border-blue-100 bg-blue-50/30">
                    <CardContent className="p-6">
                        <div className="space-y-4">
                            <div className="flex justify-between text-sm font-medium text-slate-700">
                                <span>Training Progress</span>
                                <span>{localProgress}%</span>
                            </div>
                            <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-600 rounded-full transition-all duration-300 ease-out"
                                    style={{ width: localProgress + '%' }}
                                />
                            </div>
                            <div className="text-xs font-mono text-slate-500 bg-white p-3 rounded border h-24 overflow-y-auto">
                                {log.map((l, i) => <div key={i}>&gt; {l}</div>)}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Results Dashboard - Only show when complete */}
            {state.metrics && !isTraining && (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8">
                    <div className="flex justify-between items-center border-b pb-4">
                        <h3 className="text-2xl font-semibold text-slate-800 flex items-center gap-2">
                            <BarChart2 className="w-6 h-6 text-blue-600" /> Performance Metrics
                        </h3>
                        <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-green-600" /> Analysis Complete
                        </span>
                    </div>

                    <MetricsDashboard metrics={state.metrics} />

                    {/* Action Footer */}
                    <div className="flex justify-end pt-4 pb-12">
                        <Button size="lg" onClick={() => setPage(3)} className="w-full md:w-auto gap-2 bg-green-600 hover:bg-green-700">
                            Continue to Insights <ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
