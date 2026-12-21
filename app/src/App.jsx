import { useState } from 'react'
import CreatePortfolioDialog from './components/CreatePortfolioDialog.jsx'
import Header from './components/Header.jsx'
import PortfolioCard from './components/PortfolioCard.jsx'
import PortfolioForm from './components/PortfolioForm.jsx'
import { Label } from './components/ui/label.jsx'
import { emptyDraft, makePortfolio, portfolioFields, savePortfolios } from './lib/portfolio.js'

// Показывает редактор или активное портфолио и управляет сохранением.
export default function App({ initialStorage }) {
  const [storage, setStorage] = useState(initialStorage)
  const [draft, setDraft] = useState(null)
  const [message, setMessage] = useState(initialStorage.migrationMessage ?? null)
  const { data } = storage
  const active = data.portfolios.find(({ id }) => id === data.activeId)
  const editing = draft !== null || !active
  const baseline = active ?? emptyDraft
  const dirty = draft !== null && (draft.id !== baseline.id ||
    portfolioFields.some(({ name }) => draft[name] !== baseline[name]))

  // Записывает новое состояние и оставляет форму открытой при ошибке.
  function persist(next) {
    const result = savePortfolios(storage, next)
    if (result.error) {
      setMessage({ error: result.error })
      return false
    }
    setStorage(result)
    return true
  }

  // Просит завершить редактирование перед переходом к другому портфолио.
  function canLeaveEditor() {
    if (!dirty) return true
    setMessage({ error: 'Сохраните изменения или нажмите «Отмена» в редакторе.' })
    return false
  }

  // Открывает черновик нового портфолио.
  function createPortfolio(values) {
    setDraft(makePortfolio(values))
    setMessage({ status: 'Нажмите «Сохранить», чтобы записать новое портфолио.' })
  }

  // Записывает новый выбор и открывает сохранённое портфолио.
  function selectPortfolio(event) {
    const id = event.target.value
    if (id === data.activeId || !canLeaveEditor()) return
    if (persist({ ...data, activeId: id })) {
      setDraft(null)
      setMessage(null)
    }
  }

  // Обновляет одно поле черновика.
  function changeField(name, value) {
    setDraft((current) => ({ ...(current ?? baseline), [name]: value }))
  }

  // Сохраняет черновик и показывает его в режиме просмотра.
  function saveDraft() {
    const portfolio = draft?.id ? draft : makePortfolio(draft ?? emptyDraft)
    const exists = data.portfolios.some(({ id }) => id === portfolio.id)
    const portfolios = exists
      ? data.portfolios.map((item) => item.id === portfolio.id ? portfolio : item)
      : [...data.portfolios, portfolio]

    if (persist({ ...data, activeId: portfolio.id, portfolios })) {
      setDraft(null)
      setMessage({ status: 'Портфолио сохранено в этом браузере.' })
    }
  }

  // Закрывает редактор и возвращает последние сохранённые данные.
  function cancelEdit() {
    setDraft(null)
    setMessage(null)
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[960px] space-y-4 px-4 py-4 sm:px-6 sm:py-6">
        <section aria-label="Выбор портфолио" className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 space-y-2">
            <Label htmlFor="portfolio-select">Игровое портфолио</Label>
            <select
              id="portfolio-select"
              className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
              value={data.activeId ?? ''}
              disabled={data.portfolios.length === 0}
              onChange={selectPortfolio}
            >
              {data.portfolios.length === 0 && <option value="">Пока нет сохранённых портфолио</option>}
              {data.portfolios.map(({ id, nickname }) => (
                <option key={id} value={id}>{nickname}</option>
              ))}
            </select>
          </div>
          <CreatePortfolioDialog onOpen={canLeaveEditor} onCreate={createPortfolio} />
        </section>
        {(message?.error ?? storage.error) && (
          <p role="alert" className="text-sm text-destructive">{message?.error ?? storage.error}</p>
        )}
        {message?.status && <p role="status" className="text-sm">{message.status}</p>}
        {editing ? (
          <PortfolioForm
            key={draft?.id ?? 'first-portfolio'}
            portfolio={draft ?? emptyDraft}
            onChange={changeField}
            onSave={saveDraft}
            onCancel={active || draft ? cancelEdit : undefined}
          />
        ) : (
          <PortfolioCard portfolio={active} onEdit={() => {
            setDraft(active)
            setMessage(null)
          }} />
        )}
      </main>
      <footer className="mx-auto max-w-[960px] px-4 py-4 text-xs text-muted-foreground sm:px-6">
        Ваша следующая глава начинается здесь.
      </footer>
    </>
  )
}
