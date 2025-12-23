import React from 'react';
import { useDataset } from '@/context/DatasetContext';
import { ShieldCheck, Upload, BrainCircuit, LineChart } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Layout({ children }) {
    const { state, setPage } = useDataset();

    const steps = [
        { id: 1, name: 'Upload Data', icon: Upload },
        { id: 2, name: 'Train Model', icon: BrainCircuit },
        { id: 3, name: 'Insights', icon: LineChart },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Navbar */}
            <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md">
                            <ShieldCheck className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 md:text-xl">
                                FraudGuard AI
                            </h1>
                            <p className="text-xs text-slate-500 hidden md:block">
                                Secure Transaction Analysis Platform
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 md:gap-4">
                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isActive = state.currentPage === step.id;
                            const isCompleted = state.currentPage > step.id;

                            // Allow navigation if we have data/metrics or if going backwards
                            // Simple logic: Always allow clicking for now, or maybe restrict?
                            // Let's allow full navigation for better UX, pages show empty state if needed.

                            return (
                                <div key={step.id} className="flex items-center">
                                    <button
                                        onClick={() => setPage(step.id)}
                                        className={cn(
                                            "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-300",
                                            "hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-200",
                                            isActive ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200" : "text-slate-500",
                                            isCompleted ? "text-green-600" : ""
                                        )}
                                    >
                                        <Icon className={cn("h-4 w-4", isActive && "text-blue-600", isCompleted && "text-green-600")} />
                                        <span className="hidden md:inline">{step.name}</span>
                                    </button>
                                    {index < steps.length - 1 && (
                                        <div className={cn("mx-2 h-[2px] w-4 md:w-8 rounded-full", isCompleted ? "bg-green-500" : "bg-slate-200")} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8 md:py-12">
                {children}
            </main>

            {/* Footer */}
            <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
                <p>&copy; {new Date().getFullYear()} FraudGuard AI. All processing is performed locally in your browser.</p>
            </footer>
        </div>
    );
}
