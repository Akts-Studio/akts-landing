import { Shell } from '@/components/Shell'
import { Hero } from '@/sections/Hero'
import { Featured } from '@/sections/Featured'
import { Apps } from '@/sections/Apps'
import { Services } from '@/sections/Services'
import { Contact } from '@/sections/Contact'

export default function App() {
  return (
    <Shell home>
      {(openSearch) => (
        <>
          <div id="top" />
          <Hero onSearch={openSearch} />
          <Featured />
          <Apps />
          <Services />
          <Contact />
        </>
      )}
    </Shell>
  )
}
