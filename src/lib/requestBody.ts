export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

// Count actual bytes as well as checking the declared size for early rejection.
export function limitedBody(request: Request, maxBytes: number) {
  const tooLarge = () => new ApiError("Request body too large", 413);
  if (Number(request.headers.get("content-length")) > maxBytes)
    throw tooLarge();
  let bytes = 0;
  const stream = request.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > maxBytes) throw tooLarge();
        controller.enqueue(chunk);
      },
    }),
  );
  return new Response(stream, {
    headers: { "Content-Type": request.headers.get("content-type") ?? "" },
  });
}

export async function readJson(request: Request) {
  return limitedBody(request, 64 * 1024).json();
}
