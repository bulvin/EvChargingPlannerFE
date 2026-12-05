export type Screen = 'energy-mix' | 'charging-window' | 'chargers' | 'sign-in' | 'reservations'

interface Props {
    screen: Screen
    onNavigate: (screen: Screen) => void
    signedInEmail: string | null
    onSignOut: () => void
}

export function Navigation({ screen, onNavigate, signedInEmail, onSignOut }: Props) {
    return <nav aria-label="Main navigation" className="border-b border-base-300 bg-base-100 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
                <button type="button" className={`btn btn-sm ${screen === 'energy-mix' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'energy-mix' ? 'page' : undefined} onClick={() => onNavigate('energy-mix')}>Energy mix</button>
                <button type="button" className={`btn btn-sm ${screen === 'charging-window' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'charging-window' ? 'page' : undefined} onClick={() => onNavigate('charging-window')}>Charging window</button>
                <button type="button" className={`btn btn-sm ${screen === 'chargers' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'chargers' ? 'page' : undefined} onClick={() => onNavigate('chargers')}>Chargers</button>
                <button type="button" className={`btn btn-sm ${screen === 'reservations' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'reservations' ? 'page' : undefined} onClick={() => onNavigate('reservations')}>My reservations</button>
            </div>
            <div className="ml-auto flex min-w-0 items-center gap-3">
                {signedInEmail ? <>
                    <span className="max-w-48 truncate text-sm" title={signedInEmail}>{signedInEmail}</span>
                    <button type="button" className="btn btn-sm btn-outline" onClick={onSignOut}>Sign out</button>
                </> : <button type="button" className={`btn btn-sm ${screen === 'sign-in' ? 'btn-primary' : 'btn-outline'}`} aria-current={screen === 'sign-in' ? 'page' : undefined} onClick={() => onNavigate('sign-in')}>Sign in</button>}

            </div>
        </div>
    </nav>
}

