import { dotaRoles } from '../lib/dota.js'
import { Label } from './ui/label.jsx'
import PortfolioField from './PortfolioField.jsx'

const dotabuffField = { name: 'dotabuff', label: 'Ссылка на Dotabuff' }

// Показывает дополнительные роли и необязательную ссылку.
export default function DotaFields({ portfolio, onChange, error }) {
  const selectedRoles = portfolio.additionalRoles ?? []

  // Меняет выбранные позиции и сохраняет их порядок в списке.
  function toggleRole(role, checked) {
    const roles = dotaRoles
      .filter(({ name }) => name === role ? checked : selectedRoles.includes(name))
      .map(({ name }) => name)
    onChange('additionalRoles', roles)
  }

  return (
    <>
      <fieldset className="min-w-0 rounded-lg border border-border px-3 pb-2 sm:col-span-2">
        <legend className="px-1 text-sm font-medium">Дополнительные роли</legend>
        <div className="grid sm:grid-cols-2">
          {dotaRoles.map(({ name, label }) => {
            const primary = name === portfolio.role
            return (
              <Label key={name} className="min-h-11 gap-2 text-sm has-disabled:text-muted-foreground">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  checked={!primary && selectedRoles.includes(name)}
                  disabled={primary}
                  onChange={(event) => toggleRole(name, event.target.checked)}
                />
                {label}
              </Label>
            )
          })}
        </div>
      </fieldset>
      <div className="min-w-0 sm:col-span-2">
        <PortfolioField
          id="portfolio-dotabuff"
          field={dotabuffField}
          type="url"
          value={portfolio.dotabuff ?? ''}
          onChange={onChange}
          error={error}
        />
      </div>
    </>
  )
}
