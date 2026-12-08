import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { createInitialState, DEFAULT_PRESET, PRESETS, syncDemoUserNames } from '../lib/data.js'
import {
  addProduct as addProductFn,
  authenticate,
  createPurchase as createPurchaseFn,
  createSale as createSaleFn,
  deleteProduct as deleteProductFn,
  receivePurchase as receivePurchaseFn,
  recordStockIn as recordStockInFn,
  recordStockOut as recordStockOutFn,
  safeUser,
  setMinimumStock as setMinimumStockFn,
  updateProduct as updateProductFn,
} from '../lib/ims.js'

const STATE_KEY = 'stockroom.state.v1'
const SESSION_KEY = 'stockroom.session.v1'
const THEME_KEY = 'stockroom.theme'

const ImsContext = createContext(null)

function readState() {
  try {
    const raw = localStorage.getItem(STATE_KEY)
    if (!raw) return createInitialState(DEFAULT_PRESET)
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.users)) {
      return createInitialState(DEFAULT_PRESET)
    }
    return { ...parsed, users: syncDemoUserNames(parsed.users) }
  } catch {
    return createInitialState(DEFAULT_PRESET)
  }
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.userId) return null
    return parsed
  } catch {
    return null
  }
}

function readTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    /* ignore */
  }
  return 'light'
}

export function ImsProvider({ children, initialState, signedInAs = null }) {
  const [state, setState] = useState(() => initialState || readState())
  const [session, setSession] = useState(() =>
    signedInAs
      ? { userId: signedInAs, role: 'admin', loginAt: new Date().toISOString() }
      : readSession(),
  )
  const [theme, setTheme] = useState(readTheme)
  const [lastPreset, setLastPreset] = useState(state.preset || DEFAULT_PRESET)

  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state))
    } catch {
      /* storage may be unavailable */
    }
  }, [state])

  useEffect(() => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      else localStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [session])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const user = useMemo(() => {
    if (!session) return null
    const found = state.users.find((u) => u.id === session.userId)
    return found ? safeUser(found) : null
  }, [session, state.users])

  const run = useCallback(
    (fn, ...args) => {
      const result = fn(state, ...args)
      if (result.ok && result.state) setState(result.state)
      return result
    },
    [state],
  )

  const login = useCallback(
    (role, email, password) => {
      const result = authenticate(state, { email, password, role })
      if (result.ok) setSession(result.session)
      return result
    },
    [state],
  )

  const logout = useCallback(() => setSession(null), [])

  const resetTo = useCallback((presetKey) => {
    const preset = PRESETS[presetKey] || PRESETS[DEFAULT_PRESET]
    setState(preset.build())
    setLastPreset(preset.key)
    return preset
  }, [])

  const actions = useMemo(
    () => ({
      addProduct: (input) => run(addProductFn, input, user),
      updateProduct: (id, input) => run(updateProductFn, id, input, user),
      deleteProduct: (id) => run(deleteProductFn, id, user),
      setMinimumStock: (id, minimum) => run(setMinimumStockFn, id, minimum, user),
      recordStockIn: (input) => run(recordStockInFn, input, user),
      recordStockOut: (input) => run(recordStockOutFn, input, user),
      createPurchase: (input) => run(createPurchaseFn, input, user),
      receivePurchase: (id) => run(receivePurchaseFn, id, user),
      createSale: (input) => run(createSaleFn, input, user),
      logout,
      resetTo,
    }),
    [run, user, logout, resetTo],
  )

  const value = useMemo(
    () => ({
      state,
      user,
      isAuthenticated: Boolean(user),
      theme,
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      setTheme,
      login,
      logout,
      lastPreset,
      ...actions,
    }),
    [state, user, theme, login, logout, lastPreset, actions],
  )

  return <ImsContext.Provider value={value}>{children}</ImsContext.Provider>
}

export function useIms() {
  const ctx = useContext(ImsContext)
  if (!ctx) throw new Error('useIms must be used inside ImsProvider')
  return ctx
}
