// Ждёт обновления страницы, шрифтов и аватара перед открытием печати.
export async function printWhenReady(isCurrent) {
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await document.fonts.ready
  const avatar = document.querySelector('#print-sheet img')
  if (avatar) await avatar.decode().catch(() => {})

  if (!isCurrent() || document.querySelector('[role="dialog"][data-state="open"]')) return false
  window.print()
  return true
}
