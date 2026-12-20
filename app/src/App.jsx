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
  return (
    <main className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-headline font-bold leading-tight sm:mb-8">
        Портфолио киберспортсмена на React
      </h1>
      <ul role="list" className="grid gap-4 sm:grid-cols-3">
        {portfolios.map(({ id, nickname, game, role }) => (
          <li key={id}>
            <PortfolioCard nickname={nickname} game={game} role={role} />
          </li>
        ))}
      </ul>
    </main>
  )
}
