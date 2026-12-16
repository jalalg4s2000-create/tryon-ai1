import { fal } from "@fal-ai/client";

export const maxDuration = 120;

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
    const result = await fal.subscribe("fal-ai/image-apps-v2/virtual-try-on", {
      input: { person_image_url: personUrl, clothing_image_url: clothUrl },
    });
    const data = result.data as { images?: { url: string }[] };
    const url = data.images?.[0]?.url;
    if (!url) return Response.json({ error: "no result" }, { status: 502 });
    return Response.json({ url });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "try-on failed" }, { status: 500 });
  }
}
