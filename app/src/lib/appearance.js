import { dotaRoles, isDota } from './dota.js'

const themeKey = 'esports-site-theme'
const backgrounds = {
  dark: ['#1a1110', '#181e21', '#101618', '#273239'],
  light: ['#fff8f6', '#ffffff', '#e8eef1'],
}

// Читает выбор темы, сохранённый на этом адресе.
export function loadTheme() {
  try {
    const name = localStorage.getItem(themeKey) === 'light' ? 'light' : 'dark'
    return { name, error: '' }
  } catch {
    return { name: 'dark', error: 'Не удалось прочитать тему сайта. Выбрана тёмная тема.' }
  }
}

// Запоминает выбор темы и возвращает сообщение при ошибке записи.
export function saveTheme(name) {
  try {
    localStorage.setItem(themeKey, name)
    return ''
  } catch {
    return 'Не удалось сохранить тему сайта. После обновления она может измениться.'
  }
}

// Возвращает цвет основной позиции Dota 2 или базовый цвет страницы.
export function portfolioAccent({ discipline, role }) {
  if (isDota(discipline)) {
    const position = dotaRoles.find(({ name }) => name === role)
    if (position) return position.color
  }
  return '#fa8072'
}

// Разбирает шестизначный цвет на красный, зелёный и синий каналы.
function colorChannels(color) {
  return color.match(/[a-f\d]{2}/gi).map((channel) => Number.parseInt(channel, 16))
}

// Вычисляет относительную яркость цвета.
function luminance(color) {
  const [red, green, blue] = colorChannels(color).map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return red * 0.2126 + green * 0.7152 + blue * 0.0722
}

// Считает отношение контраста двух значений яркости.
function contrast(first, second) {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

// Подбирает оттенок акцента, читаемый на фоне выбранной темы.
export function readableAccent(color, theme) {
  const target = theme === 'light' ? 0 : 255
  const surfaces = backgrounds[theme].map(luminance)
  const channels = colorChannels(color)
  for (let step = 0; step <= 100; step += 1) {
    const ink = '#' + channels.map((channel) =>
      Math.round(channel + (target - channel) * step / 100).toString(16).padStart(2, '0')
    ).join('')
    const light = luminance(ink)
    if (surfaces.every((surface) => contrast(light, surface) >= 4.5)) return ink
  }
  return target === 0 ? '#000000' : '#ffffff'
}

// Применяет тему и акцент ко всей странице, включая диалоги.
export function applyAppearance(theme, color, root = document.documentElement) {
  const light = luminance(color)
  const useBlack = contrast(light, 0) >= contrast(light, 1)
  root.dataset.theme = theme
  root.style.setProperty('--portfolio-accent', color)
  root.style.setProperty('--portfolio-on-accent', useBlack ? '#000000' : '#ffffff')
  root.style.setProperty('--portfolio-hover-target', useBlack ? '#ffffff' : '#000000')
  root.style.setProperty('--portfolio-ink', readableAccent(color, theme))
}
