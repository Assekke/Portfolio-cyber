import BrandLogo from './BrandLogo.jsx'
import { Button } from './ui/button.jsx'

// Показывает название сайта, логотип и переключатель темы.
export default function Header({ theme, onThemeChange }) {
  const light = theme === 'light'
  return (
    <header className="border-b border-border print:hidden">
      <div className="mx-auto flex max-w-[960px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-xs sm:px-6">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="text-2xl font-bold leading-none text-accent-ink">/</span>
          <span className="font-bold tracking-widest">ПОРТФОЛИО ИГРОКА</span>
        </div>
        <BrandLogo className="hidden h-auto w-28 sm:block" />
        <Button
          type="button"
          variant="outline"
          role="switch"
          aria-label="Светлая тема"
          aria-checked={light}
          className="ml-auto min-h-11 gap-2 px-2 text-xs print:hidden"
          onClick={() => onThemeChange(light ? 'dark' : 'light')}
        >
          <span aria-hidden="true">Тёмная</span>
          <span aria-hidden="true" className="relative h-5 w-10 rounded-full border border-border bg-muted">
            <span className={`absolute top-0.5 left-0.5 size-3.5 rounded-full bg-accent-ink transition-transform ${light ? 'translate-x-5' : ''}`} />
          </span>
          <span aria-hidden="true">Светлая</span>
        </Button>
        <span className="ml-4 basis-full text-muted-foreground md:ml-auto md:basis-auto">Хранится на вашем устройстве</span>
      </div>
    </header>
  )
}
