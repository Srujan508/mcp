import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { CareerMapClient } from "@/components/features/growth/CareerMapClient";

export default async function CareerMapPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/auth/signin");
    }

    const [userData] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id));

    const targetRole = userData?.targetRole || "Software Engineer";
    const currentLevel = userData?.level || "Junior";

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 pb-20">
            <header>
                <h1 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight">Career Architecture Map</h1>
                <p className="text-slate-500 text-lg">
                    AI-generated professional trajectory for <span className="text-indigo-600 font-bold">{targetRole}</span>
                </p>
            </header>

            <CareerMapClient
                targetRole={targetRole}
                currentLevel={currentLevel.toString()}
            />
        </div>
    );
}
