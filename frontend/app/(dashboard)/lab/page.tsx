"use client";

import { FlaskConical, Beaker, Zap, LayoutDashboard, TrendingUp, Sparkles } from "lucide-react";
import Link from "next/link";
import { WhatIfSim } from "./WhatIfSim";
import { ABComparison } from "./ABComparison";
import { RiskRewardScouter } from "./RiskRewardScouter";

export default function LabPage() {
    return (
        <div className="p-8 space-y-8 max-w-[1400px] mx-auto fade-in pb-20">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent tracking-tight">Design Lab</h1>
                    <p className="text-muted-foreground mt-2 text-lg font-medium italic underline decoration-sky-300 underline-offset-4">Experimental Career Forge & High-Fidelity Simulations.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-full border border-slate-800 shadow-xl text-[10px] font-bold uppercase tracking-widest">
                    <FlaskConical size={14} className="text-sky-400 animate-pulse" />
                    BETA ACCESS
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
                {/* Main Simulator - Spans 2 columns */}
                <div className="lg:col-span-2 p-10 bg-slate-950 border border-slate-900 rounded-[3rem] shadow-2xl transition-all group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 to-indigo-500" />
                    <div className="flex items-center gap-6 mb-10">
                        <div className="w-16 h-16 bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform border border-sky-500/20">
                            <Zap size={32} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-bold text-white mb-1">Architecture What-If Simulator</h3>
                            <p className="text-slate-400 font-medium">Project your trajectory based on skill acquisition and time.</p>
                        </div>
                    </div>

                    <WhatIfSim />
                </div>

                {/* Risk vs Reward Scouter - Sticky in Sidebar */}
                <div className="lg:col-span-1 p-10 bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
                        <TrendingUp size={120} className="text-sky-400" />
                    </div>
                    <div className="relative z-10 space-y-8">
                        <div>
                            <h3 className="text-2xl font-bold text-white mb-2">Risk vs. Reward Scouter</h3>
                            <p className="text-slate-500 text-sm font-medium">Real-time automation risk vs. growth potential.</p>
                        </div>

                        <RiskRewardScouter />
                    </div>
                </div>

                {/* A/B Branching Tool */}
                <div className="lg:col-span-1 p-10 bg-white border border-slate-100 rounded-[3rem] shadow-xl hover:shadow-2xl transition-all group flex flex-col">
                    <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-8 text-indigo-600 group-hover:scale-110 transition-transform border border-indigo-100 shadow-sm">
                        <Beaker size={32} />
                    </div>
                    <div className="mb-8">
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">A/B Career Branching</h3>
                        <p className="text-slate-500 text-sm font-medium">Compare technical vs. leadership trajectories.</p>
                    </div>

                    <ABComparison />
                </div>

                {/* AI Sage Integration Info */}
                <div className="lg:col-span-2 p-12 bg-white border border-slate-100 rounded-[3rem] shadow-sm flex flex-col md:flex-row items-center justify-between gap-10 overflow-hidden relative">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
                    <div className="relative z-10 max-w-xl">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">AI Sage Experimental Layer</h2>
                        <p className="text-slate-500 mb-8 leading-relaxed font-medium capitalize">
                            "The Lab is where we forge the future. Every simulation brings you closer to your optimal self and Shields your path from disruption."
                        </p>
                        <Link href="/dashboard" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-2 shadow-lg">
                            <LayoutDashboard size={20} />
                            Exit to Command Hub
                        </Link>
                    </div>
                    <div className="relative z-10 hidden md:block">
                        <div className="w-48 h-48 bg-slate-50 rounded-[2.5rem] border-4 border-slate-100 flex items-center justify-center rotate-6 shadow-sm">
                            <Sparkles size={80} className="text-slate-200" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
