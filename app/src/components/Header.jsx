// Показывает название сайта и место хранения портфолио.
export default function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-[960px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-xs sm:px-6">
        <span aria-hidden="true" className="text-2xl font-bold leading-none text-primary">/</span>
        <span className="font-bold tracking-widest">ПОРТФОЛИО ИГРОКА</span>
        <span className="ml-6 basis-full text-muted-foreground sm:ml-auto sm:basis-auto">Хранится на вашем устройстве</span>
      </div>
    </header>
  )
}
