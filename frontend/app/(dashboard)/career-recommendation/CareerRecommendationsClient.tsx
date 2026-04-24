'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { CareerCard } from './CareerCard';
import { DreamCareerInput } from './DreamCareerInput';
import { Sparkles } from 'lucide-react';

interface Career {
    career: string;
    match_percentage: number;
    confidence: number;
    ai_risk: number;
    market_trend: string;
    why_this_career: string;
    required_skills: string[];
    missing_skills: string[];
    trend_data?: Array<{ month: string; demand: number }>;
}

interface CareerRecommendationsClientProps {
    recommendations: Career[];
    userData: any;
}

export function CareerRecommendationsClient({ recommendations, userData }: CareerRecommendationsClientProps) {
    const [activeView, setActiveView] = useState<'recommendations' | 'dream'>('recommendations');
    const [dreamCareer, setDreamCareer] = useState<Career | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const analyzeDreamCareer = async (careerName: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('http://localhost:8001/analyze-dream-career', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    career_name: careerName,
                    user_skills: userData.skills || [],
                    experience_years: userData.experience_years || 0,
                    education_level: userData.education_level || 1,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to analyze career');
            }

            const data = await response.json();

            if (data.success && data.prediction) {
                setDreamCareer(data.prediction);
            } else {
                throw new Error('Invalid response from server');
            }
        } catch (err) {
            console.error('Error analyzing dream career:', err);
            setError('Failed to analyze career. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Toggle Buttons */}
            <div className="flex gap-3">
                <button
                    onClick={() => setActiveView('recommendations')}
                    className={cn(
                        "px-6 py-3 rounded-xl font-bold transition-all",
                        activeView === 'recommendations'
                            ? "bg-slate-900 text-white shadow-lg"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                >
                    Top 3 Recommendations
                </button>
                <button
                    onClick={() => setActiveView('dream')}
                    className={cn(
                        "px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2",
                        activeView === 'dream'
                            ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                >
                    <Sparkles size={18} />
                    Your Dream Career
                </button>
            </div>

            {/* Content */}
            {activeView === 'recommendations' ? (
                <div className="grid grid-cols-1 gap-6">
                    {recommendations.map((career: Career, index: number) => (
                        <CareerCard key={index} career={career} rank={index + 1} />
                    ))}
                </div>
            ) : (
                <div className="space-y-6">
                    <DreamCareerInput onAnalyze={analyzeDreamCareer} loading={loading} />

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
                            {error}
                        </div>
                    )}

                    {dreamCareer && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold text-slate-900">Analysis Results</h3>
                                <button
                                    onClick={async () => {
                                        try {
                                            const response = await fetch('/api/user/target-role', {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ targetRole: dreamCareer.career })
                                            });

                                            if (response.ok) {
                                                // Force refresh to update dashboard
                                                window.location.reload();
                                                // Ideally we use router.refresh() but a full reload ensures all server components re-fetch
                                            }
                                        } catch (error) {
                                            console.error('Failed to set target role:', error);
                                            alert('Failed to set target role. Please try again.');
                                        }
                                    }}
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center gap-2 shadow-lg"
                                >
                                    🎯 Set as Target Role
                                </button>
                            </div>
                            <CareerCard career={dreamCareer} rank={1} />
                        </div>
                    )}

                    {!dreamCareer && !loading && (
                        <div className="text-center py-12 text-slate-500">
                            <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-30" />
                            <p>Enter a career title above to see your personalized analysis</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
