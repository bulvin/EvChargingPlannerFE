export type Screen = 'energy-mix' | 'charging-window' | 'chargers'

export function Navigation({ screen, onNavigate }: { screen: Screen; onNavigate: (screen: Screen) => void }) {
    return <nav aria-label="Main navigation" className="border-b border-base-300 bg-base-100 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2">
            <button type="button" className={`btn btn-sm ${screen === 'energy-mix' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'energy-mix' ? 'page' : undefined} onClick={() => onNavigate('energy-mix')}>Energy mix</button>
            <button type="button" className={`btn btn-sm ${screen === 'charging-window' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'charging-window' ? 'page' : undefined} onClick={() => onNavigate('charging-window')}>Charging window</button>
            <button type="button" className={`btn btn-sm ${screen === 'chargers' ? 'btn-primary' : 'btn-ghost'}`} aria-current={screen === 'chargers' ? 'page' : undefined} onClick={() => onNavigate('chargers')}>Chargers</button>
        </div>
    </nav>
}

