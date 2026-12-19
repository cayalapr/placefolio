export const siteNav = [
  { name: 'Home', href: '/' },
  { name: 'Places', href: '/places' },
  { name: 'Food', href: '/food' },
  { name: 'Drinks', href: '/drinks' },
  { name: 'Highlights', href: '/highlights' },
  { name: 'Activities', href: '/activities' },
  { name: 'About', href: '/about' },
]

export const tabNav = [
  { name: 'Home', href: '/', icon: 'home' },
  { name: 'Places', href: '/places', icon: 'map' },
  { name: 'Highlights', href: '/highlights', icon: 'sparkles' },
  { name: 'About', href: '/about', icon: 'user' },
] as const

export function isActivePath(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}
