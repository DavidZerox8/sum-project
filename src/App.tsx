import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import './App.css'

const SUM_ENDPOINT = 'http://test-api.test/api/sum' // Replace with the real backend endpoint when it is available.

type SumResponse = {
  sum: number
}

function App() {
  const [inputs, setInputs] = useState({ a: '', b: '' })
  const [result, setResult] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setInputs((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setResult(null)

    const parsedA = Number(inputs.a)
    const parsedB = Number(inputs.b)

    if (!Number.isFinite(parsedA) || !Number.isFinite(parsedB)) {
      setError('Both values must be valid numbers.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(SUM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ a: parsedA, b: parsedB }),
      })

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`)
      }

      const data: SumResponse = await response.json()
      if (typeof data?.sum !== 'number') {
        throw new Error('Unexpected response format.')
      }

      setResult(data.sum)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error occurred.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <h1>Sum Calculator</h1>
      <form className="sum-form" onSubmit={handleSubmit}>
        <label className="input-group">
          Number A
          <input
            type="number"
            name="a"
            value={inputs.a}
            onChange={handleChange}
            placeholder="Enter first value"
            disabled={loading}
            required
          />
        </label>
        <label className="input-group">
          Number B
          <input
            type="number"
            name="b"
            value={inputs.b}
            onChange={handleChange}
            placeholder="Enter second value"
            disabled={loading}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Calculating...' : 'Calculate'}
        </button>
      </form>
      <div className="status-area" aria-live="polite">
        {error && <p className="status error">Error: {error}</p>}
        {result !== null && !loading && <p className="status success">Result: {result}</p>}
        {!error && result === null && loading && <p className="status info">Calculating...</p>}
      </div>
    </main>
  )
}

export default App
