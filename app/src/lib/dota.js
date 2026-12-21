export const dotaRoles = [
  { name: 'Кэрри', label: 'Кэрри — позиция 1', color: '#a92b39' },
  { name: 'Мидер', label: 'Мидер — позиция 2', color: '#e99a45' },
  { name: 'Оффлейнер', label: 'Оффлейнер — позиция 3', color: '#a77ae3' },
  { name: 'Саппорт', label: 'Саппорт — позиция 4', color: '#55a9d8' },
  { name: 'Полная поддержка', label: 'Полная поддержка — позиция 5', color: '#69b985' },
]

// Распознаёт Dota 2 по названию дисциплины.
export function isDota(discipline) {
  return /^(?:dota|дота)\s*2$/i.test(discipline.trim())
}

// Показывает поля Dota 2 и при пустой дисциплине, как на старой странице.
export function showsDotaFields(discipline) {
  return !discipline.trim() || isDota(discipline)
}

// Проверяет необязательный адрес Dotabuff по правилам старой страницы.
export function validDotabuff(value) {
  if (value === '') return true
  if (typeof value !== 'string') return false

  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['dotabuff.com', 'www.dotabuff.com', 'ru.dotabuff.com'].includes(url.hostname) &&
      !url.username && !url.password && !url.port
  } catch {
    return false
  }
}

// Возвращает сохранённые портфолио Dota 2 с выбранной основной или дополнительной ролью.
export function findDotaPlayers(portfolios, role) {
  return portfolios.filter((portfolio) => isDota(portfolio.discipline) &&
    (!role || portfolio.role === role || portfolio.additionalRoles?.includes(role)))
}
