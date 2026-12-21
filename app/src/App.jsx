import { useState } from 'react'
import Header from './components/Header.jsx'
import PortfolioCard from './components/PortfolioCard.jsx'
import PortfolioForm from './components/PortfolioForm.jsx'
import './App.css'

const portfolioStorageKey = 'cyber-portfolio-react-portfolios'

const initialPortfolios = [
  { id: 'dota-carry', nickname: 'Storm', game: 'Dota 2', role: 'Кэрри' },
  { id: 'dota-mid', nickname: 'Storm', game: 'Dota 2', role: 'Мидер' },
  { id: 'cs2-sniper', nickname: 'Storm', game: 'Counter-Strike 2', role: 'Снайпер' },
  { id: 'fortnite-support', nickname: 'Day2to', game: 'fortnite', role: 'support' },
]

// Читает сохранённый список React-страницы или возвращает начальные карточки.
function loadPortfolios() {
  try {
    const savedPortfolios = JSON.parse(localStorage.getItem(portfolioStorageKey))
    return Array.isArray(savedPortfolios) ? savedPortfolios : initialPortfolios
  } catch {
    return initialPortfolios
  }
}

// Показывает форму добавления и список портфолио.
export default function App() {
  const [portfolios, setPortfolios] = useState(loadPortfolios)
  const [showPortfolios, setShowPortfolios] = useState(true)

  // Добавляет карточку, открывает список и сохраняет его в браузере.
  function handleAdd(portfolio) {
    const newPortfolio = { ...portfolio, id: crypto.randomUUID() }
    const updatedPortfolios = [...portfolios, newPortfolio]
    setPortfolios(updatedPortfolios)
    setShowPortfolios(true)

    try {
      localStorage.setItem(portfolioStorageKey, JSON.stringify(updatedPortfolios))
    } catch {
      // При недоступном хранилище карточка остаётся в списке до перезагрузки.
    }
  }

  return (
    <main className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
      <Header title="ASDS кибер-портфолио" subtitle="" />
      <PortfolioForm onAdd={handleAdd} />
      <p className="mb-2" aria-live="polite">Всего портфолио: {portfolios.length}</p>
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
              <PortfolioCard nickname={nickname} game={game} role={role || 'Не указана'} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
