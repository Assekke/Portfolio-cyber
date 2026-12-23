import { useRef, useState } from 'react'
import { dotaRoles, findDotaPlayers } from '../lib/dota.js'
import DotaRoleSelect from './DotaRoleSelect.jsx'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

// Фильтрует сохранённые портфолио Dota 2 и показывает их в окне.
export default function RoleSearch({ portfolios, activeId, onSelect }) {
  const [role, setRole] = useState('')
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const selectedId = useRef(null)
  const matches = findDotaPlayers(portfolios, role)

  // Запоминает выбор до закрытия списка.
  function selectPlayer(id) {
    selectedId.current = id
    setOpen(false)
  }

  return (
    <>
      <DotaRoleSelect
        id="role-filter"
        label="Позиция Dota 2"
        emptyLabel="Все роли"
        value={role}
        onChange={setRole}
        className="order-1 col-span-2 sm:order-none sm:col-span-1"
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button ref={trigger} type="button" variant="outline" className="order-1 col-span-2 min-h-11 px-4 sm:order-none sm:col-span-1 sm:px-3" aria-live="polite">
            Показать игроков ({matches.length})
          </Button>
        </DialogTrigger>
        <DialogContent
          showCloseButton={false}
          className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_auto_minmax(0,1fr)_auto] border border-border sm:max-w-md"
          onCloseAutoFocus={(event) => {
            const id = selectedId.current
            if (id !== null) {
              event.preventDefault()
              selectedId.current = null
              onSelect(id, trigger.current)
            }
          }}
        >
          <DialogTitle className="text-lg font-bold">Игроки по роли</DialogTitle>
          <DialogDescription>{role || 'Все роли Dota 2'}</DialogDescription>
          {matches.length > 0 ? (
            <ul className="min-h-0 space-y-2 overflow-y-auto p-1">
              {matches.map((portfolio) => {
                const position = dotaRoles.find(({ name }) => name === (role || portfolio.role))
                return (
                  <li key={portfolio.id}>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-auto min-h-11 w-full justify-start px-3 py-2 text-left whitespace-pre-wrap [overflow-wrap:anywhere]"
                      aria-current={portfolio.id === activeId ? 'true' : undefined}
                      style={position ? {
                        borderColor: position.color,
                        backgroundColor: `color-mix(in srgb, ${position.color} 25%, var(--card))`,
                      } : undefined}
                      onClick={() => selectPlayer(portfolio.id)}
                    >
                      {portfolio.nickname}
                    </Button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm">{role ? 'Игроков с этой ролью пока нет.' : 'Пока нет сохранённых портфолио Dota 2.'}</p>
          )}
          <DialogClose asChild>
            <Button type="button" variant="outline" className="min-h-11 justify-self-end px-4">Закрыть</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  )
}
