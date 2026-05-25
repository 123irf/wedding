import heroImg from '../assets/slide1.png';

export default function Hero() {
  return (
    <header className="hero-bg py-12">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-start gap-8">
        <div className="w-full">
          <p className="text-sm text-brand-ink/70 mb-2">THE WEDDING SALE</p>
          <h1 className="font-heading text-5xl text-brand-ink mb-4">Up to 50–80% off</h1>
          <p className="text-brand-ink/80 mb-6">On bridal cosmetics, sets, and ready-to-wear</p>
          <div className="flex gap-3">
            <button className="bg-brand-ink text-white py-2 px-4 rounded-full">Shop the Sale</button>
            <button className="border border-brand-ink text-brand-ink py-2 px-4 rounded-full">View Edit</button>
          </div>
        </div>
        <div className="w-full mt-6">
          <img src={heroImg} alt="hero" className="w-full rounded-md shadow-lg object-cover max-h-[420px]" />
        </div>
      </div>
    </header>
  )
}
