import { useId, useRef, useState } from 'react'
import RecordDialog from './RecordDialog.jsx'
import { Button } from './ui/button.jsx'
import { Card } from './ui/card.jsx'

// Показывает команды или достижения, добавляя действия в режиме редактирования.
export default function PortfolioRecords({ group, records, onChange }) {
  const headingId = useId()
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const addButton = useRef(null)
  const returnFocus = useRef(null)

  // Запоминает кнопку, с которой открыто окно.
  function openDialog(trigger, record, removing = false) {
    returnFocus.current = trigger
    setDialog({ record, removing })
  }

  // Добавляет или заменяет запись только в черновике.
  function applyRecord(record) {
    if (dialog.record) {
      onChange(records.map((item) => item.id === record.id ? record : item))
      setNotice('Запись изменена.')
    } else {
      onChange([...records, record])
      setNotice(group.added)
    }
    setDialog(null)
  }

  // Удаляет выбранную запись только из черновика.
  function removeRecord() {
    onChange(records.filter(({ id }) => id !== dialog.record.id))
    returnFocus.current = addButton.current
    setNotice('Запись удалена.')
    setDialog(null)
  }

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="text-title font-bold">{group.title}</h2>
        {onChange && (
          <Button ref={addButton} type="button" variant="outline" className="min-h-11 px-4" onClick={(event) => openDialog(event.currentTarget, null)}>
            {group.add}
          </Button>
        )}
      </div>
      {records.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {records.map((record) => (
            <li key={record.id} className="min-w-0">
              <Card className="h-full min-w-0 gap-2 px-4 py-4 [overflow-wrap:anywhere]">
                <h3 className="whitespace-pre-wrap font-bold">{record[group.titleField]}</h3>
                <p className="whitespace-pre-wrap text-sm">{group.detail(record)}</p>
                <p className="text-sm text-muted-foreground">{group.dates(record)}</p>
                {onChange && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 px-3"
                      aria-label={`${group.edit} «${record[group.titleField]}»`}
                      onClick={(event) => openDialog(event.currentTarget, record)}
                    >
                      Редактировать
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 px-3"
                      aria-label={`${group.remove} «${record[group.titleField]}»`}
                      onClick={(event) => openDialog(event.currentTarget, record, true)}
                    >
                      Удалить
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{group.empty}</p>
      )}
      {notice && <p role="status" className="text-sm">{notice} Нажмите «Сохранить» в редакторе.</p>}
      {dialog && (
        <RecordDialog
          group={group}
          record={dialog.record}
          removing={dialog.removing}
          onApply={applyRecord}
          onRemove={removeRecord}
          onClose={() => setDialog(null)}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnFocus.current?.focus()
          }}
        />
      )}
    </section>
  )
}
