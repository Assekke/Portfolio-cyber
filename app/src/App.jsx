import { useLayoutEffect, useRef, useState } from 'react'
import BrandLogo from './components/BrandLogo.jsx'
import CreatePortfolioDialog from './components/CreatePortfolioDialog.jsx'
import DailyTip from './components/DailyTip.jsx'
import FeedbackForm from './components/FeedbackForm.jsx'
import Header from './components/Header.jsx'
import PortfolioCard from './components/PortfolioCard.jsx'
import PortfolioExport from './components/PortfolioExport.jsx'
import PortfolioForm from './components/PortfolioForm.jsx'
import RoleSearch from './components/RoleSearch.jsx'
import UnsavedChangesDialog from './components/UnsavedChangesDialog.jsx'
import { Label } from './components/ui/label.jsx'
import { applyAppearance, loadTheme, portfolioAccent, readableAccent, saveTheme } from './lib/appearance.js'
import { showsDotaFields } from './lib/dota.js'
import { currentGreeting, dailyTips, randomTipIndex } from './lib/greeting.js'
import { emptyDraft, hasDraftChanges, makePortfolio, savePortfolios, validateDraft, withPortfolioDraft } from './lib/portfolio.js'
import { printWhenReady } from './lib/printing.js'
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
  const [exportOpen, setExportOpen] = useState(false)
  const [printing, setPrinting] = useState(false)
  const afterDialogClose = useRef(null)
  const printInProgress = useRef(false)
  const printContext = useRef(null)
  const { data } = storage
  const active = data.portfolios.find(({ id }) => id === data.activeId)
  const editing = draft !== null || !active
  const baseline = active ?? emptyDraft
  const dirty = hasDraftChanges(draft, baseline)
  const accent = portfolioAccent(draft ?? baseline)
  const themeName = theme.name
  const canExport = Boolean(active) && (!draft || draft.id === active.id)
  useBeforeUnload(dirty || avatarBusy)

  useLayoutEffect(() => {
    applyAppearance(themeName, accent)
  }, [themeName, accent])

  useLayoutEffect(() => {
    printContext.current = { active, dirty, avatarBusy }
  }, [active, dirty, avatarBusy])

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
        if (pendingAction || exportOpen) afterDialogClose.current = () => field?.focus()
        else field?.focus()
        return false
      }
      next = withPortfolioDraft(data, values)
    }

    if (action.type === 'switch' && next.activeId !== action.id) {
      next = { ...next, activeId: action.id }
    }
    if (next !== data && !persist(next)) return false

    setDraft(null)
    setFieldError(null)
    setMessage(shouldSave ? { status: 'Портфолио сохранено в этом браузере.' } : null)
    const reveal = action.type === 'new'
      ? () => setCreateOpen(true)
      : () => document.getElementById('portfolio-title')?.focus()
    if (pendingAction || exportOpen) afterDialogClose.current = reveal
    else if (action.type === 'new') reveal()
    else requestAnimationFrame(reveal)
    return next
  }

  // Переносит фокус после того, как диалог снова откроет страницу скринридеру.
  function finishDialogClose(event) {
    const callback = afterDialogClose.current
    afterDialogClose.current = null
    if (!callback) return
    event.preventDefault()
    callback()
  }

  // Открывает печать, пока сохранённое портфолио остаётся выбранным.
  async function printSaved(portfolio) {
    if (!portfolio || printInProgress.current) return
    printInProgress.current = true
    setPrinting(true)
    try {
      const opened = await printWhenReady(() => {
        const current = printContext.current
        return current.active === portfolio && !current.dirty && !current.avatarBusy
      })
      if (!opened) {
        setMessage({ error: 'Данные изменились во время подготовки. Нажмите «Скачать PDF» ещё раз.' })
      }
    } catch {
      setMessage({ error: 'Не удалось открыть окно печати. Проверьте настройки браузера и повторите экспорт.' })
    } finally {
      printInProgress.current = false
      setPrinting(false)
    }
  }

  // Предлагает сохранить черновик перед печатью.
  function requestExport() {
    if (!canExport || printInProgress.current || waitForAvatar()) return
    setMessage(null)
    if (dirty) setExportOpen(true)
    else void printSaved(active)
  }

  // Открывает печать только после успешной записи правок.
  function saveAndPrint() {
    if (!exportOpen) return
    const saved = continueAction({ type: 'view' }, true)
    setExportOpen(false)
    if (saved) {
      const reveal = afterDialogClose.current
      const portfolio = saved.portfolios.find(({ id }) => id === saved.activeId)
      afterDialogClose.current = () => {
        reveal?.()
        void printSaved(portfolio)
      }
    }
  }

  // Запрашивает решение о несохранённых изменениях перед переходом.
  function requestAction(action, trigger) {
    if (waitForAvatar()) {
      requestAnimationFrame(() => trigger?.focus())
      return
    }
    if (dirty) {
      afterDialogClose.current = () => trigger?.focus()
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
      <main className="mx-auto max-w-[960px] space-y-4 px-4 py-4 sm:px-6 sm:py-6 print:mx-0 print:max-w-none print:space-y-0 print:p-0">
        <section aria-label="Выбор портфолио и роли" className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] print:hidden">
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
          onCloseAutoFocus={finishDialogClose}
        />
        {theme.error && <p role="alert" className="text-sm text-destructive print:hidden">{theme.error}</p>}
        {(message?.error ?? storage.error) && (
          <p role="alert" className="text-sm text-destructive print:hidden">{message?.error ?? storage.error}</p>
        )}
        {message?.status && <p role="status" className="text-sm print:hidden">{message.status}</p>}
        {editing && (
          <div className="print:hidden">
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
          </div>
        )}
        {active ? (
          <div
            id="print-sheet"
            className={editing ? 'hidden print:block' : undefined}
            style={{ '--print-accent': readableAccent(portfolioAccent(active), 'light') }}
          >
            <PortfolioCard
              portfolio={active}
              greeting={greeting}
              editing={editing}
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
          </div>
        ) : (
          <p className="hidden print:block">Пока нет сохранённого портфолио.</p>
        )}
        <div className="print:hidden">
          <PortfolioExport
            disabled={!canExport}
            printing={printing}
            open={exportOpen}
            onRequest={requestExport}
            onCancel={() => setExportOpen(false)}
            onConfirm={saveAndPrint}
            onCloseAutoFocus={finishDialogClose}
          />
        </div>
        <FeedbackForm />
      </main>
      <footer className="mx-auto max-w-[960px] px-4 py-4 text-xs text-muted-foreground sm:px-6 print:hidden">
        Ваша следующая глава начинается здесь.
      </footer>
    </>
  )
}
