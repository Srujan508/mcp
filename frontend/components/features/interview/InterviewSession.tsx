"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Play, Square, Loader2, MessageSquare, Volume2, ShieldCheck, Zap, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface InterviewSessionProps {
    targetRole: string;
    resumeText?: string;
    onComplete: (history: Message[]) => void;
}

export function InterviewSession({ targetRole, resumeText, onComplete }: InterviewSessionProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isStarted, setIsStarted] = useState(false);
    const [audioLevel, setAudioLevel] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    // Start symbols the beginning of the interview
    const startInterview = async () => {
        setIsStarted(true);
        setIsProcessing(true);
        try {
            const response = await fetch("http://localhost:8001/interview/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: [{ role: "user", content: "START" }],
                    target_role: targetRole,
                    resume_context: resumeText || ""
                })
            });
            const data = await response.json();
            if (data.success) {
                const aiMsg: Message = { role: "assistant", content: data.text };
                setMessages([aiMsg]);
                speak(data.text);
            } else {
                setMessages([{ role: "assistant", content: "I'm having trouble connecting to the interview brain. Please refresh or try again later." }]);
            }
        } catch (err) {
            console.error("Start error:", err);
            setMessages([{ role: "assistant", content: "Connection error. Please ensure the backend is running." }]);
        } finally {
            setIsProcessing(false);
        }
    };

    // Text to Speech with improved reliability
    const speak = (text: string) => {
        if (!window.speechSynthesis) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        const setVoice = () => {
            // Find a professional sounding English voice
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Samantha") || v.lang.startsWith("en-"));
            if (preferredVoice) utterance.voice = preferredVoice;

            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            window.speechSynthesis.speak(utterance);
        };

        if (window.speechSynthesis.getVoices().length > 0) {
            setVoice();
        } else {
            window.speechSynthesis.onvoiceschanged = setVoice;
        }
    };

    // Microphone logic
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            // Audio Visualization setup
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 256;
            source.connect(analyserRef.current);

            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            const updateLevel = () => {
                if (analyserRef.current) {
                    analyserRef.current.getByteFrequencyData(dataArray);
                    const average = dataArray.reduce((p, c) => p + c, 0) / dataArray.length;
                    setAudioLevel(average);
                    animationFrameRef.current = requestAnimationFrame(updateLevel);
                }
            };
            updateLevel();

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
                processAudio(audioBlob);
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Mic error:", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
            setIsRecording(false);
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            setAudioLevel(0);
        }
    };

    const processAudio = async (blob: Blob) => {
        setIsProcessing(true);
        try {
            // 1. Transcribe
            const formData = new FormData();
            formData.append("file", blob, "audio.wav");

            const transRes = await fetch("http://localhost:8001/interview/transcribe", {
                method: "POST",
                body: formData
            });
            const transData = await transRes.json();

            if (!transData.success || !transData.text.trim()) {
                setIsProcessing(false);
                return;
            }

            const userMsg: Message = { role: "user", content: transData.text };

            // Use functional update to ensure we have the latest messages
            let updatedMessages: Message[] = [];
            setMessages(prev => {
                updatedMessages = [...prev, userMsg];
                return updatedMessages;
            });

            // 2. Get AI Response
            const chatRes = await fetch("http://localhost:8001/interview/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: updatedMessages.length > 0 ? updatedMessages : [...messages, userMsg],
                    target_role: targetRole,
                    resume_context: resumeText || ""
                })
            });
            const chatData = await chatRes.json();

            if (chatData.success) {
                const aiMsg: Message = { role: "assistant", content: chatData.text };
                setMessages(prev => [...prev, aiMsg]);
                speak(chatData.text);
            } else {
                setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I lost my train of thought. Could you repeat that?" }]);
            }
        } catch (err) {
            console.error("Process error:", err);
            setMessages(prev => [...prev, { role: "assistant", content: "Technical error. Please check your connection." }]);
        } finally {
            setIsProcessing(false);
        }
    };

    const lastAiMessage = [...messages].reverse().find(m => m.role === "assistant")?.content;

    if (!isStarted) {
        return (
            <div className="max-w-xl mx-auto text-center py-20 px-8">
                <div className="w-24 h-24 bg-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-pulse">
                    <ShieldCheck className="text-purple-600 w-12 h-12" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Ready for your Mock Interview?</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">
                    I will act as a senior recruiter for <span className="text-purple-600 font-bold">{targetRole}</span>.
                    The session will cover introductions, technical skills, and behavioral questions.
                </p>
                <div className="space-y-4">
                    <button
                        onClick={startInterview}
                        className="w-full py-4 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-purple-200"
                    >
                        <Zap size={20} className="fill-white" />
                        Start AI Interview Session
                    </button>
                    <p className="text-xs text-slate-400">Ensure your speakers are ON and microphone is enabled.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Visualizer Column */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="bg-slate-950 rounded-[3rem] p-12 text-center relative overflow-hidden shadow-2xl min-h-[600px] flex flex-col items-center justify-center">
                        <div className="absolute inset-0 opacity-20 pointer-events-none">
                            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/30 via-transparent to-transparent" />
                        </div>

                        <div className="relative z-10 flex flex-col items-center w-full">
                            <div className="flex items-center gap-2 mb-8 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                <span className="text-purple-400 text-[10px] font-bold uppercase tracking-widest">Aura Performance Sync</span>
                            </div>

                            {/* AI Face Placeholder/Visualizer */}
                            <div className="w-48 h-48 relative mb-8">
                                <motion.div
                                    className="absolute inset-0 border-2 border-purple-500/20 rounded-full"
                                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                                    transition={{ duration: 3, repeat: Infinity }}
                                />
                                <div className="absolute inset-4 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-full flex items-center justify-center shadow-inner overflow-hidden border border-white/10">
                                    <AnimatePresence mode="wait">
                                        {isProcessing ? (
                                            <motion.div
                                                key="processing"
                                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            >
                                                <Loader2 className="w-16 h-16 text-white animate-spin" />
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="static"
                                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            >
                                                <div className="flex gap-2 items-end h-12">
                                                    {[...Array(5)].map((_, i) => (
                                                        <motion.div
                                                            key={i}
                                                            className="w-2 bg-white rounded-full"
                                                            animate={{
                                                                height: isRecording ? [20, 48, 12, 40, 20] : [20, 25, 20]
                                                            }}
                                                            transition={{
                                                                duration: 0.6,
                                                                repeat: Infinity,
                                                                delay: i * 0.1,
                                                                ease: "easeInOut"
                                                            }}
                                                            style={{ height: 20 }}
                                                        />
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            <motion.div
                                className="bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10 mb-8 max-w-md w-full"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                key={lastAiMessage}
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <Volume2 size={14} className="text-purple-400" />
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Question Preview</span>
                                </div>
                                <p className="text-white text-lg font-medium leading-relaxed italic">
                                    {lastAiMessage ? `"${lastAiMessage}"` : "Waiting for interface calibration..."}
                                </p>
                            </motion.div>

                            <div className="flex flex-col items-center gap-6">
                                <button
                                    onMouseDown={startRecording}
                                    onMouseUp={stopRecording}
                                    onTouchStart={startRecording}
                                    onTouchEnd={stopRecording}
                                    disabled={isProcessing}
                                    className={cn(
                                        "w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl relative group",
                                        isRecording ? "bg-red-500 scale-110 shadow-red-500/50" : "bg-purple-600 hover:bg-purple-500 shadow-purple-500/50",
                                        isProcessing && "opacity-50 cursor-not-allowed"
                                    )}
                                >
                                    {isRecording && (
                                        <motion.div
                                            className="absolute -inset-4 bg-red-400/20 rounded-full"
                                            animate={{ scale: [1, 1.4, 1] }}
                                            transition={{ duration: 1.5, repeat: Infinity }}
                                        />
                                    )}
                                    {isRecording ? <MicOff size={40} className="text-white" /> : <Mic size={40} className="text-white" />}
                                </button>

                                <div className="flex gap-4">
                                    <button
                                        onClick={() => speak(lastAiMessage || "")}
                                        className="p-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all"
                                        title="Repeat Question"
                                    >
                                        <Play size={18} />
                                    </button>
                                    <button
                                        onClick={() => onComplete(messages)}
                                        className="px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 transition-all text-sm"
                                    >
                                        Finish Interview
                                    </button>
                                </div>
                            </div>
                            <p className="mt-8 text-slate-500 text-xs font-bold uppercase tracking-widest">
                                {isRecording ? "Listening... Release to send response" : "Hold button to answer"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Transcript Column - "Beside" visually */}
                <div className="lg:col-span-5 h-[600px] flex flex-col">
                    <div className="bg-white border border-slate-100 rounded-[3rem] p-8 flex flex-col h-full shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <MessageSquare size={16} className="text-purple-600" />
                                Interview Protocol
                            </h4>
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">TURN {messages.length}</span>
                        </div>

                        <div className="flex-1 space-y-6 overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-slate-200">
                            <AnimatePresence initial={false}>
                                {messages.slice().reverse().map((msg, i) => (
                                    <motion.div
                                        key={messages.length - i}
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className={cn(
                                            "flex gap-4 p-5 rounded-3xl",
                                            msg.role === "assistant" ? "bg-slate-50 mr-8" : "bg-purple-50 ml-8 flex-row-reverse"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                                            msg.role === "assistant" ? "bg-purple-600 text-white" : "bg-slate-900 text-white"
                                        )}>
                                            {msg.role === "assistant" ? <Zap size={18} /> : <User size={18} />}
                                        </div>
                                        <div className={cn("space-y-1", msg.role === "user" ? "text-right" : "text-left")}>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                {msg.role === "assistant" ? "AI Recruiter" : "Candidate Response"}
                                            </p>
                                            <p className="text-slate-700 text-sm leading-relaxed font-medium">
                                                {msg.content}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {messages.length === 0 && (
                                <div className="h-full flex flex-col items-center justify-center opacity-30">
                                    <MessageSquare size={48} className="mb-4" />
                                    <p className="text-sm font-bold uppercase tracking-widest">Transcript Standby</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
