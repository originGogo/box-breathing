import BreathingVisualizer from "../src/components/BreathingVisualizer";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-16 text-slate-800 sm:px-8">
      <div className="flex w-full max-w-2xl flex-col items-center gap-16">
        {/* Interactive tool */}
        <section
          aria-label="Box breathing visualizer"
          className="flex w-full flex-col items-center"
        >
          <BreathingVisualizer />
        </section>

        {/* SEO content */}
        <article className="flex w-full flex-col gap-8 text-center sm:text-left">
          <header className="flex flex-col items-center gap-3 text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Box Breathing Visualizer
            </h1>
            <p className="max-w-xl text-base text-slate-600 sm:text-lg">
              A free, minimal, zero-distraction tool to guide your 4-4-4-4
              breathing practice.
            </p>
          </header>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              How to Use the Box Breathing Technique
            </h2>
            <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
              Box breathing — also known as the 4-4-4-4 method or square
              breathing — is a simple practice originally popularized by U.S.
              Navy SEALs to stay calm and focused under extreme pressure. You
              inhale for four seconds, hold your breath for four seconds, exhale
              for four seconds, and hold again for four seconds, then repeat.
              Used consistently, this rhythmic cycle helps slow your heart rate,
              lower stress hormones, and sharpen mental clarity, making it an
              effective tool for moments of anxiety, before a presentation, or
              as part of a daily mindfulness routine.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Benefits
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-6 text-base leading-relaxed text-slate-700 sm:text-lg">
              <li>Instantly reduces stress and anxiety</li>
              <li>Improves focus and concentration</li>
              <li>Helps regulate the nervous system</li>
            </ul>
          </section>
        </article>

        <footer className="pt-4 text-sm text-slate-400">
          Breathe in. Breathe out. Repeat.
        </footer>
      </div>
    </main>
  );
}
