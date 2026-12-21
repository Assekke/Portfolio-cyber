import { useRef } from 'react'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './ui/dialog.jsx'

// Даёт сохранить черновик, отказаться от правок или остаться в редакторе.
export default function UnsavedChangesDialog({ open, onCancel, onContinue, onCloseAutoFocus }) {
  const cancelButton = useRef(null)

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (!nextOpen) onCancel()
    }}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto border border-border"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          cancelButton.current?.focus()
        }}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogTitle className="text-lg font-bold">Есть несохранённые изменения</DialogTitle>
        <DialogDescription>Сохранить изменения перед переходом?</DialogDescription>
        <div className="grid gap-2">
          <Button type="button" className="min-h-11 px-4" onClick={() => onContinue(true)}>
            Сохранить и продолжить
          </Button>
          <Button type="button" variant="outline" className="min-h-11 px-4" onClick={() => onContinue(false)}>
            Не сохранять
          </Button>
          <DialogClose asChild>
            <Button ref={cancelButton} type="button" variant="outline" className="min-h-11 px-4">Отмена</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
