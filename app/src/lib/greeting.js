export const dailyTips = [
  'Разминайтесь перед тренировкой.',
  'Делайте перерывы между играми.',
  'Обсуждайте тактику с командой.',
  'Разбирайте свои матчи после игры.',
  'Высыпайтесь перед соревнованиями.',
  'Чтоб не тильтовать ЗНАЙ! Мы все нубы, а ты тем более!)',
]

// Выбирает приветствие по местному часу устройства.
export function currentGreeting(hour = new Date().getHours()) {
  if (hour < 12) return 'Доброе утро'
  if (hour < 18) return 'Добрый день'
  return 'Добрый вечер'
}

// Выбирает первый совет при открытии страницы.
export function randomTipIndex() {
  return Math.floor(Math.random() * dailyTips.length)
}
