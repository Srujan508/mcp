"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { Compass, Briefcase, Zap, Info, TrendingUp, DollarSign, Target, ChevronRight, Loader2, Maximize2, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

interface CareerNode {
    id: string;
    x: number;
    y: number;
    label: string;
    type: 'tech' | 'mgmt';
    salary: string;
    demand: string;
    skills: string[];
}

interface CareerEdge {
    from_node: string;
    to_node: string;
    color: string;
    dashed?: boolean;
}

interface CareerMapClientProps {
    targetRole: string;
    currentLevel?: string;
}

export function CareerMapClient({ targetRole, currentLevel = "Junior" }: CareerMapClientProps) {
    const [nodes, setNodes] = useState<CareerNode[]>([]);
    const [edges, setEdges] = useState<CareerEdge[]>([]);
    const [summary, setSummary] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'all' | 'tech' | 'mgmt'>('all');

    const dragControls = useDragControls();

    useEffect(() => {
        async function fetchMap() {
            setLoading(true);
            try {
                const response = await fetch("http://localhost:8001/generate-career-map", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ target_role: targetRole, current_level: currentLevel })
                });
                const data = await response.json();
                if (data.success) {
                    setNodes(data.nodes);
                    setEdges(data.edges);
                    setSummary(data.summary);
                    // Default selection to the first node
                    if (data.nodes.length > 0) setSelectedNode(data.nodes[0].id);
                }
            } catch (err) {
                console.error("Map fetch error:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchMap();
    }, [targetRole, currentLevel]);

    const activeNodeData = nodes.find(n => n.id === selectedNode);

    if (loading) {
        return (
            <div className="w-full h-[700px] flex flex-col items-center justify-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <div className="relative mb-6">
                    <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                    <Compass className="absolute inset-0 m-auto text-indigo-400 w-6 h-6 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Calculating Career Trajectory</h3>
                <p className="text-slate-500">Mapping professional growth lines for {targetRole}...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header Controls */}
            <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
                    <button
                        onClick={() => setViewMode('all')}
                        className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all", viewMode === 'all' ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50")}
                    >
                        Combined View
                    </button>
                    <button
                        onClick={() => setViewMode('tech')}
                        className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all", viewMode === 'tech' ? "bg-sky-600 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50")}
                    >
                        Technical Track
                    </button>
                    <button
                        onClick={() => setViewMode('mgmt')}
                        className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all", viewMode === 'mgmt' ? "bg-indigo-600 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50")}
                    >
                        Management Track
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
                        <TrendingUp size={14} />
                        AI Strategic Forecasting
                    </div>
                </div>
            </div>

            <div className="relative w-full h-[750px] bg-slate-950 rounded-[3.5rem] overflow-hidden shadow-2xl shadow-indigo-900/40 group border-4 border-slate-900">
                {/* Background Grid */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10 pointer-events-none" />

                <TransformWrapper
                    initialScale={1}
                    minScale={0.5}
                    maxScale={2}
                    centerOnInit={true}
                >
                    {({ zoomIn, zoomOut, resetTransform }) => (
                        <>
                            <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
                                <button onClick={() => zoomIn()} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl backdrop-blur-md border border-white/10 transition-colors shadow-xl"><Maximize2 size={18} /></button>
                                <button onClick={() => resetTransform()} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl backdrop-blur-md border border-white/10 transition-colors shadow-xl"><Compass size={18} /></button>
                            </div>

                            <TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full">
                                <svg className="w-[1240px] h-[800px]" viewBox="0 0 1200 800">
                                    <defs>
                                        <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
                                            <feGaussianBlur stdDeviation="15" result="blur" />
                                            <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                        </filter>
                                    </defs>

                                    {/* Render Edges (Lines) */}
                                    <g className="edges">
                                        {edges.map((edge, i) => {
                                            const from = nodes.find(n => n.id === edge.from_node);
                                            const to = nodes.find(n => n.id === edge.to_node);
                                            if (!from || !to) return null;

                                            if (viewMode === 'tech' && from.type === 'mgmt' && to.type === 'mgmt') return null;
                                            if (viewMode === 'mgmt' && from.type === 'tech' && to.type === 'tech') return null;

                                            return (
                                                <motion.line
                                                    key={i}
                                                    x1={from.x} y1={from.y}
                                                    x2={to.x} y2={to.y}
                                                    stroke={edge.color}
                                                    strokeWidth="6"
                                                    strokeLinecap="round"
                                                    strokeDasharray={edge.dashed ? "10 10" : "none"}
                                                    initial={{ pathLength: 0, opacity: 0 }}
                                                    animate={{ pathLength: 1, opacity: 0.6 }}
                                                    transition={{ duration: 2, delay: 0.5 }}
                                                />
                                            );
                                        })}
                                    </g>

                                    {/* Render Nodes (Stations) */}
                                    <g className="nodes">
                                        {nodes.map((node, i) => {
                                            if (viewMode === 'tech' && node.type === 'mgmt') return null;
                                            if (viewMode === 'mgmt' && node.type === 'tech' && !['mid', 'senior'].includes(node.id)) return null;

                                            const isSelected = selectedNode === node.id;
                                            const color = node.type === 'tech' ? '#0ea5e9' : '#6366f1';

                                            return (
                                                <g
                                                    key={node.id}
                                                    className="cursor-pointer"
                                                    onClick={() => setSelectedNode(node.id)}
                                                >
                                                    {isSelected && (
                                                        <motion.circle
                                                            cx={node.x} cy={node.y} r="35"
                                                            fill={color}
                                                            initial={{ scale: 0, opacity: 0 }}
                                                            animate={{ scale: 1, opacity: 0.2 }}
                                                            className="pointer-events-none"
                                                        />
                                                    )}

                                                    <motion.circle
                                                        cx={node.x} cy={node.y} r="18"
                                                        fill="white"
                                                        stroke={color}
                                                        strokeWidth="4"
                                                        initial={{ scale: 0 }}
                                                        animate={{
                                                            scale: isSelected ? 1.3 : 1,
                                                            strokeWidth: isSelected ? 6 : 4
                                                        }}
                                                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                                    />

                                                    {node.id === nodes[0].id && (
                                                        <g transform={`translate(${node.x}, ${node.y - 45})`}>
                                                            <motion.circle r="12" fill={color} opacity="0.3" animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                                                            <circle r="4" fill="white" />
                                                            <foreignObject x="-20" y="-12" width="40" height="20">
                                                                <div className="bg-white text-slate-900 text-[8px] font-bold rounded-full text-center shadow-lg border border-slate-100">YOU</div>
                                                            </foreignObject>
                                                        </g>
                                                    )}

                                                    <text
                                                        x={node.x} y={node.y + 45}
                                                        textAnchor="middle"
                                                        className={cn(
                                                            "text-[10px] font-black uppercase tracking-widest pointer-events-none transition-all outline-none",
                                                            isSelected ? "fill-white" : "fill-slate-500"
                                                        )}
                                                    >
                                                        {node.label}
                                                    </text>
                                                </g>
                                            );
                                        })}
                                    </g>
                                </svg>
                            </TransformComponent>
                        </>
                    )}
                </TransformWrapper>

                {/* Floating Map Label */}
                <div className="absolute bottom-8 left-8 flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-white text-xs font-bold uppercase tracking-widest">{summary}</span>
                </div>

                {/* Info Panel Overlay */}
                <AnimatePresence>
                    {activeNodeData && (
                        <motion.div
                            drag
                            dragControls={dragControls}
                            dragListener={false}
                            dragMomentum={false}
                            initial={{ opacity: 0, x: 20, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 20, scale: 0.95 }}
                            className="absolute top-10 right-10 w-96 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 hidden lg:block overflow-y-auto cursor-default"
                            style={{
                                resize: 'both',
                                minWidth: '320px',
                                minHeight: '400px',
                                maxHeight: '680px',
                                zIndex: 100
                            }}
                        >
                            {/* Draggable Header */}
                            <div
                                onPointerDown={(e) => dragControls.start(e)}
                                className={cn(
                                    "p-8 text-white relative cursor-grab active:cursor-grabbing select-none",
                                    activeNodeData.type === 'tech' ? "bg-sky-600" : "bg-indigo-600"
                                )}
                            >
                                <div className="absolute top-4 right-8 flex gap-1 opacity-40">
                                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                </div>
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Layers size={80} />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 mb-2 text-sky-100 text-[10px] font-bold uppercase tracking-[0.2em]">
                                        Professional Station
                                    </div>
                                    <h3 className="text-3xl font-bold tracking-tight">{activeNodeData.label}</h3>
                                </div>
                            </div>

                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase">
                                            <DollarSign size={12} />
                                            Typical Salary
                                        </div>
                                        <p className="text-slate-900 font-bold">{activeNodeData.salary}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase">
                                            <TrendingUp size={12} />
                                            Market Demand
                                        </div>
                                        <p className="text-emerald-600 font-bold">{activeNodeData.demand}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Core Skillset</h4>
                                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">REQUIRED</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {activeNodeData.skills.map((skill, si) => (
                                            <span
                                                key={si}
                                                className="px-4 py-2 bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-100 flex items-center gap-2"
                                            >
                                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Resize Handle Indicator */}
                            <div className="absolute bottom-1 right-1 w-4 h-4 cursor-nwse-resize opacity-20 hover:opacity-100 transition-opacity">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <line x1="20" y1="20" x2="4" y2="4" />
                                    <line x1="20" y1="12" x2="12" y2="20" />
                                </svg>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-8 flex items-start gap-6">
                <div className="p-3 bg-white rounded-2xl shadow-sm border border-indigo-50 text-indigo-600">
                    <Info size={24} />
                </div>
                <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 italic">Strategic Navigator Tip</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">
                        The <span className="text-sky-600 font-bold underline">Technical Track</span> focuses on architectural depth and individual contribution,
                        whereas the <span className="text-indigo-600 font-bold underline">Management Track</span> (branching at Mid/Senior levels) prioritizes leadership and strategy.
                        Sage AI calculates these paths based on global industry standards for {targetRole}.
                    </p>
                </div>
            </div>
        </div>
    );
}
