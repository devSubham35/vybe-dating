import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, limitedBody, readJson } from "../src/lib/requestBody";

function post(body: BodyInit, headers?: HeadersInit) {
  return new Request("https://example.test", { method: "POST", body, headers });
}

const tooLarge = (error: unknown) =>
  error instanceof ApiError && error.status === 413;

test("JSON limits count encoded bytes even without a reliable length", async () => {
  assert.deepEqual(await readJson(post('{"ok":true}')), { ok: true });
  await assert.rejects(
    readJson(post("{}", { "Content-Length": "70000" })),
    tooLarge,
  );
  const body = JSON.stringify("€".repeat(24000));
  await assert.rejects(readJson(post(body)), tooLarge);
  await assert.rejects(
    readJson(post(body, { "Content-Length": "2" })),
    tooLarge,
  );
});

test("bounded webhook reads preserve whitespace and enforce cumulative size", async () => {
  const text = ' { "ok": true }\n';
  assert.equal(await limitedBody(post(text), text.length).text(), text);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(5));
      controller.enqueue(new Uint8Array(6));
      controller.close();
    },
  });
  const request = new Request("https://example.test", {
    method: "POST",
    body: stream,
    duplex: "half",
  } as RequestInit);
  await assert.rejects(limitedBody(request, 10).text(), tooLarge);
});

test("multipart reads preserve the boundary and enforce the upload limit", async () => {
  const form = new FormData();
  form.append("file", new Blob(["sample"]), "photo.jpg");
  const data = await limitedBody(post(form), 1024).formData();
  assert.equal((data.get("file") as File).name, "photo.jpg");
  const encoded = post(form);
  const upload = post(await encoded.arrayBuffer(), encoded.headers);
  await assert.rejects(limitedBody(upload, 4).formData(), tooLarge);
});
