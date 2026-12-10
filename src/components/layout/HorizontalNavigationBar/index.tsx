import clsx from 'clsx'
import { Fragment, useMemo } from 'react'
import { Dropdown, Nav } from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { getMenuItems } from '@/helpers/menu'
import { useTranslation } from '@/i18n'
import type { MenuItemType } from '@/types/menu'
import { useAuthContext } from '@/context/useAuthContext'

type NavigationSection = {
  key: string
  label: string
  items: MenuItemType[]
}

const permissions: Record<string, string> = {
  daily: 'operations.read', employees: 'employees.read', reminders: 'reminders.read', followups: 'followups.read', communications: 'communications.read', payments: 'payments.read', activity: 'audit.read',
  dashboard: 'reports.read', customers: 'customers.read', optical: 'optical.read', agenda: 'agenda.read', products: 'products.read', inventory: 'stock.read', procurement: 'procurement.read', laboratory: 'laboratory.read', orders: 'orders.read', sales: 'reports.read', analytics: 'reports.advanced', finance: 'accounting.read', fiscal: 'fiscal.read', compliance: 'compliance.read', documents: 'files.read', imports: 'imports.read', reports: 'reports.read', settings: 'shop.view', vista: 'integrations.read',
}

function matchesPath(pathname: string, url?: string) {
  if (!url || /^https?:\/\//i.test(url)) return false
  return pathname === url || pathname.startsWith(url + '/')
}

function withManagedShop(url: string | undefined, search: string) {
  if (!url || !url.startsWith('/workspace/')) return url ?? '/'
  const params = new URLSearchParams(search)
  const shop = params.get('shop') || sessionStorage.getItem('admin-managed-shop')
  if (!shop) return url
  params.set('shop', shop)
  return url + '?' + params.toString()
}

function NavigationItem({ item, pathname, search, dropdown = false }: { item: MenuItemType; pathname: string; search: string; dropdown?: boolean }) {
  const active = matchesPath(pathname, item.url)
  const content = <><IconifyIcon icon={item.icon ?? 'bx:circle'} /><span>{item.label}</span>{item.badge && <span className={`badge bg-${item.badge.variant}`}>{item.badge.text}</span>}</>
  const external = Boolean(item.url && /^https?:\/\//i.test(item.url))
  const url = withManagedShop(item.url, search)

  if (dropdown) {
    if (external) return <Dropdown.Item href={item.url} target={item.target ?? '_blank'} rel="noreferrer" className={clsx({ active })}>{content}</Dropdown.Item>
    return <Dropdown.Item as={Link} to={url} target={item.target} className={clsx({ active })}>{content}</Dropdown.Item>
  }

  if (external) return <a href={item.url} target={item.target ?? '_blank'} rel="noreferrer" className="horizontal-nav-link">{content}</a>
  return <Link to={url} target={item.target} className={clsx('horizontal-nav-link', { active })}>{content}</Link>
}

export default function HorizontalNavigationBar() {
  const { user } = useAuthContext()
  const { t } = useTranslation()
  const { pathname, search } = useLocation()

  const sections = useMemo<NavigationSection[]>(() => {
    const visible = getMenuItems(t).filter(
      (item) =>
        (item.key === 'dashboard' && user?.permissions.includes('shops.workspace') && user.permissions.includes('shops.operations.read')) ||
        !permissions[item.key] ||
        (user?.permissions.includes('shops.workspace') && user.permissions.includes('shops.' + permissions[item.key])),
    )

    const result: NavigationSection[] = []
    let current: NavigationSection | null = null
    for (const item of visible) {
      if (item.isTitle) {
        current = { key: item.key, label: item.label, items: [] }
        result.push(current)
      } else if (current) {
        current.items.push(item)
      } else {
        // Dashboard precedes the first labelled group.  Keep it as a direct
        // link instead of silently dropping it during section construction.
        result.push({ key: item.key, label: item.label, items: [item] })
      }
    }
    return result.filter((section) => section.items.length > 0)
  }, [t, user?.permissions])

  return (
    <nav className="horizontal-main-nav" aria-label={t('app.name')}>
      <div className="container-xxl horizontal-nav-scroll">
        <Nav as="ul" className="horizontal-nav-list">
          {sections.map((section) => {
            const active = section.items.some((item) => matchesPath(pathname, item.url))
            if (section.items.length === 1) {
              return <Nav.Item as="li" key={section.key}><NavigationItem item={section.items[0]} pathname={pathname} search={search} /></Nav.Item>
            }
            return (
              <Dropdown as={Nav.Item} key={section.key} className="horizontal-nav-dropdown">
                <Dropdown.Toggle as="button" variant="link" className={clsx('horizontal-nav-link', { active })}>
                  <span>{section.label}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  {section.items.map((item) => <Fragment key={item.key}><NavigationItem item={item} pathname={pathname} search={search} dropdown /></Fragment>)}
                </Dropdown.Menu>
              </Dropdown>
            )
          })}
        </Nav>
      </div>
    </nav>
  )
}
