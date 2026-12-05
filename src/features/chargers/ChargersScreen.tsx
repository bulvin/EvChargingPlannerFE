import type { ReactNode } from 'react'
import type { Charger } from './chargersApi'
import { useChargers } from './useChargers'

export function ChargersScreen({ renderReservation, initialSelectedId = null }: { renderReservation?: (charger: Charger) => ReactNode; initialSelectedId?: string | null }) {
    const { chargers, selectedId, selectCharger, selectedCharger, loading, error, retry } = useChargers(initialSelectedId)
    return (
        <main className="min-h-screen bg-base-200 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-6xl space-y-8">
                <header className="space-y-3">
                    <span className="badge badge-outline">EV Charging Planner</span>
                    <h1 className="text-4xl font-bold tracking-tight">Choose your charger</h1>
                </header>
                {loading ? <p role="status" className="flex items-center gap-3 py-12"><span className="loading loading-spinner" aria-hidden="true" />Loading chargers…</p>
                    : error ? <div role="alert" className="alert alert-error"><span>{error}</span><button type="button" className="btn btn-sm" onClick={retry}>Try again</button></div>
                    : chargers.length === 0 ? <p role="status" className="alert">No chargers are listed yet. Please check again later.</p>
                    : <>
                        <fieldset>
                            <legend className="sr-only">Select a charger</legend>
                            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {chargers.map(charger => <label key={charger.id} className={`card cursor-pointer border bg-base-100 shadow-sm ${selectedId === charger.id ? 'border-primary' : 'border-base-300'}`}>
                                    <div className="card-body gap-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <span className="card-title">{charger.name}</span>
                                            <input type="radio" name="charger" value={charger.id} checked={selectedId === charger.id} onChange={() => selectCharger(charger.id)} className="radio radio-primary shrink-0" />
                                        </div>
                                        <span className="text-base-content/70">{charger.location}</span>
                                    </div>
                                </label>)}
                            </div>
                        </fieldset>
                        {selectedCharger && (renderReservation ? renderReservation(selectedCharger) : <section role="status" aria-label="Selected charger" className="card border border-primary bg-base-100 shadow-sm">
                            <div className="card-body">
                                <h2 className="card-title">Selected charger</h2>
                                <p className="font-semibold">{selectedCharger.name}</p>
                                <p className="text-base-content/70">{selectedCharger.location}</p>
                            </div>
                        </section>)}
                    </>}
            </div>
        </main>
    )
}



