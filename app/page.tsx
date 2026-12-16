"use client";
import { useEffect, useState } from "react";

type Picked = { file: File; url: string } | null;

const LOADING_MESSAGES = [
  "كنحلّلو صورتك...",
  "كنقيسو القطعة على جسمك...",
  "كنلبسوك القطعة...",
  "شويا ديال الصبر، النتيجة قريبة ✨",
];

function Logo() {
  return (
    <div className="flex items-center justify-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-fuchsia-500 shadow-lg">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 6a2 2 0 1 1 2 2c-1 .4-2 1-2 2v1" />
          <path d="M3 18l9-6 9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 18z" />
        </svg>
      </div>
      <div className="text-3xl font-extrabold tracking-tight text-purple-800" dir="ltr">
        TRYON <span className="rounded-lg bg-gradient-to-r from-purple-600 to-fuchsia-500 px-2 py-0.5 text-white">AI</span>
      </div>
    </div>
  );
}

function Stepper({ done }: { done: boolean[] }) {
  const labels = ["صورتك", "القطعة", "النتيجة"];
  const active = done.findIndex((d) => !d);
  return (
    <div className="flex items-center justify-between">
      {labels.map((label, i) => {
        const isDone = done[i];
        const isActive = i === active;
        return (
          <div key={label} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={"flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold " + (isDone ? "bg-green-500 text-white" : isActive ? "bg-purple-600 text-white ring-4 ring-purple-200" : "bg-gray-200 text-gray-500")}>
                {isDone ? "✓" : i + 1}
              </div>
              <span className={"text-xs " + (isActive ? "font-bold text-purple-700" : "text-gray-500")}>{label}</span>
            </div>
            {i < 2 && <div className={"mx-2 mb-5 h-0.5 flex-1 " + (isDone ? "bg-green-400" : "bg-gray-200")} />}
          </div>
        );
      })}
    </div>
  );
}

function UploadBox({ title, hint, picked, onPick }: { title: string; hint: string; picked: Picked; onPick: (p: Picked) => void }) {
  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onPick({ file, url: URL.createObjectURL(file) });
  }
  return (
    <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-purple-300 bg-white p-6 text-center shadow-sm">
      <input type="file" accept="image/*" className="hidden" onChange={onChange} />
      {picked ? (
        <div>
          <img src={picked.url} alt={title} className="mx-auto max-h-72 rounded-xl object-contain" />
          <p className="mt-2 text-sm text-purple-600">كليكي باش تبدل الصورة</p>
        </div>
      ) : (
        <div>
          <p className="font-semibold text-gray-800">{title}</p>
          <p className="mt-1 text-sm text-gray-500">{hint}</p>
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
  const [msgIdx, setMsgIdx] = useState(0);
  const ready = person && cloth && !loading;

  useEffect(() => {
    if (!loading) {
      setMsgIdx(0);
      return;
    }
    const t = setInterval(() => setMsgIdx((i) => (i + 1) % LOADING_MESSAGES.length), 2500);
    return () => clearInterval(t);
  }, [loading]);

  function onReset() {
    setPerson(null);
    setCloth(null);
    setResultUrl(null);
    setError(null);
  }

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
      if (!res.ok || !data.requestId) throw new Error(data.error || "failed");
      const started = Date.now();
      while (Date.now() - started < 180000) {
        await new Promise((r) => setTimeout(r, 2500));
        const sRes = await fetch("/api/tryon?requestId=" + encodeURIComponent(data.requestId));
        const sData = await sRes.json();
        if (!sRes.ok) throw new Error(sData.error || "failed");
        if (sData.url) {
          setResultUrl(sData.url);
          return;
        }
      }
      throw new Error("timeout");
    } catch {
      setError("وقع مشكل، عاود حاول من بعد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" className="flex min-h-screen flex-col items-center bg-gradient-to-b from-purple-50 via-white to-fuchsia-50 px-5 py-8">
      <header className="w-full max-w-md text-center">
        <Logo />
        <p className="mt-3 text-gray-600">جرّب الملابس على صورتك قبل ما تشري</p>
      </header>

      <section className="mt-8 w-full max-w-md space-y-5">
        <Stepper done={[!!person, !!cloth, !!resultUrl]} />

        <UploadBox title="1. صورتك" hint="كليكي هنا باش ترفع صورة واضحة ديالك، واقف وكاملة" picked={person} onPick={setPerson} />
        <UploadBox title="2. قطعة الملابس" hint="كليكي هنا باش ترفع صورة القطعة" picked={cloth} onPick={setCloth} />

        <button onClick={onTryOn} disabled={!ready} className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-500 py-4 text-lg font-bold text-white shadow-lg disabled:opacity-40">
          3. جرّب دابا
        </button>

        {error && <p className="text-center text-red-600">{error}</p>}

        {resultUrl && (
          <div className="rounded-2xl border border-purple-200 bg-white p-4 text-center shadow-sm">
            <p className="mb-2 font-semibold text-gray-800">النتيجة</p>
            <img src={resultUrl} alt="النتيجة" className="mx-auto max-h-96 rounded-xl object-contain" />
            <div className="mt-4 flex gap-3">
              <a href={resultUrl} download="tryon-result.png" target="_blank" rel="noreferrer" className="flex-1 rounded-xl bg-purple-600 py-3 font-bold text-white">تحميل الصورة</a>
              <button onClick={onReset} className="flex-1 rounded-xl border border-purple-300 py-3 font-bold text-purple-700">تجربة جديدة</button>
            </div>
          </div>
        )}
      </section>

      {loading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/95 px-8 text-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          <p className="mt-6 text-xl font-bold text-purple-800">{LOADING_MESSAGES[msgIdx]}</p>
          <p className="mt-2 text-sm text-gray-500">ما تسدش الصفحة، كتاخد غير شي ثواني</p>
          <div className="mt-6 h-2 w-48 overflow-hidden rounded-full bg-purple-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500" />
          </div>
        </div>
      )}
    </main>
  );
}
