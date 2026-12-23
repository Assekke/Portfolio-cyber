import { useRef } from 'react'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

// Открывает экспорт и запрашивает сохранение изменённого портфолио.
export default function PortfolioExport({
  disabled, printing, open, onRequest, onCancel, onConfirm, onCloseAutoFocus,
}) {
  const cancelButton = useRef(null)

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (nextOpen) onRequest()
      else onCancel()
    }}>
      <DialogTrigger asChild>
        <Button type="button" className="min-h-11 px-4" disabled={disabled || printing}>
          {printing ? 'Готовим PDF…' : 'Скачать PDF'}
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto border border-border"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          cancelButton.current?.focus()
        }}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogTitle className="text-lg font-bold">Сохранить перед PDF?</DialogTitle>
        <DialogDescription>Сохраните изменения, чтобы они попали в PDF.</DialogDescription>
        <div className="flex flex-wrap justify-end gap-2">
          <DialogClose asChild>
            <Button ref={cancelButton} type="button" variant="outline" className="min-h-11 px-4">Отмена</Button>
          </DialogClose>
          <Button type="button" className="min-h-11 px-4" onClick={onConfirm}>Сохранить и открыть печать</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
