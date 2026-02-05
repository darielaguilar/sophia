'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { LogIn, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { checkRateLimit } from '@/lib/rateLimit'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            // Debug: Log Supabase client info
            console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
            console.log('Attempting login with email:', email)
            console.log('Password length:', password.length)

            // Apply rate limiting
            if (!checkRateLimit(email)) {
                setError('Too many attempts. Please wait and try again.')
                return;
            }

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            console.log('Login response:', { data, error, hasUser: !!data?.user, hasSession: !!data?.session })
            console.log('Full error object:', JSON.stringify(error, null, 2))
            console.log('Full data object:', JSON.stringify(data, null, 2))

            if (error) {
                console.error('Supabase auth error:', error)
                setError(`Auth Error: ${error.message} (Code: ${error.code || 'unknown'})`)
            } else if (data.user) {
                console.log('Login successful, user:', data.user.id)
                router.push('/')
            } else {
                setError('Login failed - no user data returned')
            }
        } catch (err) {
            console.error('Login exception:', err)
            const errorMessage = err instanceof Error ? err.message : 'Unknown error'
            setError(`Exception: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }

    const handleSignUp = async () => {
        setLoading(true)
        setError(null)

        try {
            const { error } = await supabase.auth.signUp({
                email,
                password,
            })

            if (error) {
                setError(error.message)
            } else {
                setError('Check your email for the confirmation link!')
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.')
            console.error('Sign up error:', err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-stone-50 dark:bg-stone-950 p-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl shadow-xl border border-slate-200/50 dark:border-white/10 p-8"
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-stone-900 rounded-2xl flex items-center justify-center mb-4">
                        <span className="text-white text-3xl font-bold italic">S</span>
                    </div>
                    <h1 className="text-2xl font-bold text-stone-900 dark:text-white">Welcome to Sophia</h1>
                    <p className="text-stone-500 text-sm mt-1 text-center">Your visual knowledge garden</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase text-stone-400 mb-1 ml-1" htmlFor="email">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-slate-200 dark:border-white/5 focus:outline-none focus:ring-2 focus:ring-stone-900 transition-all text-stone-900 dark:text-white"
                            placeholder="hello@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-stone-400 mb-1 ml-1" htmlFor="password">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-slate-200 dark:border-white/5 focus:outline-none focus:ring-2 focus:ring-stone-900 transition-all text-stone-900 dark:text-white"
                            required
                        />
                    </div>

                    {error && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-xs text-red-500 mt-2 text-center"
                        >
                            {error}
                        </motion.p>
                    )}

                    <div className="pt-2 space-y-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-stone-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-stone-800 transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : <LogIn size={20} />}
                            Sign In
                        </button>

                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-200 dark:border-white/5"></span>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white dark:bg-stone-900 px-2 text-stone-400">Or continue with</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={async () => {
                                setLoading(true);
                                await supabase.auth.signInWithOAuth({
                                    provider: 'google',
                                    options: {
                                        redirectTo: `${window.location.origin}/auth/callback`,
                                    },
                                });
                            }}
                            disabled={loading}
                            className="w-full py-3 bg-white dark:bg-transparent text-stone-900 dark:text-white border border-slate-200 dark:border-white/10 rounded-xl font-bold hover:bg-stone-50 dark:hover:bg-white/5 transition-all disabled:opacity-50 text-sm flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-5.38z"
                                />
                            </svg>
                            Google
                        </button>

                        <button
                            type="button"
                            onClick={handleSignUp}
                            disabled={loading}
                            className="w-full py-3 bg-white dark:bg-transparent text-stone-900 dark:text-white border border-slate-200 dark:border-white/10 rounded-xl font-bold hover:bg-stone-50 dark:hover:bg-white/5 transition-all disabled:opacity-50 text-sm"
                        >
                            Create Account
                        </button>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5">
                    <p className="text-center text-xs text-stone-400 px-4 leading-relaxed">
                        By signing in, you agree to our Terms of Service and Privacy Policy. All your data stays yours.
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
