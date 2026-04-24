"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, TrendingUp, Sparkles, Target } from "lucide-react";

export function WhatIfSim() {
    const [years, setYears] = useState(2);
    const [skillFocus, setSkillFocus] = useState("AI/ML");
    const roles = [
        "Frontend", "Backend", "Full Stack", "DevOps", "Data Science",
        "AI/ML", "Mobile", "Game Dev", "Cloud", "Cybersecurity",
        "UI/UX", "Product Mgr", "QA Eng", "Data Eng", "Blockchain",
        "SysAdmin", "Research", "SRE", "Biz Analyst", "Solutions Arch"
    ];

    // Simple projection logic
    const baseSalary = 120000;
    const yearMultiplier = 1 + (years * 0.15);
    const skillMultiplier = skillFocus === "AI/ML" ? 1.4 : skillFocus === "Cloud" ? 1.25 : 1.1;
    const projectedSalary = Math.round(baseSalary * yearMultiplier * skillMultiplier);
    const projectedLevel = Math.min(10, 3 + years + (skillFocus === "AI/ML" ? 1 : 0));

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-10">
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                        <label className="text-sm font-bold text-slate-400 uppercase tracking-widest block mb-4">Time Horizon: {years} Years</label>
                        <input
                            type="range"
                            min="1" max="10"
                            value={years}
                            onChange={(e) => setYears(parseInt(e.target.value))}
                            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider">
                            <span>Now</span>
                            <span>2y</span>
                            <span>5y</span>
                            <span>10y</span>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-bold text-slate-400 uppercase tracking-widest block mb-4">Specialization Focus</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar p-1">
                            {roles.map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setSkillFocus(s)}
                                    className={`py-3 px-2 rounded-xl text-[10px] font-bold transition-all border whitespace-nowrap ${skillFocus === s
                                        ? "bg-sky-500 border-sky-400 text-white shadow-lg shadow-sky-900/40"
                                        : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500"
                                        }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-slate-950 p-8 rounded-[3rem] border border-white/5 relative overflow-hidden shadow-2xl flex flex-col justify-between">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                    <div className="relative z-10">
                        <h4 className="text-sky-400 font-bold text-xs uppercase tracking-widest mb-10 flex items-center gap-2">
                            <TrendingUp size={14} />
                            Strategic Projection
                        </h4>

                        <div className="space-y-8">
                            <div>
                                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Projected Market Value</p>
                                <div className="text-5xl font-bold text-white tracking-tighter">
                                    ${projectedSalary.toLocaleString('en-US')}
                                    <span className="text-emerald-400 text-sm ml-3 font-bold bg-emerald-400/10 px-2 py-1 rounded-lg">+{Math.round((projectedSalary / baseSalary - 1) * 100)}%</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1 p-5 rounded-2xl bg-white/5 border border-white/10 text-left">
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Architecture Level</p>
                                    <p className="text-2xl font-bold text-white">Lvl {projectedLevel}</p>
                                </div>
                                <div className="flex-1 p-5 rounded-2xl bg-white/5 border border-white/10 text-left">
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Ecosystem Match</p>
                                    <p className="text-2xl font-bold text-white">94%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 mt-10 pt-8 border-t border-white/5">
                        <div className="flex items-start gap-4">
                            <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                                <Sparkles size={18} />
                            </div>
                            <p className="text-sm text-slate-400 leading-relaxed font-medium italic">
                                "Prioritizing <span className="text-sky-400 font-bold">{skillFocus}</span> mastery over <span className="text-white font-bold">{years} years</span> establishes a high-tier competitive moat."
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
