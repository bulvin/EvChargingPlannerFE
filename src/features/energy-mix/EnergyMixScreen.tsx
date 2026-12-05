import { useEnergyMix } from './useEnergyMix'

const fuels: Record<string, { label: string; color: string }> = {
    wind: { label: 'Wind', color: '#0f766e' },
    solar: { label: 'Solar', color: '#eab308' },
    nuclear: { label: 'Nuclear', color: '#8b5cf6' },
    hydro: { label: 'Hydro', color: '#0284c7' },
    biomass: { label: 'Biomass', color: '#65a30d' },
    gas: { label: 'Gas', color: '#c2410c' },
    coal: { label: 'Coal', color: '#475569' },
    imports: { label: 'Imports', color: '#db2777' },
    other: { label: 'Other', color: '#78716c' },
}

const fuelOrder = ['wind', 'solar', 'nuclear', 'hydro', 'biomass', 'gas', 'coal', 'imports', 'other']
const compareFuels = (a: string, b: string) => {
    const rank = (fuel: string) => {
        const index = fuelOrder.indexOf(fuel)
        return index === -1 ? fuelOrder.length : index
    }
    return rank(a) - rank(b) || a.localeCompare(b)
}
const fuelInfo = (fuel: string) => fuels[fuel] ?? { label: fuel, color: '#78716c' }
const percent = (value: number) => `${value.toFixed(1)}%`
const dateLabel = (date: string) => new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
}).format(new Date(`${date}T00:00:00Z`))

export function EnergyMixScreen() {
    const { days, loading, error, retry } = useEnergyMix()
    const sources = [...new Set(days.flatMap(day => Object.keys(day.averages)))].sort(compareFuels)

    return (
        <main className="min-h-screen bg-base-200 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-6xl space-y-8">
                <header className="space-y-3">
                    <span className="badge badge-outline">EV Charging Planner</span>
                    <h1 className="text-4xl font-bold tracking-tight">Your energy outlook</h1>
                    <p className="max-w-2xl text-base-content/70">Compare the generation mix and clean-energy share over three days.</p>
                </header>

                {loading ? <div role="status" className="flex items-center gap-3 py-16"><span className="loading loading-spinner" />Loading energy mix…</div>
                    : error ? <div role="alert" className="alert alert-error"><span>{error}</span><button className="btn btn-sm" onClick={retry}>Try again</button></div>
                        : days.length === 0 ? <div role="status" className="alert">No energy mix data is available yet.</div>
                            : <>
                                <p className="text-sm text-base-content/70">Averages are based on available intervals. Partial days may not represent the full daily mix. Values may change as forecasts are updated. Complete coverage does not mean final data.</p>
                                <section aria-label="Daily energy comparison" className="grid gap-5 md:grid-cols-3">
                                    {days.map(day => {
                                        const entries = Object.entries(day.averages).sort(([a], [b]) => compareFuels(a, b))
                                        const total = entries.reduce((sum, [, value]) => sum + value, 0)
                                        return <article key={day.date} className="card bg-base-100 shadow-sm border border-base-300">
                                            <div className="card-body gap-5">
                                                <div className="min-h-8">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h2 className="card-title">{dateLabel(day.date)}</h2>
                                                        {day.completeness !== 'complete' && <span className="badge badge-outline badge-sm shrink-0">
                                                            {day.completeness === 'partial' ? 'Partial data' : 'Missing data'}
                                                        </span>}
                                                    </div>
                                                </div>
                                                {day.cleanEnergyShare === null ? <p className="py-8 text-base-content/60">Data unavailable</p> : <>
                                                    <div><p className="text-5xl font-bold tabular-nums">{percent(day.cleanEnergyShare)}</p><p className="mt-2 text-sm text-base-content/60">clean energy</p></div>
                                                    <div aria-hidden="true" className="flex h-5 overflow-hidden rounded-full bg-base-200">
                                                        {entries.filter(([, value]) => value > 0).map(([fuel, value]) => <span key={fuel} style={{ width: `${total ? value / total * 100 : 0}%`, backgroundColor: fuelInfo(fuel).color }} />)}
                                                    </div>
                                                    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                                        {entries.map(([fuel, value]) => <li key={fuel} className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: fuelInfo(fuel).color }} /><span>{fuelInfo(fuel).label}</span><span className="ml-auto tabular-nums">{percent(value)}</span></li>)}
                                                    </ul>
                                                </>}
                                            </div>
                                        </article>
                                    })}
                                </section>
                                <section className="card bg-base-100 shadow-sm">
                                    <div className="card-body">
                                        <h2 className="card-title">The mix, side by side</h2>
                                        <div className="overflow-x-auto">
                                            <table className="table">
                                                <caption className="sr-only">Average daily generation share by fuel, in percent</caption>
                                                <thead><tr><th scope="col">Energy source</th>{days.map(day => <th scope="col" key={day.date}>{dateLabel(day.date)}{day.completeness !== 'complete' && <span className="block font-normal">{day.completeness === 'missing' ? 'Missing data' : `Partial · ${day.receivedSlots}/${day.expectedSlots} intervals`}</span>}</th>)}</tr></thead>
                                                <tbody>{sources.map(fuel => <tr key={fuel}><th scope="row">{fuelInfo(fuel).label}</th>{days.map(day => <td key={day.date} className="tabular-nums">{day.cleanEnergyShare === null ? 'Unavailable' : day.averages[fuel] === undefined ? '—' : percent(day.averages[fuel])}</td>)}</tr>)}</tbody>
                                            </table>
                                        </div>
                                    </div>
                                </section>
                                <p className="text-sm text-base-content/60">Clean energy includes wind, solar, hydro, nuclear, and biomass. Values are daily averages of available intervals, grouped by UTC date.</p>
                            </>}
            </div>
        </main>
    )
}


