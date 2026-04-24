"use client";

import { useState } from "react";
import { InterviewSession } from "@/components/features/interview/InterviewSession";
import { InterviewFeedback } from "@/components/features/interview/InterviewFeedback";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Zap } from "lucide-react";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface InterviewClientProps {
    targetRole: string;
    resumeText: string;
}

export function InterviewClient({ targetRole, resumeText }: InterviewClientProps) {
    const [view, setView] = useState<"interview" | "loading" | "feedback">("interview");
    const [feedbackData, setFeedbackData] = useState<any>(null);

    const handleInterviewComplete = async (history: Message[]) => {
        setView("loading");

        try {
            const response = await fetch("http://localhost:8001/interview/feedback", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: history,
                    target_role: targetRole
                })
            });

            const data = await response.json();
            if (data.success) {
                setFeedbackData(data);
                setView("feedback");
            }
        } catch (err) {
            console.error("Feedback error:", err);
            setView("interview");
            alert("Failed to generate feedback. Please try again.");
        }
    };

    return (
        <AnimatePresence mode="wait">
            {view === "interview" && (
                <motion.div
                    key="interview"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                >
                    <InterviewSession
                        targetRole={targetRole}
                        resumeText={resumeText}
                        onComplete={handleInterviewComplete}
                    />
                </motion.div>
            )}

            {view === "loading" && (
                <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-40 space-y-6"
                >
                    <div className="relative">
                        <Loader2 className="w-16 h-16 text-purple-600 animate-spin" />
                        <Zap className="absolute inset-0 m-auto text-purple-400 w-6 h-6 animate-pulse" />
                    </div>
                    <div className="text-center">
                        <h3 className="text-2xl font-bold text-slate-900">Analyzing Your Performance</h3>
                        <p className="text-slate-500">Sage AI is reviewing your transcript and scoring your indicators...</p>
                    </div>
                </motion.div>
            )}

            {view === "feedback" && feedbackData && (
                <motion.div
                    key="feedback"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                >
                    <InterviewFeedback
                        data={feedbackData}
                        onReset={() => setView("interview")}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
