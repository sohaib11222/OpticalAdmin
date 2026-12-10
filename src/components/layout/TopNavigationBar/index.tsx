import LanguageToggle from '@/components/LanguageToggle'
import { useTranslation } from '@/i18n'
import ProfileDropdown from './components/ProfileDropdown'
import ThemeCustomizerToggle from './components/ThemeCustomizerToggle'
import ThemeModeToggle from './components/ThemeModeToggle'
import LeftSideBarToggle from './components/LeftSideBarToggle'
import { Link } from 'react-router-dom'
export default function TopNavigationBar() {
  const { t } = useTranslation()
  return (
    <header className="topbar">
      <div className="container-xxl">
        <div className="navbar-header">
          <div className="d-flex align-items-center gap-2">
            <LeftSideBarToggle />
            <Link to="/" className="fw-semibold text-decoration-none text-reset">{t('app.name')}</Link>
          </div>
          <div className="d-flex align-items-center gap-1">
            <LanguageToggle />
            <ThemeModeToggle />
            <ThemeCustomizerToggle />
            <ProfileDropdown />
          </div>
        </div>
      </div>
    </header>
  )
}
