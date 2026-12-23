// Проверяет одно поле и возвращает подсказку для исправления.
export function feedbackError(name, value, emailMismatch = false) {
  const length = value.trim().length

  switch (name) {
    case 'name':
      return length < 3 || length > 25 ? 'Введите имя: от 3 до 25 символов' : ''
    case 'email':
      return length === 0 || emailMismatch ? 'Введите корректный E-mail' : ''
    case 'phone': {
      const digits = value.replace(/\D/g, '')
      const valid = /^[\d\s()+-]+$/.test(value) && digits.length >= 10 && digits.length <= 15 &&
        !/^(\d)\1+$/.test(digits)
      return valid ? '' : 'Введите номер: от 10 до 15 цифр, не одинаковых'
    }
    case 'message':
      return length < 30 ? `Не хватает символов: ${30 - length}` : ''
    default:
      return ''
  }
}
