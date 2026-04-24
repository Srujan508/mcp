import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { InterviewClient } from "./InterviewClient";

export default async function InterviewPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/auth/signin");
    }

    const [userData] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id));

    const skillGaps = (userData?.skillGaps as any) || null;
    const targetCareer = skillGaps?.targetCareer || userData?.targetRole || "Software Engineer";
    const resumeText = userData?.resumeText || "";

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-12 pb-20">
            <header>
                <h1 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight">AI Interview Coach</h1>
                <p className="text-slate-500 text-lg">
                    High-fidelity mock interviews for your target role: <span className="text-purple-600 font-bold">{targetCareer}</span>
                </p>
            </header>

            <InterviewClient targetRole={targetCareer} resumeText={resumeText} />
        </div>
    );
}
