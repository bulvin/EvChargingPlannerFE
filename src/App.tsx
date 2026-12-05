import { ChargerCalendar } from './features/charger-calendar'
import { ReservationsScreen } from './features/reservations'
import { SignInForm, useAuth } from './features/auth'
import { CreateReservationForm } from './features/create-reservation'
import { ChargersScreen } from './features/chargers'
import { useState } from 'react'
import { EnergyMixScreen } from './features/energy-mix'
import { ChargingWindowScreen } from './features/charging-window'
import { Navigation, type Screen } from './navigation/Navigation'

export default function App() {
    const auth = useAuth()
    const [calendarVersion, setCalendarVersion] = useState(0)
    const [screen, setScreen] = useState<Screen>('energy-mix')
    const [returnChargerId, setReturnChargerId] = useState<string | null>(null)

    const [returnScreen, setReturnScreen] = useState<Screen>('chargers')

    async function signIn(email: string, password: string) {
        const success = await auth.signIn(email, password)
        if (success) setScreen(returnScreen)
        return success
    }

    return <>
        <Navigation screen={screen} onNavigate={setScreen} signedInEmail={auth.email} onSignOut={auth.signOut} />
        {screen === 'sign-in' && <main className="min-h-screen bg-base-200 py-10">
            <SignInForm signedInEmail={auth.email} loading={auth.loading} error={auth.error} onSignIn={signIn} onSignOut={auth.signOut} />
        </main>}
        {screen === 'reservations' && (auth.accessToken
            ? <ReservationsScreen key={auth.accessToken} accessToken={auth.accessToken} onSessionExpired={auth.expireSession} />
            : <main className="min-h-screen bg-base-200 px-4 py-10 sm:px-8"><div className="mx-auto max-w-6xl space-y-5">
                <h1 className="text-4xl font-bold">My reservations</h1>
                <p>Sign in to view your reservations.</p>
                <button type="button" className="btn btn-primary" onClick={() => { setReturnScreen('reservations'); setScreen('sign-in') }}>Sign in</button>
            </div></main>)}
        {screen === 'energy-mix' && <EnergyMixScreen />}
        {screen === 'charging-window' && <ChargingWindowScreen />}
        {screen === 'chargers' && <ChargersScreen initialSelectedId={returnChargerId} renderReservation={charger => auth.accessToken
            ? <div key={charger.id} className="space-y-6"><ChargerCalendar refreshVersion={calendarVersion} chargerId={charger.id} accessToken={auth.accessToken} onSessionExpired={auth.expireSession} /><CreateReservationForm onCreated={() => setCalendarVersion(value => value + 1)} key={charger.id} chargerId={charger.id} chargerName={charger.name} location={charger.location} accessToken={auth.accessToken} onSessionExpired={auth.expireSession} /></div>
            : <section aria-label="Selected charger" className="card border border-primary bg-base-100 shadow-sm">
                <div className="card-body gap-4">
                    <h2 className="card-title">{charger.name}</h2>
                    <p className="text-base-content/70">{charger.location}</p>
                    <p>Sign in to view reservations and reserve this charger.</p>
                    <div className="card-actions"><button type="button" className="btn btn-primary" onClick={() => {
                        setReturnScreen('chargers')
                        setReturnChargerId(charger.id)
                        setScreen('sign-in')
                    }}>Sign in to reserve</button></div>
                </div>
            </section>} />}
    </>
}





