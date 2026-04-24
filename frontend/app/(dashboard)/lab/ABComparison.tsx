"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, BarChart3, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrackData {
    title: string;
    salaryPrefix: string;
    growth: string;
    workLife: string;
    automationRisk: string;
    description: string;
    skills: string[];
}

const tracks: Record<string, TrackData> = {
    ic: {
        title: "Individual Contributor",
        salaryPrefix: "$140k - $220k",
        growth: "Deep Technical Mastery",
        workLife: "High (Focus Time)",
        automationRisk: "Low (Creative/Architectural)",
        description: "Focus on architectural depth, complex problem solving, and building robust systems.",
        skills: ["System Design", "Cloud Architecture", "Applied AI", "Performance Tuning"]
    },
    mgmt: {
        title: "Engineering Manager",
        salaryPrefix: "$160k - $250k",
        growth: "Strategic Leadership",
        workLife: "Moderate (Meeting Heavy)",
        automationRisk: "Low (People/Strategy)",
        description: "Focus on team delivery, people growth, roadmapping, and cross-functional strategy.",
        skills: ["Team Leadership", "Product Strategy", "Conflict Resolution", "Hiring"]
    }
};

export function ABComparison() {
    const [selected, setSelected] = useState<"ic" | "mgmt">("ic");

    const activeTrack = tracks[selected];

    return (
        <div className="space-y-6">
            <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl border border-slate-200">
                <button
                    onClick={() => setSelected("ic")}
                    className={cn(
                        "flex-1 py-3 rounded-xl text-xs font-bold transition-all",
                        selected === "ic" ? "bg-white text-sky-600 shadow-sm" : "text-slate-500 hover:bg-white/50"
                    )}
                >
                    Technical Track
                </button>
                <button
                    onClick={() => setSelected("mgmt")}
                    className={cn(
                        "flex-1 py-3 rounded-xl text-xs font-bold transition-all",
                        selected === "mgmt" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:bg-white/50"
                    )}
                >
                    Management Track
                </button>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={selected}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                >
                    <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-200 space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-bold text-slate-900">{activeTrack.title}</h4>
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                <Zap size={10} className="fill-emerald-700" />
                                Elite Path
                            </div>
                        </div>
                        <p className="text-sm text-slate-500 leading-relaxed font-medium">
                            {activeTrack.description}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <MetricCard
                            label="Value Potential"
                            value={activeTrack.salaryPrefix}
                            icon={<BarChart3 size={14} />}
                            color="text-sky-600"
                            bg="bg-sky-50"
                        />
                        <MetricCard
                            label="Autonomy Score"
                            value={activeTrack.workLife}
                            icon={<ShieldCheck size={14} />}
                            color="text-indigo-600"
                            bg="bg-indigo-50"
                        />
                    </div>

                    <div className="p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm space-y-4">
                        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Priority Skill Focus</h5>
                        <div className="flex flex-wrap gap-2">
                            {activeTrack.skills.map((skill) => (
                                <span key={skill} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function MetricCard({ label, value, icon, color, bg }: any) {
    return (
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col gap-2">
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-1", bg, color)}>
                {icon}
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
            <p className="text-sm font-black text-slate-900">{value}</p>
        </div>
    );
}
