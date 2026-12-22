import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { clearUser, selectUser } from '../../redux/userSlice.js'

function SiteNavbar() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const accountMenuRef = useRef(null)
  const accountButtonRef = useRef(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isSignedIn = Boolean(user)
  const displayName = user?.name || user?.fullName || user?.firstName || user?.email || ''
  const initial = displayName.trim().charAt(0).toUpperCase()
  const accountLabel = isSignedIn ? `Account for ${displayName || 'user'}` : 'Log in'

  useEffect(() => {
    if (!isMenuOpen) return undefined

    function closeOnOutsideClick(event) {
      if (!accountMenuRef.current?.contains(event.target)) setIsMenuOpen(false)
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        accountButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isMenuOpen])

  function handleAccountClick() {
    if (!isSignedIn) {
      navigate('/login')
      return
    }

    setIsMenuOpen((open) => !open)
  }

  function navigateFromMenu(path) {
    setIsMenuOpen(false)
    navigate(path)
  }

  function handleLogout() {
    dispatch(clearUser())
    navigate('/')
  }

  return (
    <header className="site-header">
      <nav className="site-header__inner content-container" aria-label="Main navigation">
        <button
          className="brand"
          onClick={() => navigate('/')}
          type="button"
          aria-label="BookMyVenue home"
        >
          <span className="brand__mark" aria-hidden="true">B</span>
          <span>BookMy<span>Venue</span></span>
        </button>

        <div className="account-menu" ref={accountMenuRef}>
          <button
            ref={accountButtonRef}
            className="account-link"
            onClick={handleAccountClick}
            type="button"
            aria-label={accountLabel}
            aria-haspopup={isSignedIn ? 'menu' : undefined}
            aria-expanded={isSignedIn ? isMenuOpen : undefined}
            aria-controls={isSignedIn ? 'account-dropdown' : undefined}
            title={accountLabel}
          >
            {initial ? (
              <span className="account-link__initial" aria-hidden="true">{initial}</span>
            ) : (
              <svg className="account-link__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5.5 20c.5-3.4 2.8-5.5 6.5-5.5s6 2.1 6.5 5.5" />
              </svg>
            )}
          </button>

          {isSignedIn && isMenuOpen && (
            <div className="account-dropdown">
              <div id="account-dropdown" role="menu" aria-label="Account menu">
                <button type="button" role="menuitem" onClick={() => navigateFromMenu('/bookings')}>
                  Bookings
                </button>
                <button type="button" role="menuitem" onClick={() => navigateFromMenu('/settings')}>
                  Settings
                </button>
                <button className="account-dropdown__logout" type="button" role="menuitem" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}

export default SiteNavbar
