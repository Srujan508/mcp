import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Route, CheckCircle2, Circle, Clock, ArrowRight, ExternalLink, CloudUpload, Sparkles, Zap, Map as MapIcon, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import fs from 'fs';
import path from 'path';
import { AILearningPath } from "@/components/features/growth/AILearningPath";

export default async function RoadmapPage({
    searchParams
}: {
    searchParams: Promise<{ role?: string }>
}) {
    const { role: requestedRole } = await searchParams;
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/auth/signin");
    }

    const [userData] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id));

    const resumeUploaded = userData?.resumeUploaded === 1;
    const skillGaps = (userData?.skillGaps as any) || null;
    const userSkills = (userData?.resumeParsedData as any)?.skills || [];

    // Check if there is a role in searchParams, otherwise default to user's target career
    const targetCareer = requestedRole || skillGaps?.targetCareer || "your target career";

    // Only use analyzed gaps if they match the role we're viewing, otherwise let AI deduce the gap
    const missingSkills = (requestedRole && requestedRole !== skillGaps?.targetCareer)
        ? []
        : (skillGaps?.gaps || []);

    // All available roles for the Global Navigator - Synchronized with public/roadmaps files
    const allRoles = [
        "Full Stack Developer", "Frontend Developer", "Backend Developer", "Data Scientist",
        "Devops Engineer", "Mobile Developer", "Machine Learning Engineer", "Cloud Architect",
        "Cybersecurity Analyst", "UX Designer", "Product Manager", "QA Engineer",
        "Data Engineer", "Blockchain Developer", "Game Developer", "Systems Administrator",
        "AI Research Scientist", "Site Reliability Engineer", "Business Analyst", "Solutions Architect"
    ];

    // Enhanced slugification for matching kamranahmedse/developer-roadmap naming
    const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    const targetSlug = slugify(targetCareer);

    // Check for roadmap files (PNG/PDF)
    const roadmapsDir = path.join(process.cwd(), 'public', 'roadmaps');
    let hasRoadmapFile = false;
    let roadmapFilePath = "";
    let roadmapFileType: 'png' | 'pdf' | null = null;
    let fallbackGitHubUrl = "";

    // Common roadmap mappings for kamranahmedse repo
    const commonRoadmaps: Record<string, string> = {
        "frontend": "frontend.pdf",
        "backend": "backend.pdf",
        "devops": "devops.pdf",
        "full stack": "full-stack.pdf",
        "android": "android.pdf",
        "ios": "ios.pdf",
        "postgresql": "postgresql.pdf",
        "python": "python.pdf",
        "java": "java.pdf",
        "cpp": "cpp.pdf",
        "c++": "cpp.pdf",
        "react": "react.pdf",
        "vue": "vue.pdf",
        "node": "node.pdf",
        "flutter": "flutter.pdf",
        "go": "go.pdf",
        "rust": "rust.pdf",
        "blockchain": "blockchain.pdf",
        "cyber security": "cyber-security.pdf",
        "ux design": "ux-design.pdf",
        "software architect": "software-design-architecture.pdf",
        "qa": "qa.pdf"
    };

    if (commonRoadmaps[targetCareer.toLowerCase()] || commonRoadmaps[targetSlug]) {
        const remoteFile = commonRoadmaps[targetCareer.toLowerCase()] || commonRoadmaps[targetSlug];
        fallbackGitHubUrl = `https://github.com/kamranahmedse/developer-roadmap/raw/master/public/pdfs/roadmaps/${remoteFile}`;
    }

    try {
        if (!fs.existsSync(roadmapsDir)) {
            fs.mkdirSync(roadmapsDir, { recursive: true });
        }

        const files = fs.readdirSync(roadmapsDir);
        const match = files.find(f => {
            const ext = path.extname(f).toLowerCase();
            const name = path.basename(f, ext).toLowerCase().trim();
            const slugName = slugify(name);

            // Normalize role name for broader matching (e.g., handle Engineer vs Developer variations)
            const normalizedTarget = targetCareer.toLowerCase().replace('engineer', '').replace('developer', '').trim();
            const normalizedName = name.replace('engineer', '').replace('developer', '').trim();

            return (name === targetCareer.toLowerCase() ||
                slugName === targetSlug ||
                (normalizedTarget.length > 3 && normalizedName === normalizedTarget)) &&
                (ext === '.png' || ext === '.pdf');
        });

        if (match) {
            hasRoadmapFile = true;
            roadmapFilePath = `/roadmaps/${match}`;
            roadmapFileType = match.toLowerCase().endsWith('.pdf') ? 'pdf' : 'png';
        }
    } catch (err) {
        console.error("Error reading roadmaps directory:", err);
    }

    if (!resumeUploaded && !requestedRole) {
        return (
            <div className="p-8 max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 mb-4">Learning Roadmap</h1>
                <div className="bg-sky-50 border border-sky-200 rounded-3xl p-12 text-center">
                    <Route className="w-16 h-16 text-sky-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Upload Your Resume First</h2>
                    <p className="text-slate-600 mb-6">
                        We need to analyze your resume to create a personalized learning roadmap.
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

    // AI Generated path logic removed here in favor of AILearningPath component

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-12 pb-24">
            <header className="flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight">
                        {requestedRole ? "Career Exploration" : "Technical Roadmap"}
                    </h1>
                    <p className="text-slate-500 text-lg">
                        {requestedRole ? "Studying architectural path to " : "Structured architectural path to "}
                        <span className="text-indigo-600 font-bold">{targetCareer}</span>
                    </p>
                </div>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100 uppercase tracking-wider">
                        {requestedRole ? "Explorer Mode" : "AI Generated"}
                    </span>
                </div>
            </header>

            {/* Visual Roadmap Section */}
            <div className="space-y-6">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <Route className="text-white w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Career Architecture Visualization</h2>
                </div>

                {hasRoadmapFile ? (
                    <div className="bg-white rounded-[2rem] border-2 border-indigo-500/30 overflow-hidden shadow-2xl shadow-indigo-900/40">
                        {/* Custom PDF Header */}
                        <div className="bg-indigo-600 px-6 py-3 flex justify-between items-center border-b border-indigo-400/30">
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-white/20 rounded-lg">
                                    <Zap size={14} className="text-white" />
                                </div>
                                <span className="text-white font-bold text-sm tracking-wide uppercase">Sage Integrated Viewer</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-indigo-100/60 text-xs font-medium">Auto-Themed Perspective</span>
                                <a
                                    href={roadmapFilePath}
                                    target="_blank"
                                    className="text-xs text-white hover:text-indigo-200 font-bold flex items-center gap-1 transition-colors"
                                >
                                    <ExternalLink size={12} />
                                    External View
                                </a>
                            </div>
                        </div>

                        {roadmapFileType === 'pdf' ? (
                            <iframe
                                src={`${roadmapFilePath}#view=FitH&toolbar=0&navpanes=0`}
                                className="w-full h-[800px] border-none bg-white"
                                title="Career Roadmap PDF"
                            />
                        ) : (
                            <div className="p-4 bg-white text-center">
                                <img
                                    src={roadmapFilePath}
                                    className="max-w-full h-auto rounded-xl shadow-lg mx-auto"
                                    alt={`Roadmap for ${targetCareer}`}
                                />
                            </div>
                        )}
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-slate-900">Official {targetCareer} Blueprint</h4>
                                <p className="text-sm text-slate-500">Visual architectural mapping for your target role.</p>
                            </div>
                            <a
                                href={roadmapFilePath}
                                download
                                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors flex items-center gap-2"
                            >
                                <ExternalLink size={16} />
                                Download Full Resolution
                            </a>
                        </div>
                    </div>
                ) : fallbackGitHubUrl ? (
                    <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-900 rounded-[2rem] p-12 text-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                        <div className="relative z-10">
                            <div className="w-20 h-20 bg-indigo-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-indigo-400/20">
                                <Route className="w-10 h-10 text-indigo-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2 italic">Official roadmap.sh Blueprint Available</h3>
                            <p className="text-slate-400 max-md mx-auto mb-8">
                                We found a matching blueprint from the official <span className="text-indigo-400 font-bold">developer-roadmap</span> repository for <span className="text-white font-bold">{targetCareer}</span>.
                            </p>
                            <div className="flex justify-center gap-4">
                                <a
                                    href={fallbackGitHubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/50"
                                >
                                    View Official PDF
                                    <ExternalLink size={18} />
                                </a>
                                <div className="px-8 py-3 bg-white/5 border border-white/10 text-white/50 rounded-xl font-bold italic">
                                    System Sync Active
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-indigo-50/30 rounded-[2rem] border-2 border-dashed border-indigo-200 p-20 text-center group hover:border-indigo-400 transition-all">
                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm group-hover:scale-110 transition-transform border border-indigo-50">
                            <CloudUpload className="w-10 h-10 text-indigo-300 group-hover:text-indigo-600 transition-colors" />
                        </div>
                        <h3 className="text-xl font-bold text-indigo-950 mb-2">Roadmap Visualization Pending</h3>
                        <p className="text-slate-500 max-w-md mx-auto mb-8">
                            We haven't indexed a visual blueprint for <span className="font-bold text-indigo-600">{targetCareer}</span> yet.
                            Upload it to <code className="bg-indigo-100 px-2 py-1 rounded text-xs text-indigo-700">public/roadmaps/</code> as a PNG or PDF.
                        </p>
                        <div className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-400 cursor-not-allowed">
                            System Ready for Ingestion
                        </div>
                    </div>
                )}
            </div>

            {/* AI Personalized Learning Path */}
            <div className="space-y-8">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <Sparkles className="text-white w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">AI Personalized Learning Path</h2>
                </div>
                <AILearningPath
                    targetRole={targetCareer}
                    userSkills={userSkills}
                    missingSkills={missingSkills}
                />
            </div>

            {/* Global Career Navigator */}
            <div className="space-y-8 border-t border-slate-100 pt-12">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                            <MapIcon className="text-indigo-600 w-5 h-5" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Global Career Navigator</h2>
                    </div>
                    <p className="text-sm text-slate-400 italic">Select a role to explore its architectural roadmap</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allRoles.map((role, i) => (
                        <Link
                            key={i}
                            href={`/roadmap?role=${encodeURIComponent(role)}`}
                            className={cn(
                                "p-6 rounded-2xl border transition-all flex items-center justify-between group",
                                targetCareer === role
                                    ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200"
                                    : "bg-white border-slate-100 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "p-2 rounded-lg",
                                    targetCareer === role ? "bg-white/20" : "bg-slate-50 group-hover:bg-indigo-100"
                                )}>
                                    <Compass size={16} className={targetCareer === role ? "text-white" : "text-indigo-400"} />
                                </div>
                                <span className="font-bold text-sm">{role}</span>
                            </div>
                            <ArrowRight size={16} className={cn(
                                "opacity-0 group-hover:opacity-100 transition-all",
                                targetCareer === role ? "text-white" : "text-indigo-400"
                            )} />
                        </Link>
                    ))}
                </div>
            </div>

            {/* AI Guidance Section */}
            <div className="bg-indigo-950 text-white rounded-[2.5rem] p-10 relative overflow-hidden border border-white/5 shadow-2xl shadow-indigo-900/20">
                <div className="absolute top-0 right-0 p-10 opacity-10">
                    <Zap size={140} className="text-indigo-400" />
                </div>
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Sparkles className="text-yellow-400" />
                        Sage AI Strategy Guidance
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <li className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                            <div className="w-10 h-10 bg-emerald-400/20 rounded-xl flex items-center justify-center mb-4">
                                <CheckCircle2 className="text-emerald-400" />
                            </div>
                            <h4 className="font-bold mb-2">Atomic Focus</h4>
                            <p className="text-sm text-slate-400">Concentrate on a single node in your graph to maintain cognitive depth and avoid burn-out.</p>
                        </li>
                        <li className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                            <div className="w-10 h-10 bg-sky-400/20 rounded-xl flex items-center justify-center mb-4">
                                <Route className="text-sky-400" />
                            </div>
                            <h4 className="font-bold mb-2">Build-Apply Loop</h4>
                            <p className="text-sm text-slate-400">Implement one repository project for every two skills learned to cement architectural knowledge.</p>
                        </li>
                        <li className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                            <div className="w-10 h-10 bg-purple-400/20 rounded-xl flex items-center justify-center mb-4">
                                <ExternalLink className="text-purple-400" />
                            </div>
                            <h4 className="font-bold mb-2">Network Protocol</h4>
                            <p className="text-sm text-slate-400">Sync with industry peers and mentors to validate your skill trajectory against real-world demand.</p>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

function SkillCard({ skill, status }: { skill: string; status: string }) {
    const statusConfigMap: any = {
        completed: {
            icon: CheckCircle2,
            color: "text-emerald-600 bg-emerald-50 border-emerald-200",
            iconColor: "text-emerald-600"
        },
        learning: {
            icon: Clock,
            color: "text-yellow-600 bg-yellow-50 border-yellow-200",
            iconColor: "text-yellow-600"
        },
        not_started: {
            icon: Circle,
            color: "text-slate-400 bg-white border-slate-200",
            iconColor: "text-slate-400"
        }
    };

    const statusConfig = statusConfigMap[status] || statusConfigMap.not_started;
    const Icon = statusConfig.icon;
    const resources = getLearningResources(skill);

    return (
        <div className={cn("rounded-2xl border p-6 hover:shadow-md transition-all", statusConfig.color)}>
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <Icon className={cn("w-6 h-6", statusConfig.iconColor)} />
                    <h4 className="text-lg font-bold text-slate-900">{skill}</h4>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/50">
                    {status === "completed" ? "Completed" : status === "learning" ? "In Progress" : "Not Started"}
                </span>
            </div>

            <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700 mb-2">Learning Resources:</p>
                {resources.map((resource, i) => (
                    <a
                        key={i}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-sky-600 hover:text-sky-700 hover:underline"
                    >
                        <ExternalLink size={14} />
                        {resource.title}
                    </a>
                ))}
            </div>
        </div>
    );
}

function getLearningResources(skill: string): Array<{ title: string; url: string }> {
    const resourceMap: Record<string, Array<{ title: string; url: string }>> = {
        "JavaScript": [
            { title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" },
            { title: "JavaScript.info Tutorial", url: "https://javascript.info/" }
        ],
        "Python": [
            { title: "Python Official Tutorial", url: "https://docs.python.org/3/tutorial/" },
            { title: "Real Python Tutorials", url: "https://realpython.com/" }
        ],
        "React": [
            { title: "React Official Docs", url: "https://react.dev/" },
            { title: "React Tutorial for Beginners", url: "https://www.youtube.com/watch?v=SqcY0GlETPk" }
        ],
        "Docker": [
            { title: "Docker Official Docs", url: "https://docs.docker.com/get-started/" },
            { title: "Docker Tutorial for Beginners", url: "https://www.youtube.com/watch?v=fqMOX6JJhGo" }
        ],
        "AWS": [
            { title: "AWS Getting Started", url: "https://aws.amazon.com/getting-started/" },
            { title: "AWS Certified Cloud Practitioner", url: "https://www.youtube.com/watch?v=SOTamWNgDKc" }
        ]
    };

    return resourceMap[skill] || [
        { title: `${skill} Official Documentation`, url: `https://www.google.com/search?q=${encodeURIComponent(skill + " documentation")}` },
        { title: `${skill} Tutorial on YouTube`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + " tutorial")}` }
    ];
}
