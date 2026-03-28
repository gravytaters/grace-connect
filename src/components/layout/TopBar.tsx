import { useLocation } from 'react-router-dom'

const titles: Record<string, string> = {
  '/swipe': '✝️ GraceConnect',
  '/matches': 'Matches',
  '/messages': 'Messages',
  '/profile': 'My Profile',
}

export function TopBar() {
  const { pathname } = useLocation()
  const title = titles[pathname] ?? 'GraceConnect'

  return (
    <header className="sticky top-0 z-10 bg-cream-50 border-b border-stone-100 px-4 py-3 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-stone-800">{title}</h1>
    </header>
  )
}
