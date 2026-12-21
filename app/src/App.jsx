import { useState } from 'react'
import Header from './components/Header.jsx'
import PortfolioCard from './components/PortfolioCard.jsx'
import './App.css'

const portfolios = [
  { id: 'dota-carry', nickname: 'Storm', game: 'Dota 2', role: 'Кэрри' },
  { id: 'dota-mid', nickname: 'Storm', game: 'Dota 2', role: 'Мидер' },
  { id: 'cs2-sniper', nickname: 'Storm', game: 'Counter-Strike 2', role: 'Снайпер' },
  { id: 'fortnite-support', nickname: 'Day2to', game: 'fortnite', role: 'support' },
]

// Выводит заголовок страницы и список демонстрационных портфолио.
export default function App() {
  const [showPortfolios, setShowPortfolios] = useState(true)

  return (
    <main className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
      <Header title="ASDS кибер-портфолио" subtitle="" />
      <button
        type="button"
        className="mb-4 min-h-[44px] cursor-pointer rounded-m3-large border border-outline bg-surface-container px-4 text-on-surface"
        aria-expanded={showPortfolios}
        onClick={() => setShowPortfolios((visible) => !visible)}
      >
        {showPortfolios ? 'Скрыть портфолио' : 'Показать портфолио'}
      </button>
      {showPortfolios && (
        <ul role="list" className="grid gap-4 sm:grid-cols-3">
          {portfolios.map(({ id, nickname, game, role }) => (
            <li key={id}>
              <PortfolioCard nickname={nickname} game={game} role={role} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
