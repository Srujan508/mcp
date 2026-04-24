'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';

interface RiskDataPoint {
    month: string;
    risk: number;
}

interface AIRiskModalProps {
    career: string;
    currentRisk: number;
    data: RiskDataPoint[];
    onClose: () => void;
}

export function AIRiskModal({ career, currentRisk, data, onClose }: AIRiskModalProps) {
    // Determine risk level and color
    const getRiskLevel = () => {
        if (currentRisk <= 30) return { level: 'Low', color: '#10b981', bg: 'bg-emerald-100 text-emerald-700 border border-emerald-200' };
        if (currentRisk <= 60) return { level: 'Medium', color: '#f59e0b', bg: 'bg-yellow-100 text-yellow-700 border border-yellow-200' };
        return { level: 'High', color: '#ef4444', bg: 'bg-red-100 text-red-700 border border-red-200' };
    };

    const riskInfo = getRiskLevel();

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">
                            {career}
                        </h3>
                        <p className="text-sm text-slate-600">
                            AI Automation Risk Analysis
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-2xl font-light transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Risk Badge */}
                <div className="mb-6 flex items-center gap-4">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${riskInfo.bg}`}>
                        <span>⚠️</span>
                        <span>{riskInfo.level} Risk - {currentRisk.toFixed(1)}%</span>
                    </span>
                </div>

                {/* Chart */}
                <div className="bg-slate-50 rounded-2xl p-6 mb-6 border border-slate-200">
                    <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <defs>
                                <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={riskInfo.color} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={riskInfo.color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                            <XAxis
                                dataKey="month"
                                stroke="#64748b"
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis
                                label={{
                                    value: 'AI Automation Risk (%)',
                                    angle: -90,
                                    position: 'insideLeft',
                                    style: { fontSize: '12px', fill: '#64748b' }
                                }}
                                stroke="#64748b"
                                style={{ fontSize: '12px' }}
                                domain={[0, 100]}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'white',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    color: '#0f172a',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                }}
                                labelStyle={{ color: '#0f172a', fontWeight: 600 }}
                            />
                            <Legend />
                            <Area
                                type="monotone"
                                dataKey="risk"
                                stroke={riskInfo.color}
                                strokeWidth={3}
                                fill="url(#riskGradient)"
                                name="Risk Level (%)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Info */}
                <div className="text-sm text-slate-600 space-y-3">
                    <p>
                        <strong className="text-slate-900">Current Risk Level:</strong> {riskInfo.level} ({currentRisk.toFixed(1)}%)
                    </p>
                    <p>
                        The AI Automation Risk represents the likelihood that tasks in {career} positions
                        could be automated by AI technologies over the next 5-10 years.
                    </p>

                    {currentRisk <= 30 && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                            <p className="text-emerald-700 font-medium">
                                ✓ <strong>Low Risk:</strong> This career involves high levels of creativity, complex problem-solving,
                                and human interaction that are difficult to automate.
                            </p>
                        </div>
                    )}

                    {currentRisk > 30 && currentRisk <= 60 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-yellow-700 font-medium">
                                ⚡ <strong>Medium Risk:</strong> Some tasks may be automated, but human expertise remains essential.
                                Focus on developing uniquely human skills like leadership and strategic thinking.
                            </p>
                        </div>
                    )}

                    {currentRisk > 60 && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <p className="text-red-700 font-medium">
                                ⚠️ <strong>High Risk:</strong> Many routine tasks in this field are susceptible to automation.
                                Consider upskilling in AI-resistant areas or transitioning to complementary roles.
                            </p>
                        </div>
                    )}

                    <div className="pt-3 border-t border-slate-200">
                        <p className="text-xs text-slate-500">
                            <strong>Note:</strong> AI risk assessments are estimates based on current technology trends
                            and should be used as one factor in career planning decisions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
