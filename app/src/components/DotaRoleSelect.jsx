import { dotaRoles } from '../lib/dota.js'
import { Label } from './ui/label.jsx'

// Показывает пять позиций Dota 2 и сохранённую нестандартную роль, если она есть.
export default function DotaRoleSelect({ id, label, emptyLabel, value, onChange, className = '' }) {
  const customRole = value && !dotaRoles.some(({ name }) => name === value)

  return (
    <div className={`min-w-0 space-y-2 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{emptyLabel}</option>
        {dotaRoles.map(({ name, label: optionLabel }) => (
          <option key={name} value={name}>{optionLabel}</option>
        ))}
        {customRole && <option value={value} disabled>Сохранённая роль: {value}</option>}
      </select>
    </div>
  )
}
