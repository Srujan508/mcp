'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface TrendDataPoint {
    month: string;
    demand: number;
}

interface MarketTrendModalProps {
    career: string;
    trend: string;
    data: TrendDataPoint[];
    onClose: () => void;
}

export function MarketTrendModal({ career, trend, data, onClose }: MarketTrendModalProps) {
    // Determine color based on trend
    const getTrendColor = () => {
        switch (trend) {
            case 'Growing':
                return '#10b981'; // green
            case 'Declining':
                return '#ef4444'; // red
            default:
                return '#3b82f6'; // blue
        }
    };

    const getTrendBgColor = () => {
        switch (trend) {
            case 'Growing':
                return 'bg-green-100 text-green-700 border border-green-200';
            case 'Declining':
                return 'bg-red-100 text-red-700 border border-red-200';
            default:
                return 'bg-blue-100 text-blue-700 border border-blue-200';
        }
    };

    const getTrendIcon = () => {
        switch (trend) {
            case 'Growing':
                return '📈';
            case 'Declining':
                return '📉';
            default:
                return '📊';
        }
    };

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
                            6-Month Market Trend Analysis
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-2xl font-light transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Trend Badge */}
                <div className="mb-6">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${getTrendBgColor()}`}>
                        <span>{getTrendIcon()}</span>
                        <span>{trend}</span>
                    </span>
                </div>

                {/* Chart */}
                <div className="bg-slate-50 rounded-2xl p-6 mb-6 border border-slate-200">
                    <ResponsiveContainer width="100%" height={350}>
                        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                            <XAxis
                                dataKey="month"
                                stroke="#64748b"
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis
                                label={{
                                    value: 'Job Demand Index',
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
                            <Line
                                type="monotone"
                                dataKey="demand"
                                stroke={getTrendColor()}
                                strokeWidth={3}
                                dot={{ fill: getTrendColor(), r: 5 }}
                                activeDot={{ r: 7 }}
                                name="Demand Index"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Info */}
                <div className="text-sm text-slate-600 space-y-2">
                    <p>
                        <strong className="text-slate-900">Market Status:</strong> {trend}
                    </p>
                    <p>
                        The Job Demand Index represents the relative demand for {career} positions
                        over the past 6 months based on market analysis.
                    </p>
                    {trend === 'Growing' && (
                        <p className="text-green-600 font-medium">
                            ✓ This career is experiencing strong growth with increasing opportunities.
                        </p>
                    )}
                    {trend === 'Declining' && (
                        <p className="text-red-600 font-medium">
                            ⚠ This career is seeing reduced demand. Consider upskilling or exploring related fields.
                        </p>
                    )}
                    {trend === 'Stable' && (
                        <p className="text-blue-600 font-medium">
                            → This career maintains steady demand with consistent opportunities.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
