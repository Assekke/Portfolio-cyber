import AvatarImage from './AvatarImage.jsx'
import PortfolioRecords from './PortfolioRecords.jsx'
import { Badge } from './ui/badge.jsx'
import { Button } from './ui/button.jsx'
import { Card } from './ui/card.jsx'
import { isDota } from '../lib/dota.js'
import { portfolioFields } from '../lib/portfolio.js'
import { recordGroups } from '../lib/records.js'

// Показывает сохранённое портфолио и открывает его редактор.
export default function PortfolioCard({ portfolio, greeting, onEdit, editing = false, children }) {
  const additionalRoles = portfolio.additionalRoles ?? []
  const Title = editing ? 'p' : 'h1'

  return (
    <section aria-labelledby="portfolio-title" className="space-y-4 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-end justify-between gap-4" data-print-summary>
        <div className="flex min-w-0 items-center gap-4">
          <AvatarImage source={portfolio.avatar} alt="Аватар игрока" />
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-widest text-accent-ink">ПОРТФОЛИО КИБЕРСПОРТСМЕНА</p>
            <Title id="portfolio-title" tabIndex={-1} className="mt-2 whitespace-pre-wrap text-headline font-bold leading-tight">{portfolio.nickname}</Title>
            {greeting && <p className="mt-2 print:hidden">{greeting}</p>}
          </div>
        </div>
        <Button type="button" className="min-h-11 px-4 print:hidden" onClick={onEdit}>Редактировать</Button>
      </div>
      {children}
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
        {isDota(portfolio.discipline) && (
          <>
            <Card className="min-w-0 gap-2 px-4 py-4">
              <dt className="text-sm text-muted-foreground">Дополнительные роли</dt>
              <dd className="flex flex-wrap gap-2">
                {additionalRoles.length > 0 ? additionalRoles.map((role) => (
                  <Badge key={role} variant="outline" className="h-auto max-w-full whitespace-pre-wrap px-2 py-1 text-sm">{role}</Badge>
                )) : 'Не указаны'}
              </dd>
            </Card>
            <Card className="min-w-0 gap-2 px-4 py-4">
              <dt className="text-sm text-muted-foreground">Dotabuff</dt>
              <dd>
                {portfolio.dotabuff ? (
                  <a
                    href={portfolio.dotabuff}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-accent-ink underline underline-offset-4 [overflow-wrap:anywhere]"
                  >
                    {portfolio.dotabuff}
                  </a>
                ) : 'Не указано'}
              </dd>
            </Card>
          </>
        )}
      </dl>
      {recordGroups.map((group) => (
        <PortfolioRecords key={group.name} group={group} records={portfolio[group.name] ?? []} />
      ))}
    </section>
  )
}
