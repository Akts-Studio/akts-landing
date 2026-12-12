import { AuroraGL } from '@/components/AuroraGL'
import { ClickSpark } from '@/components/ClickSpark'
import { useReady } from '@/lib/useReady'
import { AppShowcase } from '@/components/AppShowcase'
import { AppStage } from '@/components/AppStage'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { Navbar } from '@/components/Navbar'
import { LogoDefs } from '@/components/Logos'
import { PersonSection } from '@/components/PersonSection'
import { Reveal, SectionHead } from '@/components/Reveal'
import { ServiceCard } from '@/components/ServiceCard'
import { UpcomingCard } from '@/components/UpcomingCard'
import { apps, people, services, upcoming } from '@/data/site'

export default function App() {
  const ready = useReady()
  return (
    <>
      {ready && <AuroraGL />}
      {ready && <ClickSpark />}
      {/* İnce nokta dokusu — düz zemine derinlik veriyor, okunurluğa
          dokunmayacak kadar soluk. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.35] [background-size:22px_22px] [mask-image:radial-gradient(70%_60%_at_50%_0%,#000,transparent)]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--hairline)) 1px, transparent 0)',
        }}
      />
      <LogoDefs />

      <Navbar />
      <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-6 sm:px-8">
        <Hero />

        <main className="flex-1 pb-10">
          <div id="projelerim" className="scroll-mt-0">
            {/* Geniş ekranda kaydırmaya bağlı sahne; dar ekranda ve
                azaltılmış harekette aynı içerik kart ızgarası olarak. */}
            <div id="uygulamalar" className="hidden md:block">
              <AppStage apps={apps} />
            </div>
            <section className="app-grid pt-6 md:pt-24" aria-label="Uygulamalar">
              <SectionHead title="Uygulamalar" count={apps.length} />
              <div className="grid gap-4 md:grid-cols-3">
                {apps.map((app, i) => (
                  <Reveal key={app.href} delay={i * 0.06}>
                    <AppShowcase app={app} index={i} delay={0} />
                  </Reveal>
                ))}
              </div>
            </section>

            <section id="servisler" className="mt-24 scroll-mt-24 sm:mt-32">
              <SectionHead title="Siteler ve servisler" count={services.length} />
              <div className="grid gap-4 sm:grid-cols-2">
                {services.map((item, i) => (
                  <Reveal key={item.href} delay={i * 0.06} className={item.featured || item.span ? 'sm:col-span-2' : undefined}>
                    <ServiceCard item={item} delay={0} />
                  </Reveal>
                ))}
              </div>
            </section>
          </div>

          {upcoming.length > 0 && (
            <section className="mt-24 sm:mt-32">
              <SectionHead title="Yakında" count={upcoming.length} />
              <div className="grid gap-4">
                {upcoming.map((item, i) => (
                  <Reveal key={item.name} delay={i * 0.06}>
                    <UpcomingCard item={item} delay={0} />
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Yeni kişi eklemek için src/data/site.ts içindeki `people`
              dizisine bir nesne ekle — burada değişiklik gerekmiyor. */}
          <section id="kisiler" className="mt-24 scroll-mt-24 sm:mt-32">
            <SectionHead title="Kişiler" count={people.length} />
            {people.map((person, i) => (
              <Reveal key={person.name} delay={i * 0.08}>
                <PersonSection person={person} delay={0} />
              </Reveal>
            ))}
          </section>
        </main>

        <Footer />
      </div>
    </>
  )
}
