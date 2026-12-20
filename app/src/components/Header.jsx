// Показывает заголовок страницы и подзаголовок, если он задан.
export default function Header({ title, subtitle }) {
  return (
    <>
      <h1 className="mb-6 text-headline font-bold leading-tight sm:mb-8">
        {title}
      </h1>
      {subtitle && <p>{subtitle}</p>}
    </>
  )
}
