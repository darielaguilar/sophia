'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Session, User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'

type AuthContextType = {
    session: Session | null
    user: User | null
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
            const user = session?.user ?? null
            setUser(user)

            // Redirect if already logged in and on login page
            if (user && window.location.pathname === '/login') {
                router.push('/')
            }
        })

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            setSession(session)
            const user = session?.user ?? null
            setUser(user)

            if (event === 'SIGNED_IN') {
                router.refresh()
            }

            if (user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
                (async () => {
                    try {
                        const { error } = await supabase.from('profiles').upsert({
                            id: user.id,
                            email: user.email!,
                            updated_at: new Date().toISOString(),
                        });
                        if (error) {
                            console.error('Profile upsert failed:', error);
                        }
                    } catch (err) {
                        console.error('Profile upsert exception:', err);
                    }
                })();
            }

            if (event === 'SIGNED_IN' && window.location.pathname === '/login') {
                router.push('/')
            }
        })

        return () => subscription.unsubscribe()
    }, [supabase, router])

    const signOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    return (
        <AuthContext.Provider value={{ session, user, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
