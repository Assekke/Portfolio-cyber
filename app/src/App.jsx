import { useLayoutEffect, useRef, useState } from 'react'
import BrandLogo from './components/BrandLogo.jsx'
import CreatePortfolioDialog from './components/CreatePortfolioDialog.jsx'
import DailyTip from './components/DailyTip.jsx'
import FeedbackForm from './components/FeedbackForm.jsx'
import Header from './components/Header.jsx'
import PortfolioCard from './components/PortfolioCard.jsx'
import PortfolioForm from './components/PortfolioForm.jsx'
import RoleSearch from './components/RoleSearch.jsx'
import UnsavedChangesDialog from './components/UnsavedChangesDialog.jsx'
import { Label } from './components/ui/label.jsx'
import { applyAppearance, loadTheme, portfolioAccent, saveTheme } from './lib/appearance.js'
import { showsDotaFields } from './lib/dota.js'
import { currentGreeting, dailyTips, randomTipIndex } from './lib/greeting.js'
import { emptyDraft, hasDraftChanges, makePortfolio, savePortfolios, validateDraft, withPortfolioDraft } from './lib/portfolio.js'
import { useBeforeUnload } from './lib/useBeforeUnload.js'

const avatarWaitMessage = 'Дождитесь проверки аватара или нажмите «Удалить аватар».'

// Показывает редактор или активное портфолио и управляет сохранением.
export default function App({ initialStorage }) {
  const [storage, setStorage] = useState(initialStorage)
  const [draft, setDraft] = useState(null)
  const [message, setMessage] = useState(initialStorage.migrationMessage ?? null)
  const [fieldError, setFieldError] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState(null)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [theme, setTheme] = useState(loadTheme)
  const [greeting] = useState(currentGreeting)
  const [tipIndex, setTipIndex] = useState(randomTipIndex)
  const [tipExpanded, setTipExpanded] = useState(true)
  const returnFocus = useRef(null)
  const { data } = storage
  const active = data.portfolios.find(({ id }) => id === data.activeId)
  const editing = draft !== null || !active
  const baseline = active ?? emptyDraft
  const dirty = hasDraftChanges(draft, baseline)
  const accent = portfolioAccent(draft ?? baseline)
  const themeName = theme.name
  useBeforeUnload(dirty || avatarBusy)

  useLayoutEffect(() => {
    applyAppearance(themeName, accent)
  }, [themeName, accent])

  // Меняет тему на странице и запоминает выбор для следующего открытия.
  function changeTheme(name) {
    setTheme({ name, error: saveTheme(name) })
  }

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

  // Открывает черновик нового портфолио.
  function createPortfolio(values) {
    setDraft(makePortfolio(values))
    setFieldError(null)
    setMessage({ status: 'Нажмите «Сохранить», чтобы записать новое портфолио.' })
  }

  // Обновляет поле черновика и исключает основную роль из дополнительных.
  function changeField(name, value) {
    setDraft((current) => {
      const updated = { ...(current ?? baseline), [name]: value }
      if (showsDotaFields(updated.discipline) && updated.additionalRoles?.includes(updated.role)) {
        updated.additionalRoles = updated.additionalRoles.filter((role) => role !== updated.role)
      }
      return updated
    })
    if (fieldError?.field === name || (name === 'discipline' && fieldError?.field === 'dotabuff')) {
      setFieldError(null)
    }
  }

  // Снимает предупреждение о загрузке после обработки файла.
  function changeAvatarBusy(busy) {
    setAvatarBusy(busy)
    if (!busy) setMessage((current) => current?.error === avatarWaitMessage ? null : current)
  }

  // Останавливает сохранение или переход, пока проверяется изображение.
  function waitForAvatar() {
    if (!avatarBusy) return false
    setMessage({ error: avatarWaitMessage })
    return true
  }

  // Сохраняет черновик и выбор одной записью, затем выполняет переход.
  function continueAction(action, shouldSave) {
    if (waitForAvatar()) return false
    let next = data
    if (shouldSave) {
      const values = draft ?? emptyDraft
      const error = validateDraft(values)
      if (error) {
        setFieldError(error)
        const field = document.getElementById(`portfolio-${error.field}`)
        if (pendingAction) returnFocus.current = field
        else field?.focus()
        return false
      }
      next = withPortfolioDraft(data, values)
    }

    if (action.type === 'switch' && next.activeId !== action.id) {
      next = { ...next, activeId: action.id }
    }
    if (next !== data && !persist(next)) return false

    returnFocus.current = null
    setDraft(null)
    setFieldError(null)
    setMessage(shouldSave ? { status: 'Портфолио сохранено в этом браузере.' } : null)
    if (action.type === 'new') setCreateOpen(true)
    else requestAnimationFrame(() => document.getElementById('portfolio-title')?.focus())
    return true
  }

  // Запрашивает решение о несохранённых изменениях перед переходом.
  function requestAction(action, trigger) {
    if (waitForAvatar()) {
      requestAnimationFrame(() => trigger?.focus())
      return
    }
    if (dirty) {
      returnFocus.current = trigger
      setPendingAction(action)
    } else if (!continueAction(action, false)) {
      requestAnimationFrame(() => trigger?.focus())
    }
  }

  // Применяет выбранное действие и закрывает окно подтверждения.
  function resolveAction(shouldSave) {
    if (!pendingAction) return
    continueAction(pendingAction, shouldSave)
    setPendingAction(null)
  }

  // Закрывает редактор и возвращает последние сохранённые данные.
  function cancelEdit() {
    if (waitForAvatar()) return
    setDraft(null)
    setFieldError(null)
    setMessage(null)
  }

  return (
    <>
      <Header theme={themeName} onThemeChange={changeTheme} />
      <main className="mx-auto max-w-[960px] space-y-4 px-4 py-4 sm:px-6 sm:py-6">
        <section aria-label="Выбор портфолио и роли" className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
          <BrandLogo className="h-auto w-full max-w-36 self-center sm:hidden" />
          <div className="order-1 col-span-2 min-w-0 space-y-2 sm:order-none sm:col-span-1">
            <Label htmlFor="portfolio-select">Игровое портфолио</Label>
            <select
              id="portfolio-select"
              className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
              value={data.activeId ?? ''}
              disabled={data.portfolios.length === 0}
              onChange={(event) => requestAction({ type: 'switch', id: event.target.value }, event.currentTarget)}
            >
              {data.portfolios.length === 0 && <option value="">Пока нет сохранённых портфолио</option>}
              {data.portfolios.map(({ id, nickname }) => (
                <option key={id} value={id}>{nickname}</option>
              ))}
            </select>
          </div>
          <RoleSearch
            portfolios={data.portfolios}
            activeId={data.activeId}
            onSelect={(id, trigger) => requestAction({ type: 'switch', id }, trigger)}
          />
          <CreatePortfolioDialog
            open={createOpen}
            onOpen={(trigger) => requestAction({ type: 'new' }, trigger)}
            onClose={() => setCreateOpen(false)}
            onCreate={createPortfolio}
          />
        </section>
        <UnsavedChangesDialog
          open={pendingAction !== null}
          onCancel={() => setPendingAction(null)}
          onContinue={resolveAction}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnFocus.current?.focus()
            returnFocus.current = null
          }}
        />
        {theme.error && <p role="alert" className="text-sm text-destructive">{theme.error}</p>}
        {(message?.error ?? storage.error) && (
          <p role="alert" className="text-sm text-destructive">{message?.error ?? storage.error}</p>
        )}
        {message?.status && <p role="status" className="text-sm">{message.status}</p>}
        {editing ? (
          <PortfolioForm
            key={draft?.id ?? 'first-portfolio'}
            portfolio={draft ?? emptyDraft}
            onChange={changeField}
            avatarBusy={avatarBusy}
            onAvatarBusyChange={changeAvatarBusy}
            error={fieldError}
            onSave={() => continueAction({ type: 'view' }, true)}
            onCancel={active || draft ? cancelEdit : undefined}
          />
        ) : (
          <PortfolioCard
            portfolio={active}
            greeting={greeting}
            onEdit={() => {
              setDraft(active)
              setMessage(null)
            }}
          >
            <DailyTip
              text={dailyTips[tipIndex]}
              expanded={tipExpanded}
              onToggle={() => setTipExpanded((expanded) => !expanded)}
              onNext={() => setTipIndex((index) => (index + 1) % dailyTips.length)}
            />
          </PortfolioCard>
        )}
        <FeedbackForm />
      </main>
      <footer className="mx-auto max-w-[960px] px-4 py-4 text-xs text-muted-foreground sm:px-6">
        Ваша следующая глава начинается здесь.
      </footer>
    </>
  )
}
