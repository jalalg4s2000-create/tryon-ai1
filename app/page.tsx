"use client";
import { useState } from "react";

function UploadBox({ title, hint, url, onPick }: { title: string; hint: string; url: string | null; onPick: (u: string) => void }) {
  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onPick(URL.createObjectURL(file));
  }
  return (
    <label className="block rounded-2xl border-2 border-dashed border-purple-300 bg-white p-6 text-center cursor-pointer">
      <input type="file" accept="image/*" className="hidden" onChange={onChange} />
      {url ? (
        <img src={url} alt={title} className="mx-auto max-h-72 rounded-xl object-contain" />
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
  const [personUrl, setPersonUrl] = useState<string | null>(null);
  const [clothUrl, setClothUrl] = useState<string | null>(null);
  const ready = personUrl && clothUrl;

  return (
    <main dir="rtl" className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex flex-col items-center px-5 py-8">
      <header className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-purple-700">TRYON AI</h1>
        <p className="mt-2 text-gray-600">جرّب الملابس على صورتك قبل ما تشري</p>
      </header>
      <section className="w-full max-w-md mt-8 space-y-4">
        <UploadBox title="1. صورتك" hint="كليكي هنا باش ترفع صورة واضحة ديالك" url={personUrl} onPick={setPersonUrl} />
        <UploadBox title="2. قطعة الملابس" hint="كليكي هنا باش ترفع صورة القطعة" url={clothUrl} onPick={setClothUrl} />
        <button disabled={!ready} className="w-full rounded-2xl bg-purple-600 py-4 text-lg font-bold text-white disabled:opacity-40">جرّب دابا</button>
      </section>
    </main>
  );
}
