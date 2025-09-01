import redis, { PUBSUB_CHANNEL } from "@/lib/redis";

export const runtime = "nodejs";

export async function GET() {
  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encode(`event: ping\ndata: connected\n\n`));
      const sub = redis.duplicate();
      await sub.connect();
      await sub.subscribe(PUBSUB_CHANNEL, (message) => {
        controller.enqueue(encode(`event: update\ndata: ${message}\n\n`));
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function encode(str: string) {
  return new TextEncoder().encode(str);
}
