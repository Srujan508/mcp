"use client";

import { useEffect, useState } from "react";
import { Brain, Sparkles, BrainCircuit } from "lucide-react";
import { motion } from "framer-motion";

interface SkillGapSummaryProps {
    userSkills: string[];
    targetRole: string;
    roleSkills: string[];
}

export function SkillGapSummary({ userSkills, targetRole, roleSkills }: SkillGapSummaryProps) {
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function fetchAnalysis() {
            if (!targetRole || targetRole === "Not Set") {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const response = await fetch('http://localhost:8001/analyze-skill-gaps', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_skills: userSkills,
                        target_role: targetRole,
                        role_skills: roleSkills
                    })
                });

                if (!response.ok) throw new Error('Analysis failed');

                const data = await response.json();
                setSummary(data);
                setError(false);
            } catch (err) {
                console.error("AI Skill Gap Analysis Error:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        }

        fetchAnalysis();
    }, [userSkills, targetRole, roleSkills]);

    if (!targetRole || targetRole === "Not Set") return null;

    if (loading) {
        return (
            <div className="bg-indigo-50/50 rounded-[2.5rem] p-12 border border-indigo-100 text-center animate-pulse">
                <BrainCircuit className="w-12 h-12 text-indigo-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-indigo-900">Sage AI Analyzing Gaps...</h3>
                <p className="text-indigo-400">Synthesizing personalized strategy for {targetRole}</p>
            </div>
        );
    }

    return (
        <div className="bg-indigo-950 rounded-[2.5rem] p-10 border border-indigo-900/50 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles size={200} className="text-indigo-400" />
            </div>

            <div className="relative z-10 space-y-8 text-white">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <BrainCircuit className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight">AI Strategic Analysis</h2>
                            <p className="text-indigo-300">Personalized path to {targetRole} mastery</p>
                        </div>
                    </div>
                    <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 backdrop-blur-md">
                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Powered by Sage AI</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Strategy Overview */}
                    <div className="bg-white/5 rounded-3xl p-8 border border-white/10 backdrop-blur-sm">
                        <h4 className="text-indigo-400 font-bold mb-4 uppercase tracking-wider text-sm">Strategic Overview</h4>
                        <div className="prose prose-invert max-w-none">
                            <p className="text-slate-300 leading-relaxed text-lg italic">
                                "{summary?.summary || "Analyzing your trajectory..."}"
                            </p>
                        </div>
                    </div>

                    {/* Immediate Next Steps */}
                    <div className="bg-white/5 rounded-3xl p-8 border border-white/10 backdrop-blur-sm">
                        <h4 className="text-indigo-400 font-bold mb-4 uppercase tracking-wider text-sm">Immediate Actions</h4>
                        <ul className="space-y-4">
                            {summary?.recommendations?.slice(0, 3).map((rec: string, i: number) => (
                                <li key={i} className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 border border-indigo-500/30 text-indigo-400 text-xs font-bold">
                                        {i + 1}
                                    </div>
                                    <span className="text-slate-200 text-sm leading-snug">{rec}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Priority Matrix */}
                <div className="pt-4 border-t border-white/5 flex gap-12 flex-wrap">
                    <div>
                        <span className="text-indigo-500 text-xs font-bold uppercase tracking-widest block mb-2">Priority Focus</span>
                        <div className="px-3 py-1 bg-indigo-500 text-white text-xs font-bold rounded-lg border border-indigo-400">
                            High Agency
                        </div>
                    </div>
                    <div>
                        <span className="text-indigo-500 text-xs font-bold uppercase tracking-widest block mb-2">Estimated Arrival</span>
                        <div className="text-lg font-bold">3-6 Months</div>
                    </div>
                    <div>
                        <span className="text-indigo-500 text-xs font-bold uppercase tracking-widest block mb-2">Confidence Level</span>
                        <div className="text-lg font-bold text-emerald-400">High (88%)</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
