import { Fragment } from 'react'
import AvatarEditor from './AvatarEditor.jsx'
import DotaFields from './DotaFields.jsx'
import DotaRoleSelect from './DotaRoleSelect.jsx'
import PortfolioField from './PortfolioField.jsx'
import PortfolioRecords from './PortfolioRecords.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent, CardHeader } from './ui/card.jsx'
import { showsDotaFields } from '../lib/dota.js'
import { portfolioFields } from '../lib/portfolio.js'
import { recordGroups } from '../lib/records.js'

// Показывает редактор основных полей портфолио.
export default function PortfolioForm({ portfolio, onChange, onSave, onCancel, error, avatarBusy, onAvatarBusyChange }) {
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
        <CardContent className="space-y-4">
          <form id="portfolio-editor" className="space-y-4" onSubmit={handleSubmit} noValidate>
            <AvatarEditor
              source={portfolio.avatar}
              busy={avatarBusy}
              onChange={(source) => onChange('avatar', source)}
              onBusyChange={onAvatarBusyChange}
            />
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
          </form>
          {recordGroups.map((group) => (
            <PortfolioRecords
              key={group.name}
              group={group}
              records={portfolio[group.name] ?? []}
              onChange={(records) => onChange(group.name, records)}
            />
          ))}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" form="portfolio-editor" className="min-h-11 px-4">Сохранить</Button>
            {onCancel && (
              <Button type="button" variant="outline" className="min-h-11 px-4" onClick={onCancel}>Отмена</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
