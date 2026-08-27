import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** Opens an overlay route (Drawer/Modal) while recording the current location as the background. */
export function useOpenOverlay() {
  const navigate = useNavigate()
  const location = useLocation()
  return useCallback((path: string) => navigate(path, { state: { backgroundLocation: location } }), [navigate, location])
}

/** Closes the current overlay route, returning to its background location (or a fallback list route). */
export function useCloseOverlay(fallback: string) {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as { backgroundLocation?: { pathname: string; search: string } } | null
  return useCallback(() => {
    if (state?.backgroundLocation) {
      navigate(`${state.backgroundLocation.pathname}${state.backgroundLocation.search}`, { replace: true })
    } else {
      navigate(fallback, { replace: true })
    }
  }, [navigate, state, fallback])
}
