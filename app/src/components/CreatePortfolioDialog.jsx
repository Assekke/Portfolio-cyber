import { useRef, useState } from 'react'
import PortfolioField from './PortfolioField.jsx'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import { portfolioFields } from '../lib/portfolio.js'
import { useBeforeUnload } from '../lib/useBeforeUnload.js'

const fields = [portfolioFields[1], portfolioFields[0]]
const emptyValues = { discipline: '', nickname: '' }
const errors = { discipline: 'Введите название игры.', nickname: 'Введите никнейм.' }

// Запрашивает игру и никнейм перед созданием черновика.
export default function CreatePortfolioDialog({ open, onOpen, onClose, onCreate }) {
  const [values, setValues] = useState(emptyValues)
  const [submitted, setSubmitted] = useState(false)
  const created = useRef(false)
  const trigger = useRef(null)
  useBeforeUnload(open && (values.discipline !== '' || values.nickname !== ''))

  // Передаёт запрос на открытие или закрывает окно создания.
  function changeOpen(nextOpen) {
    if (nextOpen) onOpen(trigger.current)
    else onClose()
  }

  // Проверяет поля и открывает черновик.
  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    const missing = fields.find(({ name }) => !values[name].trim())
    if (missing) {
      event.currentTarget.elements.namedItem(missing.name).focus()
      return
    }
    onCreate(values)
    created.current = true
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button ref={trigger} type="button" className="min-h-11 px-4">Создать портфолио</Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto border border-border"
        onCloseAutoFocus={(event) => {
          setValues(emptyValues)
          setSubmitted(false)
          if (!created.current) return
          created.current = false
          const nickname = document.getElementById('portfolio-nickname')
          if (nickname) {
            event.preventDefault()
            nickname.focus()
          }
        }}
      >
        <DialogTitle className="text-lg font-bold">Новое портфолио</DialogTitle>
        <DialogDescription>Укажите игру и никнейм.</DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          {fields.map((field) => (
            <PortfolioField
              key={field.name}
              id={`new-${field.name}`}
              field={field}
              value={values[field.name]}
              onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
              required
              error={submitted && !values[field.name].trim() ? errors[field.name] : undefined}
            />
          ))}
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="min-h-11 px-4">Отмена</Button>
            </DialogClose>
            <Button type="submit" className="min-h-11 px-4">Создать</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
