import { Badge } from './ui/badge.jsx'
import { Button } from './ui/button.jsx'
import { Card } from './ui/card.jsx'
import { portfolioFields } from '../lib/portfolio.js'

// Показывает сохранённое портфолио и открывает его редактор.
export default function PortfolioCard({ portfolio, onEdit }) {
  return (
    <section aria-labelledby="portfolio-title" className="space-y-4 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-widest text-primary">ПОРТФОЛИО КИБЕРСПОРТСМЕНА</p>
          <h1 id="portfolio-title" className="mt-2 whitespace-pre-wrap text-headline font-bold leading-tight">{portfolio.nickname}</h1>
        </div>
        <Button type="button" className="min-h-11 px-4" onClick={onEdit}>Редактировать</Button>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        {portfolioFields.slice(1).map(({ name, label }) => (
          <Card key={name} className="min-w-0 gap-2 px-4 py-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="whitespace-pre-wrap">
              {name === 'role' && portfolio.role.trim() ? (
                <Badge variant="outline" className="h-auto max-w-full whitespace-pre-wrap px-2 py-1 text-sm">
                  {portfolio.role}
                </Badge>
              ) : (portfolio[name].trim() ? portfolio[name] : 'Не указано')}
            </dd>
          </Card>
        ))}
      </dl>
    </section>
  )
}
