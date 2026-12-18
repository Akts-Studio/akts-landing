import { Home, Search } from 'lucide-react'
import { Button } from '@/registry/akts/button/button'
import { Kbd } from '@/registry/akts/kbd/kbd'
import { Shell } from '@/components/Shell'
import { asset } from '@/lib/asset'

/** 404: büyük, sönen numara; ana sayfaya ve aramaya iki yol. */
export default function NotFound() {
  return (
    <Shell>
      {(openSearch) => (
        <section className="mx-auto grid min-h-[78dvh] max-w-[1120px] place-items-center px-5 pt-28 pb-10 text-center sm:px-8">
          <div>
            <p
              aria-hidden="true"
              className="text-[clamp(6rem,28vw,12rem)] font-semibold leading-none tracking-[-0.06em] [-webkit-mask-image:linear-gradient(to_bottom,#000_25%,transparent_90%)] [mask-image:linear-gradient(to_bottom,#000_25%,transparent_90%)]"
            >
              404
            </p>
            <h1 className="-mt-3 text-[clamp(1.6rem,5vw,2.2rem)] font-semibold tracking-[-0.03em]">Sayfa bulunamadı</h1>
            <p className="mx-auto mt-3 max-w-[38ch] text-muted-fg">
              Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild shape="pill" size="lg">
                <a href={asset('/')}>
                  <Home />
                  Ana sayfa
                </a>
              </Button>
              <Button tone="outline" shape="pill" size="lg" onClick={openSearch}>
                <Search />
                Ara
                <span className="ml-1 hidden sm:inline-flex" aria-hidden="true">
                  <Kbd keys={['mod', 'k']} size="sm" tone="soft" />
                </span>
              </Button>
            </div>
          </div>
        </section>
      )}
    </Shell>
  )
}
