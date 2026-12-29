const prompts = [
  "What song would you play on a midnight drive?",
  "What’s the best thing you’ve tried for the first time this year?",
  "If we had a free Sunday, where would you take me?",
  "What’s one place in your city that feels like home?",
  "What’s something you could teach me in ten minutes?",
];
export default async function icebreaker(request: Request) {
  if (request.method !== "GET") return new Response(null, { status: 405 });
  return Response.json(
    { prompt: prompts[Math.floor(Math.random() * prompts.length)] },
    { headers: { "Cache-Control": "no-store" } },
  );
}
