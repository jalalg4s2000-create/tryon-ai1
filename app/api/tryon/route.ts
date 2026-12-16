import { fal } from "@fal-ai/client";

const MODEL = "fal-ai/image-apps-v2/virtual-try-on";
type Out = { images?: { url: string }[] };

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const person = form.get("person");
    const cloth = form.get("cloth");
    if (!(person instanceof File) || !(cloth instanceof File)) {
      return Response.json({ error: "missing images" }, { status: 400 });
    }
    const [personUrl, clothUrl] = await Promise.all([
      fal.storage.upload(person),
      fal.storage.upload(cloth),
    ]);
    const submitted = await fal.queue.submit(MODEL, {
      input: { person_image_url: personUrl, clothing_image_url: clothUrl },
    });
    return Response.json({ requestId: submitted.request_id });
  } catch (e) {
    console.error("TRYON_ERR", JSON.stringify({ m: (e as Error).message, s: (e as { status?: number }).status, b: (e as { body?: unknown }).body }));
    return Response.json({ error: "submit failed" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const requestId = new URL(req.url).searchParams.get("requestId");
    if (!requestId) return Response.json({ error: "missing id" }, { status: 400 });
    const status = await fal.queue.status(MODEL, { requestId });
    if (status.status !== "COMPLETED") {
      return Response.json({ status: status.status });
    }
    const result = await fal.queue.result(MODEL, { requestId });
    const url = (result.data as Out).images?.[0]?.url;
    if (!url) return Response.json({ error: "no result" }, { status: 502 });
    return Response.json({ status: "COMPLETED", url });
  } catch (e) {
    console.error("TRYON_ERR", JSON.stringify({ m: (e as Error).message, s: (e as { status?: number }).status, b: (e as { body?: unknown }).body }));
    return Response.json({ error: "status failed" }, { status: 500 });
  }
}
