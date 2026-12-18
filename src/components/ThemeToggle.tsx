import { Moon, Sun } from 'lucide-react'
import { Button } from '@/registry/akts/button/button'
import { Tooltip } from '@/registry/akts/tooltip/tooltip'
import { toggleTheme, useTheme } from '@/lib/theme'

/** Anında tema geçişi; seçim hatırlanır, seçilmemişse sistem izlenir. */
export function ThemeToggle() {
  const theme = useTheme()
  const label = theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'
  return (
    <Tooltip content={label} side="bottom">
      <Button tone="ghost" shape="pill" size="icon" onClick={toggleTheme} aria-label={label} className="size-9">
        {theme === 'dark' ? <Sun /> : <Moon />}
      </Button>
    </Tooltip>
  )
}
