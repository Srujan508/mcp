"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, TrendingUp, Cpu, Coins, Search } from "lucide-react";

const roleStats = [
    { role: "Data Scientist", risk: 65, reward: 85, color: "bg-sky-500" },
    { role: "Mobile Dev", risk: 40, reward: 75, color: "bg-indigo-500" },
    { role: "Product Mgr", risk: 20, reward: 90, color: "bg-emerald-500" },
    { role: "DevOps", risk: 35, reward: 80, color: "bg-orange-500" },
    { role: "AI Researcher", risk: 15, reward: 95, color: "bg-purple-500" },
    { role: "Frontend", risk: 50, reward: 70, color: "bg-pink-500" },
];

export function RiskRewardScouter() {
    const [search, setSearch] = useState("");

    const filtered = roleStats.filter(s => s.role.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <Search size={18} className="text-slate-500" />
                <input
                    type="text"
                    placeholder="Search roles for risk analysis..."
                    className="bg-transparent border-none outline-none text-white text-sm w-full font-medium"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 gap-6">
                {filtered.map((stat, i) => (
                    <motion.div
                        key={stat.role}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-6 rounded-[2rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${stat.color} shadow-[0_0_10px_rgba(255,255,255,0.3)]`} />
                                <h4 className="text-lg font-bold text-white tracking-tight">{stat.role}</h4>
                            </div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Growth Matrix v1.0</div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-slate-400 flex items-center gap-1"><Cpu size={10} /> AI Automation Risk</span>
                                    <span className={stat.risk > 50 ? "text-orange-400" : "text-emerald-400"}>{stat.risk}%</span>
                                </div>
                                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stat.risk}%` }}
                                        transition={{ duration: 1, delay: 0.5 }}
                                        className={`h-full ${stat.risk > 50 ? "bg-orange-500" : "bg-emerald-500"}`}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-slate-400 flex items-center gap-1"><Coins size={10} /> Market Reward potential</span>
                                    <span className="text-sky-400">{stat.reward}%</span>
                                </div>
                                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stat.reward}%` }}
                                        transition={{ duration: 1, delay: 0.7 }}
                                        className="h-full bg-sky-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="p-6 rounded-2xl bg-sky-500/5 border border-sky-500/10 flex items-start gap-4">
                <ShieldAlert size={20} className="text-sky-400 shrink-0 mt-1" />
                <p className="text-xs text-slate-400 leading-relaxed italic">
                    "AI Automation Risk profiles are calculated based on routine cognitive load. Roles with high strategic and social complexity remain shielded."
                </p>
            </div>
        </div>
    );
}
