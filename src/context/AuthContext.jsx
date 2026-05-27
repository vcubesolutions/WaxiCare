import { createContext, useContext, useEffect, useState } from 'react'
import {
  signUp   as authSignUp,
  signIn   as authSignIn,
  signInWithGoogle as authGoogle,
  signOut  as authSignOut,
  sendPasswordReset,
  onAuthStateChange,
} from '../services/authService'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      signUp:           (email, password, fullName) => authSignUp({ email, password, fullName }),
      signIn:           (email, password)           => authSignIn({ email, password }),
      signInWithGoogle: authGoogle,
      resetPassword:    (email)                     => sendPasswordReset(email),
      signOut:          authSignOut,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
