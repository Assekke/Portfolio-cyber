// Проверяет календарную дату и возвращает число для сравнения.
export function dateValue(value) {
  const parts = typeof value === 'string' && /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  if (!parts) return null
  const [day, month, year] = parts.slice(1).map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (year < 1 || day < 1 || !(day <= days[month - 1])) return null
  return year * 10000 + month * 100 + day
}

// Переводит сохранённую дату в формат поля date.
export function dateToInput(value) {
  const parts = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  return parts ? `${parts[3]}-${parts[2]}-${parts[1]}` : ''
}

// Переводит значение поля date в формат ДД.ММ.ГГГГ.
export function dateFromInput(value) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return parts ? `${parts[3]}.${parts[2]}.${parts[1]}` : value
}

// Проверяет название и период участия в команде.
export function validateTeam(team) {
  if (typeof team.name !== 'string' || !team.name.trim()) {
    return { field: 'name', text: 'Введите название команды.' }
  }
  if (!team.startDate) return { field: 'startDate', text: 'Введите дату начала участия.' }
  const start = dateValue(team.startDate)
  const end = dateValue(team.endDate)
  if (start === null) return { field: 'startDate', text: 'Введите существующую дату начала.' }
  if (team.endDate !== '' && end === null) return { field: 'endDate', text: 'Введите существующую дату окончания.' }
  if (end !== null && end < start) return { field: 'endDate', text: 'Дата окончания не может быть раньше даты начала.' }
  return null
}

// Проверяет название турнира, место и дату достижения.
export function validateAchievement(card) {
  if (typeof card.title !== 'string' || !card.title.trim()) {
    return { field: 'title', text: 'Введите название турнира.' }
  }
  if (typeof card.place !== 'string' || !card.place.trim()) {
    return { field: 'place', text: 'Введите занятое место.' }
  }
  if (!card.date) return { field: 'date', text: 'Введите дату достижения.' }
  if (dateValue(card.date) === null) return { field: 'date', text: 'Введите существующую дату достижения.' }
  return null
}

export const recordGroups = [
  {
    name: 'teams',
    title: 'Команды',
    titleField: 'name',
    empty: 'Команды пока не добавлены.',
    add: 'Добавить команду',
    edit: 'Редактировать команду',
    remove: 'Удалить команду',
    added: 'Команда добавлена.',
    dateHint: 'Даты — ДД.ММ.ГГГГ. Без даты окончания — «По настоящее время».',
    fields: [
      { name: 'name', label: 'Название команды', required: true },
      { name: 'role', label: 'Роль' },
      { name: 'startDate', label: 'Дата начала', type: 'date', required: true },
      { name: 'endDate', label: 'Дата окончания', type: 'date' },
    ],
    validate: validateTeam,
    detail: (team) => `Роль: ${team.role.trim() ? team.role : 'Не указана'}`,
    dates: (team) => `${team.startDate} — ${team.endDate || 'По настоящее время'}`,
  },
  {
    name: 'achievementCards',
    title: 'Карточки достижений',
    titleField: 'title',
    empty: 'Карточки достижений пока не добавлены.',
    add: 'Добавить достижение',
    edit: 'Редактировать достижение',
    remove: 'Удалить достижение',
    added: 'Достижение добавлено.',
    dateHint: 'Дата — ДД.ММ.ГГГГ.',
    fields: [
      { name: 'title', label: 'Название турнира', required: true },
      { name: 'place', label: 'Занятое место', required: true },
      { name: 'date', label: 'Дата', type: 'date', required: true },
    ],
    validate: validateAchievement,
    detail: (card) => `Место: ${card.place}`,
    dates: (card) => card.date,
  },
]
