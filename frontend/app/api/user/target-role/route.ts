import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { targetRole } = body;

        if (!targetRole) {
            return new NextResponse("Target role is required", { status: 400 });
        }

        await db.update(users)
            .set({ targetRole })
            .where(eq(users.id, session.user.id));

        return NextResponse.json({ success: true, targetRole });
    } catch (error) {
        console.error('[TARGET_ROLE]', error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
