"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Linkedin, Upload, CheckCircle, FileText, Download, User, Settings, Shield, Sparkles, Zap, CloudUpload, Eye, EyeOff, CheckCircle2, Smartphone, Trophy, Target, Network } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { parseResumeAndSeed } from "./actions";

export default function ProfilePage() {
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [redactionEnabled, setRedactionEnabled] = useState(true);
    const [isImporting, setIsImporting] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const simulateImport = async (type: string) => {
        setIsImporting(type);
        const toastId = toast.loading(`Connecting to ${type}...`);

        // Dynamic wait based on type
        await new Promise(r => setTimeout(r, 2500));

        toast.dismiss(toastId);
        toast.success(`Successfully imported architectural data from ${type}!`);
        setIsImporting(null);
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("resume", file);

        try {
            await parseResumeAndSeed(formData);
            toast.success("Resume parsed successfully! Your dashboard has been updated.");
        } catch (error) {
            toast.error("Failed to parse resume. Please try again.");
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-12 pb-20">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Profile Hub</h1>
                    <p className="text-slate-500 max-w-lg">Manage your identity and professional data assets.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept=".pdf,.docx,.json"
                        onChange={handleUpload}
                    />
                    <motion.div
                        className={cn(
                            "relative w-full aspect-square md:aspect-[4/3] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-300 overflow-hidden group",
                            isDragging ? "border-sky-500 bg-sky-50/50 shadow-lg shadow-sky-100 ring-4 ring-sky-100/50" : "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/50",
                            isUploading && "opacity-50 pointer-events-none"
                        )}
                        onMouseEnter={() => setIsDragging(true)}
                        onMouseLeave={() => setIsDragging(false)}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <motion.div
                            initial={{ scale: 1 }}
                            animate={{ scale: isDragging ? 1.1 : 1 }}
                            className={cn("w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors duration-300", isDragging ? "bg-sky-100" : "bg-slate-100")}
                        >
                            {isUploading ? (
                                <Sparkles className="w-8 h-8 text-sky-600 animate-spin" />
                            ) : (
                                <CloudUpload className={cn("w-8 h-8 transition-colors duration-300", isDragging ? "text-sky-600" : "text-slate-400")} />
                            )}
                        </motion.div>

                        <h3 className="text-xl font-bold text-slate-900 relative z-10">
                            {isUploading ? "Forging your profile..." : "Drop your Resume here"}
                        </h3>
                        <p className="text-slate-400 mt-2 text-sm relative z-10">
                            {isUploading ? "Sage AI is analyzing your architectural depth" : "PDF, DOCX, or JSON (Max 5MB)"}
                        </p>

                        {!isUploading && (
                            <div className="mt-8 flex gap-3 relative z-10">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-md shadow-slate-900/10"
                                >
                                    Browse Files
                                </motion.button>
                            </div>
                        )}

                        {/* Background Animation pattern */}
                        {isDragging && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.1] pointer-events-none"
                            />
                        )}
                    </motion.div>

                    {/* No Resume? Create one here */}
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl border border-indigo-500/50 group">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <FileText size={120} />
                        </div>

                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4 border border-white/20">
                                <Sparkles className="w-6 h-6 text-yellow-300" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Don't have a resume?</h3>
                            <p className="text-indigo-100 mb-6 max-w-sm">
                                Create a professional, ATS-optimized resume in minutes with our AI-powered builder.
                            </p>

                            <a
                                href="https://careerzenith.ai/login?returnUrl=/dashboard"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-indigo-700 font-bold rounded-xl hover:bg-indigo-50 transition-all shadow-lg group-hover:scale-105"
                            >
                                <Zap size={18} className="fill-indigo-700" />
                                Create Resume Now
                            </a>
                        </div>
                    </div>
                </div>

                {/* Import Options */}
                <div className="space-y-6">
                    {/* Data Stats Section */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-6 rounded-[2rem] bg-slate-900 text-white shadow-xl flex flex-col justify-between aspect-square">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <Trophy className="text-yellow-400" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current XP</p>
                                <p className="text-3xl font-bold">14,200</p>
                            </div>
                        </div>
                        <div className="p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm flex flex-col justify-between aspect-square">
                            <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center">
                                <Target className="text-sky-600" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Architecture Lvl</p>
                                <p className="text-3xl font-bold text-slate-900">04</p>
                            </div>
                        </div>
                        <div className="p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm flex flex-col justify-between aspect-square">
                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                <Network className="text-indigo-600" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Skill Orbs</p>
                                <p className="text-3xl font-bold text-slate-900">28</p>
                            </div>
                        </div>
                        <div className="p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm flex flex-col justify-between aspect-square">
                            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                                <CheckCircle2 className="text-emerald-600" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Match Score</p>
                                <p className="text-3xl font-bold text-slate-900">82%</p>
                            </div>
                        </div>
                    </div>

                    {/* Privacy Toggle */}
                    <div className="bg-white rounded-3xl border border-border p-6 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={cn("p-2 rounded-lg transition-colors", redactionEnabled ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400")}>
                                {redactionEnabled ? <EyeOff size={20} /> : <Eye size={20} />}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">Data Redaction</h3>
                                <p className="text-xs text-slate-500">Hide phone & address from AI</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setRedactionEnabled(!redactionEnabled)}
                            className={cn(
                                "w-12 h-7 rounded-full p-1 transition-colors relative",
                                redactionEnabled ? "bg-emerald-500" : "bg-slate-200"
                            )}
                        >
                            <motion.div
                                animate={{ x: redactionEnabled ? 20 : 0 }}
                                className="w-5 h-5 bg-white rounded-full shadow-sm"
                            />
                        </button>
                    </div>
                </div>
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,text/plain,application/pdf"
                onChange={handleUpload}
                className="hidden"
            />
        </div>
    )
}
