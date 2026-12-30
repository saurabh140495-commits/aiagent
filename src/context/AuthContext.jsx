import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi, getStoredToken, orgApi, setStoredToken } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken)
  const [user, setUser] = useState(null)
  const [organization, setOrganization] = useState(null)
  const [initializing, setInitializing] = useState(Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    setStoredToken('')
    setToken('')
    setUser(null)
    setOrganization(null)
  }, [])

  const applySession = useCallback(data => {
    if (data.access_token) {
      setStoredToken(data.access_token)
      setToken(data.access_token)
    }
    setUser(data.user || null)
    setOrganization(data.organization || null)
  }, [])

  const refreshMe = useCallback(async overrideToken => {
    const activeToken = overrideToken !== undefined ? overrideToken : token
    if (!activeToken) {
      setInitializing(false)
      return null
    }
    try {
      const data = await authApi.me(activeToken)
      setUser(data.user)
      setOrganization(data.organization)
      return data
    } catch (err) {
      if (err.status === 401) clearSession()
      return null
    } finally {
      setInitializing(false)
    }
  }, [token, clearSession])

  useEffect(() => {
    if (token && !user) {
      refreshMe(token)
    } else {
      setInitializing(false)
    }
  }, [])

  const register = useCallback(async ({ fullName, email, password, organizationName, organizationSlug }) => {
    const data = await authApi.register({
      full_name: fullName,
      email,
      password,
      organization_name: organizationName,
      organization_slug: organizationSlug || undefined,
    })
    applySession(data)
    return data
  }, [applySession])

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password })
    applySession(data)
    return data
  }, [applySession])

  const logout = useCallback(async () => {
    try {
      if (token) await authApi.logout(token)
    } catch {
      // Clear client session even if server is offline
    } finally {
      clearSession()
    }
  }, [token, clearSession])

  const updateOrganization = useCallback(async changes => {
    const updated = await orgApi.updateCurrent(changes, token)
    setOrganization(updated)
    return updated
  }, [token])

  const createOrganization = useCallback(async payload => {
    return orgApi.create(payload)
  }, [])

  const value = {
    token,
    user,
    organization,
    initializing,
    isAuthenticated: Boolean(token && user),
    register,
    login,
    logout,
    refreshMe,
    updateOrganization,
    createOrganization,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
