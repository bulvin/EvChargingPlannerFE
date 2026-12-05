import { ChargersScreen } from './features/chargers'
import { useState } from 'react'
import { EnergyMixScreen } from './features/energy-mix'
import { ChargingWindowScreen } from './features/charging-window'
import { Navigation, type Screen } from './navigation/Navigation'

export default function App() {
    const [screen, setScreen] = useState<Screen>('energy-mix')
    return <>
        <Navigation screen={screen} onNavigate={setScreen} />
        {screen === 'energy-mix' ? <EnergyMixScreen /> : screen === 'charging-window' ? <ChargingWindowScreen /> : <ChargersScreen />}
    </>
}

