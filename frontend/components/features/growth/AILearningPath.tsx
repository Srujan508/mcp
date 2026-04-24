"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Calendar, BookOpen, ExternalLink, Sparkles, CheckCircle2, ChevronRight, Zap, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface Resource {
    title: string;
    url: string;
    type: string;
}

interface Phase {
    phase_title: string;
    description: string;
    time_estimate: string;
    skills_covered: string[];
    resources: Resource[];
}

interface AILearningPathProps {
    targetRole: string;
    userSkills: string[];
    missingSkills: string[];
}

export function AILearningPath({ targetRole, userSkills, missingSkills }: AILearningPathProps) {
    const [path, setPath] = useState<Phase[]>([]);
    const [summary, setSummary] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function fetchPath() {
            if (!targetRole || targetRole === "your target career" || targetRole === "Not Set") {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const response = await fetch('http://localhost:8001/generate-personalized-path', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_skills: userSkills,
                        target_role: targetRole,
                        target_role_skills: missingSkills
                    })
                });

                if (!response.ok) throw new Error('Failed to generate path');

                const data = await response.json();
                setPath(data.path);
                setSummary(data.summary);
                setError(false);
            } catch (err) {
                console.error("AI Learning Path Error:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        }

        fetchPath();
    }, [targetRole, userSkills, missingSkills]);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-6">
                        <div className="w-12 h-12 bg-indigo-100 rounded-2xl shrink-0" />
                        <div className="flex-1 space-y-4">
                            <div className="h-6 bg-indigo-50 rounded w-1/4" />
                            <div className="h-4 bg-indigo-50 rounded w-full" />
                            <div className="grid grid-cols-2 gap-4">
                                <div className="h-24 bg-indigo-50 rounded-2xl" />
                                <div className="h-24 bg-indigo-50 rounded-2xl" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error || path.length === 0) {
        return (
            <div className="bg-amber-50 border border-amber-200 rounded-[2rem] p-12 text-center">
                <Sparkles className="w-12 h-12 text-amber-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-amber-900">Path Generation Interrupted</h3>
                <p className="text-amber-700 max-w-md mx-auto">
                    We're having trouble synthesizing your path. Try selecting a different role or re-uploading your resume.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-12 relative">
            {/* Summary Header */}
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2rem] p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                    <Target size={180} />
                </div>
                <div className="relative z-10 max-w-2xl">
                    <div className="flex items-center gap-2 mb-4">
                        <Zap className="text-yellow-400 fill-yellow-400" size={20} />
                        <span className="text-xs font-bold uppercase tracking-widest text-indigo-200">Sage Strategic Analysis</span>
                    </div>
                    <h3 className="text-3xl font-bold mb-4">Personalized Flight Plan</h3>
                    <p className="text-indigo-100 text-lg leading-relaxed opacity-90">
                        "{summary}"
                    </p>
                </div>
            </div>

            {/* Timeline */}
            <div className="space-y-16 ml-6 relative">
                {/* Vertical Line */}
                <div className="absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-indigo-200 via-indigo-600 to-indigo-200 opacity-20" />

                {path.map((phase, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.1 }}
                        className="relative pl-16"
                    >
                        {/* Phase Circle */}
                        <div className="absolute left-0 top-0 w-12 h-12 bg-white rounded-2xl border-4 border-indigo-50 flex items-center justify-center shadow-lg z-10">
                            <span className="text-indigo-600 font-black text-lg">{idx + 1}</span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            {/* Phase Info */}
                            <div className="lg:col-span-5 space-y-4">
                                <div className="flex items-center gap-3">
                                    <h4 className="text-2xl font-bold text-slate-900">{phase.phase_title}</h4>
                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold border border-indigo-100">
                                        <Clock size={12} />
                                        {phase.time_estimate}
                                    </div>
                                </div>
                                <p className="text-slate-500 leading-relaxed">
                                    {phase.description}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {phase.skills_covered.map((skill, si) => (
                                        <span key={si} className="px-3 py-1 bg-white border border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider rounded-lg">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Resources Grid */}
                            <div className="lg:col-span-7">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {phase.resources.map((resource, ri) => (
                                        <a
                                            key={ri}
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group block p-5 bg-white border border-slate-100 rounded-2xl hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/5 transition-all relative overflow-hidden"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className={cn(
                                                    "p-2 rounded-xl",
                                                    resource.type === "Free" ? "bg-emerald-50 text-emerald-600" : "bg-purple-50 text-purple-600"
                                                )}>
                                                    <BookOpen size={18} />
                                                </div>
                                                <div className={cn(
                                                    "text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-widest",
                                                    resource.type === "Free" ? "bg-emerald-100 text-emerald-700" : "bg-purple-100 text-purple-700"
                                                )}>
                                                    {resource.type}
                                                </div>
                                            </div>
                                            <h5 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-1">
                                                {resource.title}
                                            </h5>
                                            <div className="flex items-center gap-1 text-slate-400 text-xs font-medium">
                                                Go to Resource
                                                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Achievement Footer */}
            <div className="bg-slate-900 rounded-[2.5rem] p-12 text-center text-white relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <h4 className="text-2xl font-bold mb-4 relative z-10">Certification of Architectural Readiness</h4>
                <p className="text-slate-400 max-w-md mx-auto mb-8 relative z-10">
                    Completing this learning path will qualify you for high-tier {targetRole} positions. Start with Phase 1 today.
                </p>
                <div className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-500 transition-all relative z-10">
                    <CheckCircle2 size={20} />
                    Begin Technical Ascension
                </div>
            </div>
        </div>
    );
}
