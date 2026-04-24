import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Target, TrendingUp, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { CareerCard } from "./CareerCard";
import { CareerRecommendationsClient } from "./CareerRecommendationsClient";

export default async function CareerRecommendationPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/auth/signin");
    }

    const [userData] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id));

    const careerRecommendations = (userData?.careerRecommendations as any) || [];
    const resumeUploaded = userData?.resumeUploaded === 1;

    if (!resumeUploaded || careerRecommendations.length === 0) {
        return (
            <div className="p-8 max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 mb-4">Career Recommendations</h1>
                <div className="bg-sky-50 border border-sky-200 rounded-3xl p-12 text-center">
                    <Target className="w-16 h-16 text-sky-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Upload Your Resume First</h2>
                    <p className="text-slate-600 mb-6">
                        We need to analyze your resume to provide personalized career recommendations.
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
                <h1 className="text-4xl font-bold text-slate-900 mb-2">Career Recommendations</h1>
                <p className="text-slate-600 text-lg">
                    Based on your resume analysis, here are your top career matches powered by ML.
                </p>
            </header>

            <CareerRecommendationsClient
                recommendations={careerRecommendations}
                userData={{
                    skills: careerRecommendations.length > 0
                        ? Array.from(new Set(
                            careerRecommendations.flatMap((rec: any) =>
                                [...(rec.required_skills || []).filter((skill: string) =>
                                    !(rec.missing_skills || []).includes(skill)
                                )]
                            )
                        ))
                        : [],
                    experience_years: userData?.experienceYears || 0,
                    education_level: userData?.educationLevel || 1,
                }}
            />

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-yellow-400" />
                    How We Calculate Recommendations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div>
                        <div className="font-bold text-sky-400 mb-2">ML-Powered Matching</div>
                        <p className="text-slate-300">
                            Our Random Forest model analyzes your skills, experience, and education to predict career fit.
                        </p>
                    </div>
                    <div>
                        <div className="font-bold text-emerald-400 mb-2">Skill Overlap Analysis</div>
                        <p className="text-slate-300">
                            We compare your resume skills with required skills for each career path.
                        </p>
                    </div>
                    <div>
                        <div className="font-bold text-purple-400 mb-2">Market Intelligence</div>
                        <p className="text-slate-300">
                            AI risk and market trends help you make informed career decisions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
