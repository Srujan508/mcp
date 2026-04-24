'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Loader2, ChevronDown } from 'lucide-react';

interface DreamCareerInputProps {
    onAnalyze: (career: string) => Promise<void>;
    loading: boolean;
}

export function DreamCareerInput({ onAnalyze, loading }: DreamCareerInputProps) {
    const [careerInput, setCareerInput] = useState('');
    const [careers, setCareers] = useState<string[]>([]);
    const [loadingCareers, setLoadingCareers] = useState(true);

    useEffect(() => {
        // Fetch available careers from backend
        fetch('http://localhost:8001/careers')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.careers) {
                    setCareers(data.careers);
                }
            })
            .catch(err => console.error('Failed to fetch careers:', err))
            .finally(() => setLoadingCareers(false));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (careerInput.trim() && !loading) {
            await onAnalyze(careerInput.trim());
        }
    };

    return (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border-2 border-purple-200">
            <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-8 h-8 text-purple-600" />
                <h2 className="text-2xl font-bold text-slate-900">
                    What's Your Dream Career?
                </h2>
            </div>

            <p className="text-slate-600 mb-6">
                Select any career from our database and we'll analyze how your skills match up with AI-powered insights!
            </p>

            <form onSubmit={handleSubmit} className="flex gap-4">
                <div className="flex-1 relative">
                    <select
                        value={careerInput}
                        onChange={(e) => setCareerInput(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 border-purple-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-slate-900 appearance-none bg-white"
                        disabled={loading || loadingCareers}
                    >
                        <option value="">
                            {loadingCareers ? 'Loading careers...' : 'Select a career...'}
                        </option>
                        {careers.map((career) => (
                            <option key={career} value={career}>
                                {career}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                </div>
                <button
                    type="submit"
                    disabled={!careerInput.trim() || loading}
                    className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-5 h-5" />
                            Analyze
                        </>
                    )}
                </button>
            </form>

            <div className="mt-4 text-xs text-slate-500">
                <p>💡 Tip: Choose from {careers.length} available careers in our database</p>
            </div>
        </div>
    );
}
