import { useState } from 'react'

interface Props {
    signedInEmail: string | null
    loading: boolean
    error: string | null
    onSignIn: (email: string, password: string) => Promise<boolean>
    onSignOut: () => void
}

export function SignInForm({ signedInEmail, loading, error, onSignIn, onSignOut }: Props) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    if (signedInEmail) return <section aria-label="Account" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-8">
        <p>Signed in as <strong>{signedInEmail}</strong></p>
        <button type="button" className="btn btn-sm btn-outline" onClick={onSignOut}>Sign out</button>
    </section>

    return <section aria-labelledby="sign-in-heading" className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
        <form className="card border border-base-300 bg-base-100 shadow-sm" onSubmit={async event => {
            event.preventDefault()
            if (await onSignIn(email, password)) setPassword('')
        }}>
            <div className="card-body gap-4">
                <h2 id="sign-in-heading" className="card-title">Sign in to reserve a charger</h2>
                <p className="text-sm text-base-content/70">Use your existing account.</p>
                <fieldset disabled={loading} className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
                    <div className="space-y-2"><label htmlFor="sign-in-email" className="block font-semibold">Email</label><input id="sign-in-email" name="email" type="email" autoComplete="username" required className="input sign-in-input w-full" value={email} onChange={event => setEmail(event.target.value)} /></div>
                    <div className="space-y-2"><label htmlFor="sign-in-password" className="block font-semibold">Password</label><input id="sign-in-password" name="password" type="password" autoComplete="current-password" required className="input sign-in-input w-full" value={password} onChange={event => setPassword(event.target.value)} /></div>
                    <button className="btn btn-primary" type="submit">{loading ? 'Signing in…' : 'Sign in'}</button>
                </fieldset>
                {loading && <p role="status" className="text-sm">Signing in…</p>}
                {error && <p role="alert" className="text-error">{error}</p>}
            </div>
        </form>
    </section>
}

