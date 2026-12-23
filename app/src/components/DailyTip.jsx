import { useId } from 'react'
import { Button } from './ui/button.jsx'
import { Card } from './ui/card.jsx'

// Показывает совет и управляет видимостью его текста.
export default function DailyTip({ text, expanded, onToggle, onNext }) {
  const contentId = useId()

  return (
    <Card className="gap-2 border border-accent-ink px-4 py-3 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-accent-ink">Совет дня</h2>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 px-3"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={onToggle}
        >
          {expanded ? 'Свернуть' : 'Развернуть'}
        </Button>
      </div>
      <div id={contentId} hidden={!expanded} className="space-y-2">
        <p aria-live="polite">{text}</p>
        <Button type="button" variant="outline" className="min-h-11 px-3" onClick={onNext}>Ещё совет</Button>
      </div>
    </Card>
  )
}
