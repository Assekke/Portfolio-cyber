import { dotaRoles, showsDotaFields, validDotabuff } from './dota.js'

export const portfolioFields = [
  { name: 'nickname', label: 'Никнейм' },
  { name: 'discipline', label: 'Игровая дисциплина' },
  { name: 'role', label: 'Роль' },
  { name: 'statistics', label: 'Статистика', multiline: true },
  { name: 'achievements', label: 'Достижения — свободный текст', multiline: true },
  { name: 'contacts', label: 'Контакты', multiline: true },
]

export const emptyDraft = Object.fromEntries(portfolioFields.map(({ name }) => [name, '']))

const storageKey = 'esports-player-portfolios-v2'
const legacyKey = 'esports-player-portfolio-v1'
const readError = 'Не удалось прочитать портфолио. Прежние данные защищены от перезаписи.'

// Создаёт черновик в формате корневой страницы.
export function makePortfolio(values = {}, id = crypto.randomUUID()) {
  return {
    ...emptyDraft,
    avatar: '',
    accentColor: '#fa8072',
    theme: 'dark',
    teams: [],
    achievementCards: [],
    additionalRoles: [],
    dotabuff: '',
    ...values,
    id,
  }
}

// Проверяет дату из сохранённой записи и возвращает число для сравнения.
function dateValue(value) {
  const parts = typeof value === 'string' && /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  if (!parts) return null
  const [day, month, year] = parts.slice(1).map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (year < 1 || day < 1 || !(day <= days[month - 1])) return null
  return year * 10000 + month * 100 + day
}

// Проверяет записи, принимая только уникальные непустые идентификаторы.
function validRecords(records, validRecord) {
  if (!Array.isArray(records)) return false
  const ids = new Set()
  for (const record of records) {
    if (!record || typeof record.id !== 'string' || !record.id || ids.has(record.id) ||
        !validRecord(record)) return false
    ids.add(record.id)
  }
  return true
}

// Проверяет поля сохранённой команды.
function validTeam(team) {
  const start = dateValue(team.startDate)
  const end = dateValue(team.endDate)
  return typeof team.name === 'string' && team.name.trim() && typeof team.role === 'string' &&
    start !== null && (team.endDate === '' || (end !== null && end >= start))
}

// Проверяет поля сохранённой карточки достижения.
function validAchievement(card) {
  return typeof card.title === 'string' && card.title.trim() &&
    typeof card.place === 'string' && card.place.trim() && dateValue(card.date) !== null
}

// Проверяет основные и необязательные поля сохранённого портфолио.
function validPortfolio(portfolio) {
  if (!portfolio || !portfolioFields.every(({ name }) => typeof portfolio[name] === 'string') ||
      !portfolio.nickname.trim()) return false

  const { avatar, accentColor, theme, additionalRoles, dotabuff, teams, achievementCards } = portfolio
  const maxAvatarLength = Math.ceil(2 * 1024 * 1024 / 3) * 4 + 32

  return (avatar === undefined || avatar === '' ||
    (typeof avatar === 'string' && avatar.length <= maxAvatarLength &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar))) &&
    (accentColor === undefined || (typeof accentColor === 'string' && /^#[a-f\d]{6}$/i.test(accentColor))) &&
    (theme === undefined || theme === 'dark' || theme === 'light') &&
    (additionalRoles === undefined || (Array.isArray(additionalRoles) &&
      additionalRoles.every((role) => dotaRoles.some(({ name }) => name === role)) &&
      new Set(additionalRoles).size === additionalRoles.length)) &&
    (dotabuff === undefined || validDotabuff(dotabuff)) &&
    (teams === undefined || validRecords(teams, validTeam)) &&
    (achievementCards === undefined || validRecords(achievementCards, validAchievement))
}

// Проверяет поля, видимые в редакторе, перед любым сохранением.
export function validateDraft(draft) {
  if (!draft.nickname.trim()) return { field: 'nickname', text: 'Введите никнейм.' }
  if (showsDotaFields(draft.discipline) && !validDotabuff((draft.dotabuff ?? '').trim())) {
    return { field: 'dotabuff', text: 'Введите ссылку HTTPS на сайт dotabuff.com.' }
  }
  return null
}

// Создаёт состояние с сохранённым черновиком, сохраняя остальные портфолио.
export function withPortfolioDraft(data, draft) {
  const dotabuff = (draft.dotabuff ?? '').trim()
  const previous = data.portfolios.find(({ id }) => id === draft.id)
  const portfolio = {
    ...draft,
    id: draft.id ?? crypto.randomUUID(),
    dotabuff: validDotabuff(dotabuff) ? dotabuff : (previous?.dotabuff ?? ''),
  }
  if (showsDotaFields(portfolio.discipline) && portfolio.additionalRoles?.includes(portfolio.role)) {
    portfolio.additionalRoles = portfolio.additionalRoles.filter((role) => role !== portfolio.role)
  }
  const portfolios = previous
    ? data.portfolios.map((item) => item.id === portfolio.id ? portfolio : item)
    : [...data.portfolios, makePortfolio(portfolio, portfolio.id)]

  return { ...data, activeId: portfolio.id, portfolios }
}

// Читает портфолио и запоминает исходную запись для безопасного сохранения.
function loadPortfolios() {
  const empty = { version: 2, activeId: null, portfolios: [] }
  try {
    const snapshot = localStorage.getItem(storageKey)
    if (snapshot !== null) {
      const data = JSON.parse(snapshot)
      if (data?.version !== 2 || !validRecords(data.portfolios, validPortfolio) ||
          !(data.portfolios.length ? data.portfolios.some(({ id }) => id === data.activeId) : data.activeId === null)) {
        return { data: empty, error: readError }
      }
      return { data, snapshot }
    }

    const legacySnapshot = localStorage.getItem(legacyKey)
    if (legacySnapshot === null) return { data: empty, snapshot, legacySnapshot }
    const legacy = JSON.parse(legacySnapshot)
    if (!validPortfolio(legacy)) return { data: empty, error: readError }

    const portfolio = makePortfolio(legacy)
    return {
      data: { version: 2, activeId: portfolio.id, portfolios: [portfolio] },
      snapshot,
      legacySnapshot,
    }
  } catch {
    return { data: empty, error: readError }
  }
}

// Сохраняет состояние только при совпадении с исходной записью.
export function savePortfolios(current, data) {
  if (current.error) return { error: current.error }
  try {
    const snapshot = localStorage.getItem(storageKey)
    if (snapshot !== current.snapshot ||
        (snapshot === null && localStorage.getItem(legacyKey) !== current.legacySnapshot)) {
      return { error: 'Портфолио изменено в другой вкладке. Скопируйте введённые данные и обновите страницу.' }
    }
  } catch {
    return { error: readError }
  }

  try {
    const snapshot = JSON.stringify(data)
    localStorage.setItem(storageKey, snapshot)
    return { data, snapshot }
  } catch {
    return { error: 'Не удалось сохранить портфолио. Проверьте доступ к хранилищу и свободное место.' }
  }
}

// Переносит старый формат при запуске и оставляет исходную запись доступной.
export function initializePortfolios() {
  const stored = loadPortfolios()
  if (!stored.legacySnapshot) return stored

  const result = savePortfolios(stored, stored.data)
  if (result.error) return { ...stored, migrationMessage: { error: result.error } }
  return result
}
