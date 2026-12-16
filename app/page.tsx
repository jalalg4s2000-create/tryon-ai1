"use client";
import { useState } from "react";

type Picked = { file: File; url: string } | null;

function UploadBox({ title, hint, picked, onPick }: { title: string; hint: string; picked: Picked; onPick: (p: Picked) => void }) {
  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onPick({ file, url: URL.createObjectURL(file) });
  }
  return (
    <label className="block rounded-2xl border-2 border-dashed border-purple-300 bg-white p-6 text-center cursor-pointer">
      <input type="file" accept="image/*" className="hidden" onChange={onChange} />
      {picked ? (
        <img src={picked.url} alt={title} className="mx-auto max-h-72 rounded-xl object-contain" />
      ) : (
        <div>
          <p className="font-semibold text-gray-800">{title}</p>
          <p className="text-sm text-gray-500 mt-1">{hint}</p>
        </div>
      )}
    </label>
  );
}

export default function Home() {
  const [person, setPerson] = useState<Picked>(null);
  const [cloth, setCloth] = useState<Picked>(null);
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ready = person && cloth && !loading;

  async function onTryOn() {
    if (!person || !cloth) return;
    setLoading(true);
    setError(null);
    setResultUrl(null);
    try {
      const form = new FormData();
      form.append("person", person.file);
      form.append("cloth", cloth.file);
      const res = await fetch("/api/tryon", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "failed");
      setResultUrl(data.url);
    } catch {
      setError("وقع مشكل، عاود حاول من بعد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex flex-col items-center px-5 py-8">
      <header className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-purple-700">TRYON AI</h1>
        <p className="mt-2 text-gray-600">جرّب الملابس على صورتك قبل ما تشري</p>
      </header>
      <section className="w-full max-w-md mt-8 space-y-4">
        <UploadBox title="1. صورتك" hint="كليكي هنا باش ترفع صورة واضحة ديالك" picked={person} onPick={setPerson} />
        <UploadBox title="2. قطعة الملابس" hint="كليكي هنا باش ترفع صورة القطعة" picked={cloth} onPick={setCloth} />
        <button onClick={onTryOn} disabled={!ready} className="w-full rounded-2xl bg-purple-600 py-4 text-lg font-bold text-white disabled:opacity-40">
          {loading ? "كنصاوبو ليك الصورة..." : "جرّب دابا"}
        </button>
        {error && <p className="text-center text-red-600">{error}</p>}
        {resultUrl && (
          <div className="rounded-2xl bg-white p-4 text-center border border-purple-200">
            <p className="font-semibold text-gray-800 mb-2">النتيجة</p>
            <img src={resultUrl} alt="النتيجة" className="mx-auto max-h-96 rounded-xl object-contain" />
          </div>
        )}
      </section>
    </main>
  );
}
