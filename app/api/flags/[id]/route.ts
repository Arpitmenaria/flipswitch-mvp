import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import redis, { PUBSUB_CHANNEL } from "@/lib/redis";

export async function GET(_: Request, { params }: { params: { id: string }}) {
  const flag = await prisma.flag.findUnique({ where: { id: params.id } });
  if (!flag) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(flag);
}

export async function PUT(req: Request, { params }: { params: { id: string }}) {
  const body = await req.json();
  const updated = await prisma.flag.update({
    where: { id: params.id },
    data: {
      key: body.key,
      description: body.description ?? "",
      defaultValue: !!body.defaultValue,
      isEnabled: !!body.isEnabled,
      rules: body.rules ?? [],
    },
  });
  await prisma.auditLog.create({ data: { action: "update", flagId: updated.id } });
  const ws = await prisma.workspace.findFirst();
  await redis.del(`ws:${ws!.id}:flags`);
  await redis.publish(PUBSUB_CHANNEL, "updated");
  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: { id: string }}) {
  const flag = await prisma.flag.delete({ where: { id: params.id } });
  await prisma.auditLog.create({ data: { action: "delete", flagId: flag.id } });
  const ws = await prisma.workspace.findFirst();
  await redis.del(`ws:${ws!.id}:flags`);
  await redis.publish(PUBSUB_CHANNEL, "updated");
  return NextResponse.json({ ok: true });
}
