import { useEffect } from 'react'

// Включает предупреждение браузера только пока есть несохранённые изменения.
export function useBeforeUnload(enabled) {
  useEffect(() => {
    if (!enabled) return

    // Просит браузер подтвердить перезагрузку или закрытие вкладки.
    function warn(event) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [enabled])
}
