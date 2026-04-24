"use client";

import { motion } from "framer-motion";
import { Trophy, Target, MessageCircle, BarChart3, Star, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedbackData {
    scores: Record<string, number>;
    feedback_points: Array<{ title: string; content: string }>;
    summary: string;
}

interface InterviewFeedbackProps {
    data: FeedbackData;
    onReset: () => void;
}

export function InterviewFeedback({ data, onReset }: InterviewFeedbackProps) {
    const overallScore = data.scores.Overall || 0;

    const getScoreColor = (score: number) => {
        if (score >= 80) return "text-emerald-500 bg-emerald-50 border-emerald-100";
        if (score >= 60) return "text-amber-500 bg-amber-50 border-amber-100";
        return "text-red-500 bg-red-50 border-red-100";
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-20">
            {/* Score Overview */}
            <header className="text-center space-y-4">
                <div className="relative inline-block">
                    <div className="w-40 h-40 rounded-full border-8 border-slate-100 flex items-center justify-center relative overflow-hidden">
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${overallScore}%` }}
                            className="absolute bottom-0 left-0 right-0 bg-purple-600/10"
                            transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                        <div className="text-center relative z-10">
                            <span className="text-5xl font-black text-purple-600">{overallScore}</span>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Overall</p>
                        </div>
                    </div>
                </div>
                <h2 className="text-3xl font-bold text-slate-900">Performance Report</h2>
                <p className="text-slate-500 max-w-lg mx-auto leading-relaxed italic">
                    "{data.summary}"
                </p>
            </header>

            {/* Score Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(data.scores).filter(([k]) => k !== "Overall").map(([key, score], idx) => (
                    <motion.div
                        key={key}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
                                {key === "Technical Depth" ? <BarChart3 size={20} /> :
                                    key === "Communication" ? <MessageCircle size={20} /> :
                                        <Trophy size={20} />}
                            </div>
                            <span className={cn("px-3 py-1 rounded-full text-xs font-bold border", getScoreColor(score))}>
                                {score}%
                            </span>
                        </div>
                        <h4 className="font-bold text-slate-900 mb-2">{key}</h4>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${score}%` }}
                                className="h-full bg-purple-600 rounded-full"
                                transition={{ duration: 1, delay: 0.5 + idx * 0.1 }}
                            />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Detailed Feedback Points */}
            <div className="space-y-6">
                <div className="flex items-center gap-2">
                    <Target className="text-purple-600" />
                    <h3 className="text-2xl font-bold text-slate-900">Strategic Insights</h3>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {data.feedback_points.map((point, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + idx * 0.1 }}
                            className="flex gap-6 p-8 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-purple-200 hover:shadow-xl hover:shadow-purple-500/5 transition-all group"
                        >
                            <div className={cn(
                                "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                                point.title.toLowerCase().includes("strength") ? "bg-emerald-500 text-white" :
                                    point.title.toLowerCase().includes("weakness") ? "bg-amber-500 text-white" : "bg-purple-600 text-white"
                            )}>
                                {point.title.toLowerCase().includes("strength") ? <CheckCircle2 size={24} /> :
                                    point.title.toLowerCase().includes("weakness") ? <AlertTriangle size={24} /> : <Star size={24} />}
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors uppercase tracking-tight">
                                    {point.title}
                                </h4>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    {point.content}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Action Footer */}
            <div className="bg-slate-900 rounded-[2.5rem] p-12 text-center text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                    <RefreshCw size={120} className="group-hover:rotate-180 transition-transform duration-1000" />
                </div>
                <h4 className="text-2xl font-bold mb-4 relative z-10">Ready to sharpen your skills?</h4>
                <p className="text-slate-400 max-w-md mx-auto mb-8 relative z-10 font-medium">
                    Iterative practice is the key to mastery. Every session improves your confidence by 15% on average.
                </p>
                <button
                    onClick={onReset}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-500 transition-all relative z-10 shadow-xl shadow-purple-900/50"
                >
                    <RefreshCw size={20} />
                    Try Another Session
                </button>
            </div>
        </div>
    );
}
