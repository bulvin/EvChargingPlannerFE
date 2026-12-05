import { useState } from 'react'

export function HomePage() {
  const [verified, setVerified] = useState(false)

  return (
    <main className="min-h-screen bg-base-200 p-6 grid place-items-center">
      <section className="card w-full max-w-lg bg-base-100 shadow-xl">
        <div className="card-body gap-6">
          <span className="badge badge-primary">EV Charging Planner</span>
          <h1 className="card-title text-3xl">Ready to charge</h1>
          <p>React, TypeScript, and daisyUI are ready to use.</p>
          <button className="btn btn-primary" onClick={() => setVerified(true)}>
            Test interaction
          </button>
          {verified && <div role="status" className="alert alert-success">The interaction works correctly.</div>}
        </div>
      </section>
    </main>
  )
}

