import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { FileText, Upload, CheckCircle2, AlertCircle, TrendingUp, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default async function ResumePage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/auth/signin");
    }

    const [userData] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id));

    const resumeUploaded = userData?.resumeUploaded === 1;
    const atsScore = userData?.atsScore || 0;
    const atsBreakdown = (userData?.atsBreakdown as any) || null;
    const parsedData = (userData?.resumeParsedData as any) || null;

    if (!resumeUploaded) {
        return (
            <div className="p-8 max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 mb-4">Resume Analysis</h1>
                <div className="bg-sky-50 border border-sky-200 rounded-3xl p-12 text-center">
                    <Upload className="w-16 h-16 text-sky-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-slate-900 mb-2">No Resume Uploaded</h2>
                    <p className="text-slate-600 mb-6">
                        Upload your resume to get ATS score analysis and career recommendations.
                    </p>
                    <Link
                        href="/profile"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                    >
                        Upload Resume
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 pb-20">
            <header>
                <h1 className="text-4xl font-bold text-slate-900 mb-2">Resume Analysis</h1>
                <p className="text-slate-600 text-lg">
                    Your resume has been analyzed. Here's your ATS score and breakdown.
                </p>
            </header>

            {/* ATS Score Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">ATS Score</h2>
                            <p className="text-slate-300">Applicant Tracking System Compatibility</p>
                        </div>
                        <Link
                            href="/profile"
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-semibold text-sm transition-all border border-white/20"
                        >
                            Re-upload Resume
                        </Link>
                    </div>
                    <div className="flex items-end gap-12">
                        <div>
                            <div className="text-8xl font-bold bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
                                {atsScore}
                            </div>
                            <div className="text-2xl text-slate-400 font-medium">out of 100</div>
                        </div>
                        <div className="flex-1 grid grid-cols-3 gap-6 pb-4">
                            <ScoreComponent
                                label="Skill Match"
                                score={atsBreakdown?.skillMatch || 0}
                                max={50}
                                color="sky"
                            />
                            <ScoreComponent
                                label="Keyword Match"
                                score={atsBreakdown?.keywordMatch || 0}
                                max={30}
                                color="purple"
                            />
                            <ScoreComponent
                                label="Completeness"
                                score={atsBreakdown?.completeness || 0}
                                max={20}
                                color="emerald"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Score Breakdown */}
            {atsBreakdown && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-3xl border border-slate-200 p-8">
                        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                            Matched Skills ({atsBreakdown.details?.matchedSkills?.length || 0})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {atsBreakdown.details?.matchedSkills?.map((skill: string, i: number) => (
                                <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-3xl border border-slate-200 p-8">
                        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <AlertCircle className="w-6 h-6 text-red-600" />
                            Missing Skills ({atsBreakdown.details?.missingSkills?.length || 0})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {atsBreakdown.details?.missingSkills?.map((skill: string, i: number) => (
                                <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-100">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Parsed Resume Data */}
            {parsedData && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-3xl border border-slate-200 p-8">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Skills Detected ({parsedData.skills?.length || 0})</h3>
                        <div className="flex flex-wrap gap-2">
                            {parsedData.skills?.slice(0, 15).map((skill: string, i: number) => (
                                <span key={i} className="px-3 py-1 bg-sky-50 text-sky-700 rounded-lg text-xs font-medium">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-3xl border border-slate-200 p-8">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Experience</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                <span className="font-semibold text-slate-700">Years:</span>
                                <span className="text-slate-600">{parsedData.experienceYears || 0} years</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-purple-500" />
                                <span className="font-semibold text-slate-700">Education:</span>
                                <span className="text-slate-600">
                                    {parsedData.educationLevel === 3 ? "PhD" :
                                        parsedData.educationLevel === 2 ? "Master's" :
                                            parsedData.educationLevel === 1 ? "Bachelor's" : "None"}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span className="font-semibold text-slate-700">Positions:</span>
                                <span className="text-slate-600">{parsedData.experience?.length || 0} roles</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-sky-50 border border-sky-100 rounded-3xl p-8">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-sky-600" />
                    How to Improve Your ATS Score
                </h3>
                <ul className="space-y-3 text-slate-700">
                    <li className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-sky-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-sky-700">1</span>
                        </div>
                        <span>Add missing skills from your target career to your resume</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-sky-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-sky-700">2</span>
                        </div>
                        <span>Include relevant keywords in your experience descriptions</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-sky-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-sky-700">3</span>
                        </div>
                        <span>Ensure all sections (education, skills, experience) are complete</span>
                    </li>
                </ul>
            </div>
        </div>
    );
}

function ScoreComponent({ label, score, max, color }: { label: string; score: number; max: number; color: string }) {
    const percentage = (score / max) * 100;
    const colorClasses = {
        sky: "bg-sky-500",
        purple: "bg-purple-500",
        emerald: "bg-emerald-500",
    }[color] || "bg-slate-500";

    return (
        <div>
            <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-medium text-slate-300">{label}</span>
                <span className="text-lg font-bold text-white">{Math.round(score)}/{max}</span>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div
                    className={cn("h-full rounded-full transition-all duration-1000", colorClasses)}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}
