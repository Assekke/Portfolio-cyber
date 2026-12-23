import { useState } from 'react'

// Показывает изображение или заглушку при отсутствии аватара.
export default function AvatarImage({ source, alt }) {
  const [failedSource, setFailedSource] = useState(null)

  return (
    <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-background">
      {source && source !== failedSource ? (
        <img src={source} alt={alt} className="size-full object-cover" onError={() => setFailedSource(source)} />
      ) : (
        <span className="px-2 text-center text-xs text-muted-foreground">Нет аватара</span>
      )}
    </div>
  )
}
