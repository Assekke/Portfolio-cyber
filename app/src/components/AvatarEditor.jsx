import { useEffect, useRef, useState } from 'react'
import { avatarTypes, readAvatar } from '../lib/avatar.js'
import AvatarImage from './AvatarImage.jsx'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

// Загружает, заменяет и удаляет аватар в черновике.
export default function AvatarEditor({ source, busy, onChange, onBusyChange }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const requestId = useRef(0)
  const input = useRef(null)

  useEffect(() => () => {
    requestId.current += 1
  }, [])

  // Проверяет файл и применяет результат только от последнего выбора.
  async function chooseAvatar(event) {
    const file = event.currentTarget.files[0]
    if (!file) return
    event.currentTarget.value = ''
    const request = ++requestId.current
    setError('')
    setMessage('Проверяем изображение…')
    onBusyChange(true)

    try {
      const source = await readAvatar(file)
      if (request !== requestId.current) return
      onChange(source)
      setMessage('Аватар выбран. Нажмите «Сохранить».')
    } catch (failure) {
      if (request !== requestId.current) return
      setMessage('')
      setError(failure.message || 'Не удалось прочитать изображение.')
    } finally {
      if (request === requestId.current) onBusyChange(false)
    }
  }

  // Отменяет проверку файла и очищает аватар черновика.
  function removeAvatar() {
    requestId.current += 1
    onBusyChange(false)
    onChange('')
    setError('')
    setMessage('Аватар удалён из формы. Нажмите «Сохранить».')
    input.current?.focus()
  }

  return (
    <fieldset className="min-w-0 rounded-lg border border-border px-3 pb-3" aria-busy={busy}>
      <legend className="px-1 text-sm font-medium">Аватар</legend>
      <div className="mt-2 flex flex-wrap items-start gap-4">
        <AvatarImage source={source} alt="Предпросмотр аватара" />
        <div className="min-w-0 flex-1 basis-48 space-y-2">
          <Label htmlFor="portfolio-avatar">Загрузить или заменить аватар</Label>
          <Input
            ref={input}
            id="portfolio-avatar"
            type="file"
            accept={avatarTypes.join(',')}
            className="min-h-11 bg-background"
            aria-describedby={error ? 'avatar-hint avatar-error' : 'avatar-hint'}
            aria-invalid={Boolean(error)}
            onChange={chooseAvatar}
          />
          <p id="avatar-hint" className="text-sm text-muted-foreground">JPEG, PNG или WebP до 2 МБ.</p>
          <Button type="button" variant="outline" className="min-h-11 px-4" disabled={!source && !busy} onClick={removeAvatar}>
            Удалить аватар
          </Button>
          {message && <p role="status" className="text-sm">{message}</p>}
          {error && <p id="avatar-error" role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      </div>
    </fieldset>
  )
}
