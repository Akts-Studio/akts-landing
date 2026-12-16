import { useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowUpRight, Search, Sparkles } from 'lucide-react'
import { AuroraGL } from '@/components/AuroraGL'
import { ClickSpark } from '@/components/ClickSpark'
import { useReady } from '@/lib/useReady'
import { CountUp } from '@/components/CountUp'
import { AppShowcase } from '@/components/AppShowcase'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'
import { LogoDefs } from '@/components/Logos'
import { PersonSection } from '@/components/PersonSection'
import { ServiceCard } from '@/components/ServiceCard'
import { UpcomingCard } from '@/components/UpcomingCard'
import { FeaturedWorlds } from '@/components/FeaturedWorlds'
import { QuickCommand } from '@/components/QuickCommand'
import { apps, people, services, upcoming } from '@/data/site'

function SectionTitle({
  children,
  count,
  delay,
}: {
  children: string
  count: number
  delay: number
}) {
  return (
    <div
      className="anim mb-5 flex items-center gap-3"
      style={{ '--d': `${delay}s` } as CSSProperties}
    >
      <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-dim">{children}</h2>
      <CountUp to={count} delay={delay + 0.1} className="text-xs tabular-nums text-dim" />
      <span className="h-px flex-1" style={{ background: 'hsl(var(--hairline))' }} />
    </div>
  )
}

export default function App() {
  const ready = useReady()
  const [cmdOpen, setCmdOpen] = useState(false)

  const metrics = [
    { label: 'UI Bileşeni', value: 250, suffix: '+' },
    { label: 'Mobil Uygulama', value: apps.length, suffix: '' },
    { label: 'Canlı Servis', value: services.length + 2, suffix: '' },
    { label: 'Hedef FPS', value: 120, suffix: '' },
  ]

  return (
    <>
      {ready && <AuroraGL amplitude={1.1} blend={0.55} speed={0.38} />}
      {ready && <ClickSpark />}
      {/* İnce nokta dokusu — okyanus aurorasına derinlik katar. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.34] [background-size:22px_22px] [mask-image:radial-gradient(75%_65%_at_50%_0%,#000,transparent)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, hsl(var(--hairline)) 1px, transparent 0)',
        }}
      />
      <LogoDefs />
      <QuickCommand open={cmdOpen} onOpenChange={setCmdOpen} />

      <Navbar onOpenCommand={() => setCmdOpen(true)} />
      <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-6 sm:px-8">
        <main className="my-auto flex-1 pb-10 pt-10 sm:pt-16">
          <div
            className="anim mb-5 inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-[12px] font-medium text-sky-600 backdrop-blur-md dark:text-sky-300"
            style={{ '--d': '.01s' } as CSSProperties}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            <span>Akts Studio · Ocean Edition</span>
          </div>

          <h1
            className="anim max-w-[18ch] text-[clamp(2.25rem,7.5vw,4.1rem)] font-semibold leading-[1.03] tracking-[-0.045em]"
            style={{ '--d': '.03s' } as CSSProperties}
          >
            Uygulamalar, siteler{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(120deg, #0284c7 0%, #0ea5e9 48%, #14b8a6 100%)' }}
            >
              ve servisler.
            </span>
          </h1>
          <p
            className="anim mt-5 max-w-[52ch] text-[clamp(1rem,2vw,1.15rem)] leading-relaxed text-muted-foreground"
            style={{ '--d': '.09s' } as CSSProperties}
          >
            Akts Studio'nun tasarım sistemi, Android uygulamaları, etkileşimli web siteleri ve kendi
            sunucusunda çalışan servisleri. Hepsi tek çatı altında.
          </p>

          {/* Akts UI tarzı okyanus hero aksiyonları */}
          <div
            className="anim mt-7 flex flex-wrap items-center gap-2.5"
            style={{ '--d': '.13s' } as CSSProperties}
          >
            <a
              href="#projelerim"
              className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-medium text-white shadow-lg shadow-sky-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sky-500/35 active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #0284c7, #0891b2)' }}
            >
              Projeleri keşfet
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="https://ui.akts.tr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border/80 bg-card/70 px-4 text-[14px] font-medium text-foreground backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-500/40"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-500" />
              Akts UI
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </a>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-background/60 px-4 text-[13.5px] text-muted-foreground backdrop-blur-md transition-colors hover:border-sky-500/40 hover:text-foreground"
            >
              <Search className="h-3.5 w-3.5 text-sky-500" />
              <span>Hızlı ara</span>
              <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
            </button>
          </div>

          {/* Kompakt canlı metrik şeridi */}
          <div
            className="anim mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
            style={{ '--d': '.16s' } as CSSProperties}
          >
            {metrics.map((m, i) => (
              <div
                key={m.label}
                className="rounded-2xl border border-border/70 bg-card/55 px-4 py-3 backdrop-blur-md transition-colors hover:border-sky-500/35"
              >
                <div className="flex items-baseline gap-0.5 text-[1.45rem] font-semibold tracking-[-0.03em] tabular-nums text-foreground">
                  <CountUp to={m.value} delay={0.18 + i * 0.05} />
                  {m.suffix && <span className="text-sky-500">{m.suffix}</span>}
                </div>
                <div className="mt-0.5 text-[12px] text-muted-foreground">{m.label}</div>
              </div>
            ))}
          </div>

          <div id="projelerim" className="scroll-mt-24">
            <FeaturedWorlds />
            <section id="uygulamalar" className="mt-14 scroll-mt-24">
              <SectionTitle count={apps.length} delay={0.13}>
                Uygulamalar
              </SectionTitle>
              <div className="grid gap-4 md:grid-cols-3">
                {apps.map((app, i) => (
                  <AppShowcase key={app.href} app={app} index={i} delay={0.17 + i * 0.06} />
                ))}
              </div>
            </section>

            <section id="servisler" className="mt-14 scroll-mt-24">
              <SectionTitle count={services.length} delay={0.17}>
                Siteler ve servisler
              </SectionTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                {services.map((item, i) => (
                  <ServiceCard key={item.href} item={item} delay={0.23 + i * 0.06} />
                ))}
              </div>
            </section>
          </div>

          {upcoming.length > 0 && (
            <section className="mt-14">
              <SectionTitle count={upcoming.length} delay={0.35}>
                Yakında
              </SectionTitle>
              <div className="grid gap-4">
                {upcoming.map((item, i) => (
                  <UpcomingCard key={item.name} item={item} delay={0.41 + i * 0.06} />
                ))}
              </div>
            </section>
          )}

          {/* Yeni kişi eklemek için src/data/site.ts içindeki `people`
              dizisine bir nesne ekle — burada değişiklik gerekmiyor. */}
          <section id="kisiler" className="mt-14 scroll-mt-24">
            <SectionTitle count={people.length} delay={0.53}>
              Kişiler
            </SectionTitle>
            <div className="grid gap-4">
              {people.map((person, i) => (
                <PersonSection key={person.name} person={person} delay={0.59 + i * 0.08} />
              ))}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  )
}
