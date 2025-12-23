import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import { ArrowRight, Check } from 'lucide-react';

// Simple Select implementation since we don't have the shadcn one fully built
const NativeSelect = ({ value, onChange, options, placeholder, allowNone }) => (
    <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
        <option value="" disabled>{placeholder}</option>
        {allowNone && <option value="">-- None --</option>}
        {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
        ))}
    </select>
);

export default function ColumnMapper({ columns, onConfirm }) {
    const [mapping, setMapping] = useState({
        target: '',
        amount: '',
        time: ''
    });

    // Auto-detection logic
    useEffect(() => {
        const newMapping = { ...mapping };
        const lowerCols = columns.map(c => c.toLowerCase());

        // Attempt to auto-find columns
        columns.forEach(col => {
            const lower = col.toLowerCase();
            if (!newMapping.target && (lower.includes('class') || lower.includes('target') || lower.includes('fraud'))) {
                newMapping.target = col;
            }
            if (!newMapping.amount && (lower.includes('amount') || lower.includes('value'))) {
                newMapping.amount = col;
            }
            if (!newMapping.time && (lower.includes('time') || lower.includes('date'))) {
                newMapping.time = col;
            }
        });
        setMapping(newMapping);
    }, []); // Run once on mount

    const handleConfirm = () => {
        onConfirm(mapping);
    };

    const isValid = mapping.target; // Minimal requirement

    return (
        <Card className="max-w-xl mx-auto border-blue-200 shadow-lg">
            <CardHeader>
                <CardTitle className="text-xl text-blue-800">Map Your Data</CardTitle>
                <CardDescription>
                    We detected {columns.length} columns. Please identify the key fields so we can analyze them correctly.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Target Column (Required)
                    </label>
                    <p className="text-xs text-slate-500">
                        The column that indicates if a transaction is fraud (1) or legitimate (0).
                    </p>
                    <NativeSelect
                        placeholder="Select Target Column..."
                        options={columns}
                        value={mapping.target}
                        onChange={(v) => setMapping({ ...mapping, target: v })}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none">
                            Amount Column (Optional)
                        </label>
                        <p className="text-xs text-slate-500">
                            Transaction value.
                        </p>
                        <NativeSelect
                            placeholder="Select Amount Column..."
                            options={columns}
                            value={mapping.amount}
                            onChange={(v) => setMapping({ ...mapping, amount: v })}
                            allowNone={true}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none">
                            Time Column (Optional)
                        </label>
                        <p className="text-xs text-slate-500">
                            Timestamp or sequence.
                        </p>
                        <NativeSelect
                            placeholder="Select Time Column..."
                            options={columns}
                            value={mapping.time}
                            onChange={(v) => setMapping({ ...mapping, time: v })}
                            allowNone={true}
                        />
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <Button onClick={handleConfirm} disabled={!isValid} className="gap-2">
                        Confirm Mapping <Check className="w-4 h-4" />
                    </Button>
                </div>

            </CardContent>
        </Card>
    );
}
