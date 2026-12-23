import { useState } from 'react'
import { feedbackError } from '../lib/feedback.js'
import PortfolioField from './PortfolioField.jsx'
import { Button } from './ui/button.jsx'
import { Card } from './ui/card.jsx'

const fields = [
  { name: 'name', label: 'Имя', type: 'text' },
  { name: 'email', label: 'E-mail', type: 'email' },
  { name: 'phone', label: 'Номер', type: 'tel' },
  { name: 'message', label: 'Сообщение', multiline: true, rows: 4 },
]
const emptyValues = { name: '', email: '', phone: '', message: '' }

// Проверяет обратную связь и показывает результат в браузере.
export default function FeedbackForm() {
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  // Перепроверяет поле, для которого уже показана ошибка.
  function changeField(name, value, control) {
    const error = feedbackError(name, value, control.validity.typeMismatch)
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => current[name] ? { ...current, [name]: error } : current)
  }

  // Проверяет все поля и очищает их только после успешной проверки.
  function handleSubmit(event) {
    event.preventDefault()
    const controls = event.currentTarget.elements
    const emailMismatch = controls.namedItem('email').validity.typeMismatch
    const nextErrors = Object.fromEntries(fields.map(({ name }) =>
      [name, feedbackError(name, values[name], emailMismatch)]
    ))
    setErrors(nextErrors)
    const invalid = fields.find(({ name }) => nextErrors[name])
    setSent(!invalid)
    if (invalid) {
      controls.namedItem(invalid.name).focus()
    } else {
      setValues(emptyValues)
    }
  }

  return (
    <section className="space-y-4 print:hidden" aria-labelledby="feedback-title">
      <h2 id="feedback-title" className="text-title font-bold">Обратная связь</h2>
      <Card className="px-4">
        <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
          {fields.map((field) => (
            <PortfolioField
              key={field.name}
              id={`feedback-${field.name}`}
              field={field}
              type={field.type}
              value={values[field.name]}
              onChange={changeField}
              error={errors[field.name]}
            />
          ))}
          <Button type="submit" className="min-h-11 px-4">Отправить</Button>
        </form>
      </Card>
      {sent && <p role="status" className="text-sm">Спасибо, сообщение получено</p>}
    </section>
  )
}
