import { useChargingWindow } from './useChargingWindow'

const dateTime = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    timeZoneName: 'short',
})

export function ChargingWindowScreen() {
    const { hours, changeHours, result, loading, error, search } = useChargingWindow()
    return (
        <main className="min-h-screen bg-base-200 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-6xl space-y-8">
                <header className="space-y-3">
                    <span className="badge badge-outline">EV Charging Planner</span>
                    <h1 className="text-4xl font-bold tracking-tight">Find your charging window</h1>
                    <p className="max-w-2xl text-base-content/70">Choose how long you need to charge. We will find a continuous window with the highest average clean-energy share in tomorrow and the following day's forecast.</p>
                </header>
                <section className="card max-w-xl border border-base-300 bg-base-100 shadow-sm">
                    <form className="card-body gap-5" onSubmit={event => { event.preventDefault(); void search() }}>
                        <label htmlFor="charging-hours" className="font-semibold">Charging duration</label>
                        <select id="charging-hours" className="select w-full" value={hours} onChange={event => changeHours(Number(event.target.value))}>
                            {[1, 2, 3, 4, 5, 6].map(value => <option key={value} value={value}>{value} {value === 1 ? 'hour' : 'hours'}</option>)}
                        </select>
                        <button className="btn btn-primary" type="submit" disabled={loading}>
                            {loading && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
                            {loading ? 'Finding a window…' : 'Find best window'}
                        </button>
                        {loading && <p role="status" className="text-sm">Checking available forecast intervals…</p>}
                        {error && <p role="alert" className="text-error">{error}</p>}
                    </form>
                </section>
                {result && <section aria-labelledby="window-result" role="status" className="card border border-primary bg-base-100 shadow-sm">
                    <div className="card-body gap-6">
                        <h2 id="window-result" className="card-title">Your recommended {hours}-hour window</h2>
                        <dl className="grid gap-6 md:grid-cols-3">
                            <div><dt className="text-sm text-base-content/70">Start</dt><dd className="mt-2 text-xl font-semibold"><time dateTime={result.from}>{dateTime.format(new Date(result.from))}</time></dd></div>
                            <div><dt className="text-sm text-base-content/70">End</dt><dd className="mt-2 text-xl font-semibold"><time dateTime={result.to}>{dateTime.format(new Date(result.to))}</time></dd></div>
                            <div><dt className="text-sm text-base-content/70">Average clean energy</dt><dd className="mt-2 text-4xl font-bold tabular-nums">{result.averageCleanEnergyShare.toFixed(1)}%</dd></div>
                        </dl>
                        <p className="text-sm text-base-content/70">The recommendation uses complete, consecutive intervals. Forecast values may change.</p>
                    </div>
                </section>}
            </div>
        </main>
    )
}
