import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

// Показывает подписанное поле и связывает его с сообщением об ошибке.
export default function PortfolioField({ id, field, value, onChange, type = 'text', required = false, error }) {
  const { name, label, multiline, rows = 3 } = field
  const errorId = `${id}-error`
  const props = {
    id,
    name,
    value,
    required,
    onChange: (event) => onChange(name, event.currentTarget.value, event.currentTarget),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}{required && <span className="text-muted-foreground"> (обязательно)</span>}</Label>
      {multiline ? (
        <textarea
          {...props}
          rows={rows}
          className="block min-h-11 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
        />
      ) : (
        <Input
          {...props}
          type={type}
          autoComplete={name === 'nickname' ? 'nickname' : undefined}
          className="min-h-11 bg-background px-3"
        />
      )}
      {error && <p id={errorId} role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
