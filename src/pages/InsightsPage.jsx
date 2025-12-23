import React, { useEffect, useState } from 'react';
import { useDataset } from '@/context/DatasetContext';
import { generateInsights } from '@/lib/insightEngine';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { Lightbulb, Download, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function InsightsPage() {
    const { state, setDataset, setPage } = useDataset();
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Robust data extraction
        const contextState = state.state || state; // handle double nesting if present

        const dataContext = contextState.validatedData || contextState.rawDataset;
        const possibleData = dataContext?.data || dataContext;
        const possibleMapping = dataContext?.mapping || { target: 'Class', time: 'Time', amount: 'Amount' };
        const possibleMetrics = contextState.metrics || state.metrics;

        if (Array.isArray(possibleData) && possibleData.length > 0) {
            // Processing delay for UX
            setTimeout(() => {
                try {
                    const result = generateInsights(possibleData, possibleMapping, possibleMetrics);
                    setAnalysis(result);
                    setLoading(false);
                } catch (err) {
                    console.error("Insights Generation Failed:", err);
                    setLoading(false); // Stop spinning on error
                }
            }, 1000);
        } else {
            console.warn("InsightsPage: No data found in context", state);
            setLoading(false);
        }
    }, [state]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
                <p className="text-lg text-slate-600 animate-pulse">Running intelligent analysis engine...</p>
            </div>
        );
    }

    if (!analysis) return <div>No data to analyze.</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Intelligent Insights</h2>
                    <p className="text-slate-500 text-lg">
                        AI-generated analysis of your transaction data.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.print()}>
                        <Download className="w-4 h-4 mr-2" /> Export Report
                    </Button>
                    <Button onClick={() => setPage(1)}>
                        <RefreshCcw className="w-4 h-4 mr-2" /> New Analysis
                    </Button>
                </div>
            </div>

            {/* Dataset Overview Section */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" /> Dataset Overview
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                    {analysis.overview.map((item, i) => (
                        <Card key={i} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-slate-500">{item.q}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-lg font-bold text-slate-900">{item.a}</div>
                                <p className="text-xs text-blue-600 mt-1 font-medium">{item.insight}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Fraud Patterns Section */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-red-500" /> Fraud Patterns
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {analysis.fraudPatterns.map((item, i) => (
                        <Card key={i} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-slate-500">{item.q}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-lg font-bold text-slate-900">{item.a}</div>
                                <p className="text-xs text-red-600 mt-1 font-medium">{item.insight}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Machine Learning Insights Section */}
            {analysis.featureAnalysis && (
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-indigo-500" /> Model Intelligence
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        {analysis.featureAnalysis.map((item, i) => (
                            <Card key={i} className="hover:shadow-md transition-shadow">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-500">{item.q}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-lg font-bold text-slate-900">{item.a}</div>
                                    <p className="text-xs text-indigo-600 mt-1 font-medium">{item.insight}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Visualizations Section */}
            <div className="grid md:grid-cols-2 gap-8 pt-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Fraud by Hour of Day</CardTitle>
                        <CardDescription>When do fraudsters strike most?</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analysis.charts.fraudByHour}>
                                <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                                <YAxis hide />
                                <ReTooltip />
                                <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Avg Transaction Amount</CardTitle>
                        <CardDescription>Fraud vs Legitimate</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analysis.charts.amountComparison} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis type="category" dataKey="name" width={80} />
                                <ReTooltip cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="amount" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={40}>
                                    {analysis.charts.amountComparison.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.name === 'Fraud' ? '#ef4444' : '#22c55e'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}
