import { useState } from 'react'

const inputClassName = 'mt-2 min-h-[44px] w-full rounded-lg border border-outline bg-surface px-4 text-on-surface'

// Показывает форму и передаёт заполненные поля в список портфолио.
export default function PortfolioForm({ onAdd }) {
  const [nickname, setNickname] = useState('')
  const [game, setGame] = useState('')
  const [role, setRole] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const nicknameMissing = nickname.trim() === ''
  const gameMissing = game.trim() === ''
  const showNicknameError = submitted && nicknameMissing
  const showGameError = submitted && gameMissing

  // Проверяет обязательные поля и очищает форму после добавления карточки.
  function handleSubmit(e) {
    e.preventDefault()

    if (nicknameMissing || gameMissing) {
      setSubmitted(true)
      return
    }

    onAdd({ nickname: nickname.trim(), game: game.trim(), role: role.trim() })
    setNickname('')
    setGame('')
    setRole('')
    setSubmitted(false)
  }

  return (
    <form
      className="mb-4 space-y-4 rounded-m3-large border border-outline bg-surface-container p-4 shadow-m3-1 sm:p-6"
      aria-labelledby="portfolio-form-title"
      onSubmit={handleSubmit}
      noValidate
    >
      <h2 id="portfolio-form-title" className="text-title font-bold text-primary">Добавить портфолио</h2>
      <div>
        <label htmlFor="portfolio-nickname">Никнейм</label>
        <input
          id="portfolio-nickname"
          className={inputClassName}
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          aria-invalid={showNicknameError}
          aria-describedby={showNicknameError ? 'portfolio-nickname-error' : undefined}
          required
        />
        {showNicknameError && (
          <p id="portfolio-nickname-error" className="mt-2 text-primary" role="alert">Введи никнейм</p>
        )}
      </div>
      <div>
        <label htmlFor="portfolio-game">Игровая дисциплина</label>
        <input
          id="portfolio-game"
          className={inputClassName}
          type="text"
          value={game}
          onChange={(e) => setGame(e.target.value)}
          aria-invalid={showGameError}
          aria-describedby={showGameError ? 'portfolio-game-error' : undefined}
          required
        />
        {showGameError && (
          <p id="portfolio-game-error" className="mt-2 text-primary" role="alert">Введи игровую дисциплину</p>
        )}
      </div>
      <div>
        <label htmlFor="portfolio-role">Игровая роль (необязательно)</label>
        <input
          id="portfolio-role"
          className={inputClassName}
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />
      </div>
      <button
        type="submit"
        className="min-h-[44px] cursor-pointer rounded-m3-large bg-primary px-4 font-bold text-surface"
      >
        Добавить
      </button>
    </form>
  )
}
