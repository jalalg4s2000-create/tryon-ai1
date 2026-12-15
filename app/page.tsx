export default function Home() {
  return (
    <main dir="rtl" className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex flex-col items-center px-5 py-8">
      <header className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-purple-700">TRYON AI</h1>
        <p className="mt-2 text-gray-600">جرّب الملابس على صورتك قبل ما تشري</p>
      </header>
      <section className="w-full max-w-md mt-8 space-y-4">
        <div className="rounded-2xl border-2 border-dashed border-purple-300 bg-white p-6 text-center">
          <p className="font-semibold text-gray-800">1. صورتك</p>
          <p className="text-sm text-gray-500 mt-1">ارفع صورة واضحة ديالك</p>
        </div>
        <div className="rounded-2xl border-2 border-dashed border-purple-300 bg-white p-6 text-center">
          <p className="font-semibold text-gray-800">2. قطعة الملابس</p>
          <p className="text-sm text-gray-500 mt-1">اختار القطعة من المتجر</p>
        </div>
        <button className="w-full rounded-2xl bg-purple-600 py-4 text-lg font-bold text-white">جرّب دابا</button>
      </section>
    </main>
  );
}
