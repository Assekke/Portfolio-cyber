import { Fragment } from 'react'
import DotaFields from './DotaFields.jsx'
import DotaRoleSelect from './DotaRoleSelect.jsx'
import PortfolioField from './PortfolioField.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent, CardHeader } from './ui/card.jsx'
import { showsDotaFields } from '../lib/dota.js'
import { portfolioFields } from '../lib/portfolio.js'

// Показывает редактор основных полей портфолио.
export default function PortfolioForm({ portfolio, onChange, onSave, onCancel, error }) {
  const useDotaFields = showsDotaFields(portfolio.discipline)

  // Передаёт черновик на проверку и сохранение.
  function handleSubmit(event) {
    event.preventDefault()
    onSave()
  }

  return (
    <section aria-labelledby="editor-title">
      <Card>
        <CardHeader>
          <h1 id="editor-title" className="text-headline font-bold leading-tight">Расскажите о себе</h1>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              {portfolioFields.map((field) => field.name === 'role' && useDotaFields ? (
                <Fragment key={field.name}>
                  <DotaRoleSelect
                    id="portfolio-role"
                    label={field.label}
                    emptyLabel="Не указана"
                    value={portfolio.role}
                    onChange={(value) => onChange('role', value)}
                  />
                  <DotaFields
                    portfolio={portfolio}
                    onChange={onChange}
                    error={error?.field === 'dotabuff' ? error.text : undefined}
                  />
                </Fragment>
              ) : (
                <PortfolioField
                  key={field.name}
                  id={`portfolio-${field.name}`}
                  field={field}
                  value={portfolio[field.name]}
                  onChange={onChange}
                  required={field.name === 'nickname'}
                  error={error?.field === field.name ? error.text : undefined}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" className="min-h-11 px-4">Сохранить</Button>
              {onCancel && (
                <Button type="button" variant="outline" className="min-h-11 px-4" onClick={onCancel}>Отмена</Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  )
}
