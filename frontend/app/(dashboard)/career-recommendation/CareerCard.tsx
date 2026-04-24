'use client';

import { useState } from 'react';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { MarketTrendModal } from './MarketTrendModal';
import { AIRiskModal } from './AIRiskModal';

interface TrendData {
    month: string;
    demand: number;
}

interface RiskData {
    month: string;
    risk: number;
}

interface Career {
    career: string;
    match_percentage: number;
    ai_risk: number;
    market_trend: string;
    why_this_career: string;
    required_skills: string[];
    missing_skills: string[];
    trend_data?: TrendData[];
}

export function CareerCard({ career, rank }: { career: Career; rank: number }) {
    const [showTrendModal, setShowTrendModal] = useState(false);
    const [showRiskModal, setShowRiskModal] = useState(false);

    // Determine AI risk color based on percentage
    const aiRiskPercentage = typeof career.ai_risk === 'number' ? career.ai_risk : 50;
    const getRiskColor = (risk: number) => {
        if (risk <= 30) return { bg: 'bg-emerald-500', text: 'text-emerald-700', badge: 'bg-emerald-50 border-emerald-200' };
        if (risk <= 60) return { bg: 'bg-yellow-500', text: 'text-yellow-700', badge: 'bg-yellow-50 border-yellow-200' };
        return { bg: 'bg-red-500', text: 'text-red-700', badge: 'bg-red-50 border-red-200' };
    };
    const riskColor = getRiskColor(aiRiskPercentage);

    const trendColor = {
        'Growing': 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100',
        'Stable': 'text-sky-600 bg-sky-50 hover:bg-sky-100',
        'Declining': 'text-red-600 bg-red-50 hover:bg-red-100',
    }[career.market_trend] || 'text-slate-600 bg-slate-50 hover:bg-slate-100';

    const trendIcon = {
        'Growing': '📈',
        'Stable': '📊',
        'Declining': '📉',
    }[career.market_trend] || '📊';

    return (
        <>
            <div className="bg-white rounded-3xl border border-slate-200 p-8 hover:shadow-lg transition-all duration-300 group">
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl",
                            rank === 1 ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-white" :
                                rank === 2 ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white" :
                                    "bg-gradient-to-br from-orange-300 to-orange-400 text-white"
                        )}>
                            #{rank}
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                                {career.career}
                            </h3>
                            <div className="flex items-center gap-3 mt-2">
                                <button
                                    onClick={() => {
                                        console.log('AI Risk badge clicked', { career: career.career, risk: aiRiskPercentage });
                                        setShowRiskModal(true);
                                    }}
                                    className={cn("px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer hover:opacity-80 transition-all", riskColor.badge)}
                                    title="Click to view AI risk trend graph"
                                >
                                    <AlertTriangle size={12} className="inline mr-1" />
                                    AI Risk: {aiRiskPercentage.toFixed(1)}%
                                </button>
                                <button
                                    onClick={() => {
                                        console.log('Trend badge clicked', { career: career.career, hasTrendData: !!career.trend_data });
                                        setShowTrendModal(true);
                                    }}
                                    className={cn(
                                        "px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all",
                                        trendColor
                                    )}
                                    title="Click to view market trend graph"
                                >
                                    <span className="mr-1">{trendIcon}</span>
                                    {career.market_trend}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-4xl font-bold bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent">
                            {career.match_percentage}%
                        </div>
                        <div className="text-xs text-slate-500 font-medium">Match Score</div>
                    </div>
                </div>

                {/* AI Risk Progress Bar */}
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-bold text-slate-700">AI Automation Risk</h4>
                        <span className={cn("text-sm font-bold", riskColor.text)}>
                            {aiRiskPercentage <= 30 ? 'Low' : aiRiskPercentage <= 60 ? 'Medium' : 'High'}
                        </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div
                            className={cn("h-full rounded-full transition-all duration-500", riskColor.bg)}
                            style={{ width: `${aiRiskPercentage}%` }}
                        />
                    </div>
                </div>

                {/* Why This Career */}
                <div className="mb-6">
                    <h4 className="text-sm font-bold text-slate-700 mb-2">Why This Career?</h4>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        {career.why_this_career}
                    </p>
                </div>

                {/* Skills Section */}
                <div className="space-y-4">
                    {/* Matching Skills */}
                    {career.required_skills && career.required_skills.length > 0 && (
                        <div>
                            <h4 className="text-xs font-bold text-emerald-700 mb-2 flex items-center gap-1">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                                Matching Skills ({career.required_skills.length}/{career.required_skills.length + (career.missing_skills?.length || 0)})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {career.required_skills.map((skill: string, idx: number) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium border border-emerald-200"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Skills to Learn */}
                    {career.missing_skills && career.missing_skills.length > 0 && (
                        <div>
                            <h4 className="text-xs font-bold text-red-700 mb-2 flex items-center gap-1">
                                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                Skills to Learn ({career.missing_skills.length})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {career.missing_skills.map((skill: string, idx: number) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-red-50 text-red-700 rounded-lg text-xs font-medium border border-red-200"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* View Learning Roadmap Button */}
                <div className="mt-6 pt-6 border-t border-slate-200">
                    <Link
                        href={`/roadmap?role=${encodeURIComponent(career.career)}`}
                        className="w-full px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all group/btn flex items-center justify-center gap-2"
                    >
                        View Learning Roadmap
                        <TrendingUp size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>

            {/* Market Trend Modal */}
            {showTrendModal && (
                <MarketTrendModal
                    career={career.career}
                    trend={career.market_trend}
                    data={career.trend_data || generateFallbackTrendData(career.market_trend)}
                    onClose={() => setShowTrendModal(false)}
                />
            )}

            {/* AI Risk Modal */}
            {showRiskModal && (
                <AIRiskModal
                    career={career.career}
                    currentRisk={aiRiskPercentage}
                    data={generateFallbackRiskData(aiRiskPercentage)}
                    onClose={() => setShowRiskModal(false)}
                />
            )}
        </>
    );
}

// Fallback function to generate trend data on frontend if backend doesn't provide it
function generateFallbackTrendData(marketTrend: string): TrendData[] {
    const months = ['Aug 2025', 'Sep 2025', 'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026'];

    if (marketTrend === 'Growing') {
        return months.map((month, i) => ({
            month,
            demand: 60 + i * 6 + Math.random() * 4
        }));
    } else if (marketTrend === 'Declining') {
        return months.map((month, i) => ({
            month,
            demand: 85 - i * 5 + Math.random() * 3
        }));
    } else {
        return months.map((month) => ({
            month,
            demand: 70 + Math.random() * 12 - 6
        }));
    }
}

// Generate AI risk trend data showing how risk has evolved
function generateFallbackRiskData(currentRisk: number): RiskData[] {
    const months = ['Aug 2025', 'Sep 2025', 'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026'];

    // Generate a trend showing gradual increase in AI risk over time
    return months.map((month, i) => ({
        month,
        risk: Math.max(0, Math.min(100, currentRisk - (5 - i) * 3 + Math.random() * 4 - 2))
    }));
}
