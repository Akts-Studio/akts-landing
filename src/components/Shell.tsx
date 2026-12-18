import { useState, type ReactNode } from 'react'
import { Footer } from './Footer'
import { LogoDefs } from './Logos'
import { Navbar } from './Navbar'
import { QuickSearch } from './QuickSearch'

/** Her sayfanın ortak iskeleti: atlama bağlantısı, navbar, ⌘K, footer. */
export function Shell({
  children,
  home = false,
}: {
  children: ReactNode | ((openSearch: () => void) => ReactNode)
  home?: boolean
}) {
  const [search, setSearch] = useState(false)
  const openSearch = () => setSearch(true)
  return (
    <>
      <LogoDefs />
      <a href="#icerik" className="skip-link">İçeriğe geç</a>
      <Navbar onSearch={openSearch} home={home} />
      <main id="icerik" tabIndex={-1} className="outline-none">
        {typeof children === 'function' ? children(openSearch) : children}
      </main>
      <Footer onSearch={openSearch} />
      <QuickSearch open={search} onOpenChange={setSearch} />
    </>
  )
}
