import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { participantId, name, path, props } = (await req.json()) as {
      participantId: string;
      name: string;
      path: string;
      props?: Record<string, unknown>;
    };
    if (!participantId || !name) return NextResponse.json({ ok: false }, { status: 400 });
    await prisma.event.create({ data: { participantId, name, path: path ?? '', props: (props ?? undefined) as object | undefined } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
