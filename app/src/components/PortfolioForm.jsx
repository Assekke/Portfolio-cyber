import { useState } from 'react'
import PortfolioField from './PortfolioField.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent, CardHeader } from './ui/card.jsx'
import { portfolioFields } from '../lib/portfolio.js'

// Показывает редактор основных полей портфолио.
export default function PortfolioForm({ portfolio, onChange, onSave, onCancel }) {
  const [submitted, setSubmitted] = useState(false)

  // Проверяет обязательный никнейм и передаёт черновик на сохранение.
  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (!portfolio.nickname.trim()) {
      event.currentTarget.elements.namedItem('nickname').focus()
      return
    }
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
              {portfolioFields.map((field) => (
                <PortfolioField
                  key={field.name}
                  id={`portfolio-${field.name}`}
                  field={field}
                  value={portfolio[field.name]}
                  onChange={onChange}
                  required={field.name === 'nickname'}
                  error={field.name === 'nickname' && submitted && !portfolio.nickname.trim() ? 'Введите никнейм.' : undefined}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" className="min-h-11 px-4">Сохранить</Button>
              {onCancel && (
                <Button type="button" variant="outline" className="min-h-11 px-4" onClick={() => {
                  setSubmitted(false)
                  onCancel()
                }}>Отмена</Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  )
}
