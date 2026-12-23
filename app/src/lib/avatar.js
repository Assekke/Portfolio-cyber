const maxAvatarSize = 2 * 1024 * 1024
export const avatarTypes = ['image/jpeg', 'image/png', 'image/webp']

// Проверяет формат и размер аватара в сохранённом портфолио.
export function validStoredAvatar(value) {
  const maxLength = Math.ceil(maxAvatarSize / 3) * 4 + 32
  return value === '' || (typeof value === 'string' && value.length <= maxLength &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value))
}

// Сверяет сигнатуру файла с заявленным форматом.
function matchesType(type, bytes) {
  switch (type) {
    case 'image/jpeg':
      return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    case 'image/png':
      return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)
    case 'image/webp':
      return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
        String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
    default:
      return false
  }
}

// Читает выбранный файл для локального предпросмотра и сохранения.
function readDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Не удалось прочитать изображение. Выберите его ещё раз.'))
    reader.onabort = () => reject(new Error('Чтение изображения прервано. Выберите его ещё раз.'))
    reader.readAsDataURL(file)
  })
}

// Принимает только изображения допустимого размера, которые браузер может открыть.
export async function readAvatar(file) {
  if (!avatarTypes.includes(file.type)) throw new Error('Выберите изображение JPEG, PNG или WebP.')
  if (file.size > maxAvatarSize) throw new Error('Файл больше 2 МБ. Выберите изображение меньшего размера.')
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (!matchesType(file.type, bytes)) {
    throw new Error('Файл повреждён или его содержимое не соответствует формату изображения.')
  }

  const source = await readDataUrl(file)
  const image = new Image()
  image.src = source
  try {
    await image.decode()
  } catch {
    throw new Error('Не удалось открыть изображение. Возможно, файл повреждён.')
  }
  return source
}
