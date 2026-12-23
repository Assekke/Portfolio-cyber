import { useRef, useState } from 'react'
import { dateFromInput, dateToInput } from '../lib/records.js'
import { useBeforeUnload } from '../lib/useBeforeUnload.js'
import PortfolioField from './PortfolioField.jsx'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './ui/dialog.jsx'

// Показывает форму записи или запрос на её удаление.
export default function RecordDialog({ group, record, removing, onApply, onRemove, onClose, onCloseAutoFocus }) {
  const initial = Object.fromEntries(group.fields.map(({ name, type }) => {
    const value = record?.[name] ?? ''
    return [name, type === 'date' ? dateToInput(value) : value]
  }))
  const [values, setValues] = useState(initial)
  const [error, setError] = useState(null)
  const cancelButton = useRef(null)
  useBeforeUnload(!removing && group.fields.some(({ name }) => initial[name] !== values[name]))

  // Проверяет даты и обязательные поля перед изменением черновика.
  function handleSubmit(event) {
    event.preventDefault()
    const controls = event.currentTarget.elements
    const entry = { ...record }
    for (const { name, type } of group.fields) {
      entry[name] = type === 'date' ? dateFromInput(values[name]) : values[name]
    }

    const badDate = group.fields.find(({ type, name }) => type === 'date' && controls.namedItem(name).validity.badInput)
    const issue = badDate ? { field: badDate.name, text: 'Введите существующую дату.' } : group.validate(entry)
    if (issue) {
      setError(issue)
      controls.namedItem(issue.field)?.focus()
      return
    }
    onApply({ ...entry, id: record?.id ?? crypto.randomUUID() })
  }

  // Обновляет значение поля и очищает прежнее сообщение об ошибке.
  function changeField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    setError(null)
  }

  return (
    <Dialog open onOpenChange={(open) => {
      if (!open) onClose()
    }}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto border border-border [overflow-wrap:anywhere]"
        onOpenAutoFocus={(event) => {
          if (removing) {
            event.preventDefault()
            cancelButton.current?.focus()
          }
        }}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        {removing ? (
          <>
            <DialogTitle className="text-lg font-bold">{group.remove}?</DialogTitle>
            <DialogDescription>Запись «{record[group.titleField]}» будет удалена из списка. Затем нажмите «Сохранить» в редакторе.</DialogDescription>
            <div className="flex flex-wrap justify-end gap-2">
              <DialogClose asChild>
                <Button ref={cancelButton} type="button" variant="outline" className="min-h-11 px-4">Отмена</Button>
              </DialogClose>
              <Button type="button" variant="destructive" className="min-h-11 px-4" onClick={onRemove}>Удалить</Button>
            </div>
          </>
        ) : (
          <>
            <DialogTitle className="text-lg font-bold">{record ? group.edit : group.add}</DialogTitle>
            <DialogDescription>{group.dateHint}</DialogDescription>
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {group.fields.map((field) => (
                <PortfolioField
                  key={field.name}
                  id={`${group.name}-${field.name}`}
                  field={field}
                  type={field.type}
                  required={field.required}
                  value={values[field.name]}
                  onChange={changeField}
                  error={error?.field === field.name ? error.text : undefined}
                />
              ))}
              <div className="flex flex-wrap justify-end gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="outline" className="min-h-11 px-4">Отмена</Button>
                </DialogClose>
                <Button type="submit" className="min-h-11 px-4">{record ? 'Применить изменения' : 'Добавить в список'}</Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
