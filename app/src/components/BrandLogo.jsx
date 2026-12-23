import logo from '../../../images/logo.png'

// Показывает логотип, общий для обеих версий страницы.
export default function BrandLogo({ className }) {
  return <img src={logo} alt="ASDS Games" width={1774} height={887} className={className} />
}
