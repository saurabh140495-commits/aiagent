import React, { useEffect, useState } from 'react'
import { MotionConfig, AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { pages } from './data/platformData'
import { BrandMark } from './components/ui/Primitives'
import { useAuth } from './context/AuthContext'
import {
  AboutPage, AcceptInvitationPage, AccountPage, CallToAction, ContactPage, FaqPage,
  FeaturesPage, HomePage, NotFoundPage, PricingPage, ReceptionistPage,
  ResourcesPage, SiteFooter, SolutionsPage, UseCasesPage
} from './pages/MarketingPages'
import { DashboardShell } from './pages/dashboard/DashboardShell'

function getRoute() {
  const hash = window.location.hash.replace(/^#/, '').split('?')[0]
  return hash.startsWith('/') ? hash.replace(/\/+$/, '') || '/' : '/'
}

function App() {
  const { isAuthenticated, organization } = useAuth()
  const [route, setRoute] = useState(getRoute)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const updateRoute = () => {
      setRoute(getRoute())
      setMenuOpen(false)
      window.scrollTo(0, 0)
    }
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('hashchange', updateRoute)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('hashchange', updateRoute)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Dashboard route + deep-linked sub-views (#/dashboard/agents, #/dashboard/workflows, etc.)
  if (route === '/dashboard' || route.startsWith('/dashboard/')) {
    const subView = route === '/dashboard' ? 'overview' : route.replace('/dashboard/', '').split('/')[0]
    return (
      <MotionConfig reducedMotion="user">
        <DashboardShell initialView={subView} />
      </MotionConfig>
    )
  }

  const currentPage = pages.find(p => p.path === route)
  const pageTitle = currentPage?.label || (route === '/solutions/ai-receptionist' ? 'AI Receptionist' : 'Page Not Found')
  const navItems = [...pages.slice(0, 7), { path: '/faq', label: 'FAQ' }]

  return (
    <MotionConfig reducedMotion="user">
      <div className="mkt-shell">
        <header className={`mkt-header ${scrolled ? 'scrolled' : ''}`}>
          <div className="mkt-nav-wrap">
            <BrandMark showSubtitle={true} href="#/" />

            <nav className="mkt-nav" aria-label="Main navigation">
              {navItems.map(page => (
                <a
                  key={page.path}
                  className={route === page.path ? 'active' : ''}
                  href={`#${page.path}`}
                >
                  {page.label}
                </a>
              ))}
            </nav>

            <div className="mkt-nav-actions">
              {isAuthenticated ? (
                <a className="btn btn-primary btn-sm" href="#/dashboard">
                  Open {organization?.name ? organization.name.split(' ')[0] : 'Workspace'}
                </a>
              ) : (
                <>
                  <a className="btn btn-ghost btn-sm" href="#/sign-in">Sign In</a>
                  <a className="btn btn-primary btn-sm" href="#/register">Start Free Trial</a>
                </>
              )}
            </div>

            <button
              type="button"
              className="mkt-mobile-toggle"
              onClick={() => setMenuOpen(v => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </header>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="mkt-mobile-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {navItems.map(page => (
                <a key={page.path} className={route === page.path ? 'active' : ''} href={`#${page.path}`}>
                  {page.label}
                </a>
              ))}
              <div className="mkt-mobile-actions">
                <a className="btn btn-secondary" href="#/sign-in">Sign In</a>
                <a className="btn btn-primary" href="#/register">Start Free Trial</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="mkt-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {route === '/' && <HomePage />}
              {route === '/solutions' && <SolutionsPage />}
              {route === '/solutions/ai-receptionist' && <ReceptionistPage />}
              {route === '/features' && <FeaturesPage />}
              {route === '/use-cases' && <UseCasesPage />}
              {route === '/pricing' && <PricingPage />}
              {route === '/resources' && <ResourcesPage />}
              {route === '/about' && <AboutPage />}
              {route === '/contact' && <ContactPage />}
              {route === '/sign-in' && <AccountPage mode="signin" />}
              {route === '/register' && <AccountPage mode="register" />}
              {route === '/accept-invite' && <AcceptInvitationPage />}
              {route === '/faq' && <FaqPage />}
              {!currentPage && route !== '/solutions/ai-receptionist' && route !== '/accept-invite' && <NotFoundPage title={pageTitle} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <CallToAction />
        <SiteFooter />
      </div>
    </MotionConfig>
  )
}

export default App
