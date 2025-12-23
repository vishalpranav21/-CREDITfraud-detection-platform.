import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Crosshair, Zap, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MetricsDashboard({ metrics }) {
    const cards = [
        {
            title: "Accuracy",
            value: `${metrics?.accuracy || 0}%`, // Safe access
            description: "Overall correct predictions",
            icon: Target,
            color: "text-blue-600",
            bg: "bg-blue-100",
            rating: 5
        },
        {
            title: "Precision",
            value: `${metrics?.precision || 0}%`,
            description: "Correct fraud alerts",
            icon: Crosshair,
            color: "text-indigo-600",
            bg: "bg-indigo-100",
            rating: 4
        },
        {
            title: "Recall",
            value: `${metrics?.recall || 0}%`,
            description: "Fraud cases detected",
            icon: Zap,
            color: "text-amber-600",
            bg: "bg-amber-100",
            rating: 4
        },
        {
            title: "F1-Score",
            value: Number(metrics?.f1 || 0).toFixed(3), // Hard cast to Number to prevent crash
            description: "Balance of precision & recall",
            icon: Activity,
            color: "text-emerald-600",
            bg: "bg-emerald-100",
            rating: 5
        }
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card, idx) => (
                <Card key={idx} className="border-slate-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">
                            {card.title}
                        </CardTitle>
                        <div className={cn("p-2 rounded-full", card.bg, card.color)}>
                            <card.icon className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{card.value}</div>
                        <p className="text-xs text-slate-400 mt-1">{card.description}</p>
                        <div className="flex mt-2">
                            {[...Array(5)].map((_, i) => (
                                <span key={i} className={cn("text-xs", i < card.rating ? "text-yellow-400" : "text-slate-200")}>★</span>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
