// Показывает данные игрока и кнопку удаления карточки.
export default function PortfolioCard({ nickname, game, role, onDelete }) {
  return (
    <article className="h-full min-w-0 rounded-m3-large border border-outline bg-surface-container p-4 shadow-m3-1 [overflow-wrap:anywhere] sm:p-6">
      <h2 className="text-title font-bold text-primary">{nickname}</h2>
      <dl className="mt-4 space-y-2">
        <div>
          <dt className="text-label text-muted">Игровая дисциплина</dt>
          <dd>{game}</dd>
        </div>
        <div>
          <dt className="text-label text-muted">Игровая роль</dt>
          <dd>{role}</dd>
        </div>
      </dl>
      <button
        type="button"
        className="mt-4 min-h-[44px] cursor-pointer rounded-m3-large border border-outline bg-surface-container px-4 text-on-surface"
        onClick={onDelete}
      >
        Удалить
      </button>
    </article>
  )
}
