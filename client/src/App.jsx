import { useState } from 'react';

function App() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);
    setError('');

    try {
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const body = await response.json();

      if (!body.success) {
        setError(body.error.message);
        return;
      }

      setResult(body.data);
    } catch {
      setError('Could not reach the server. Please try again.');
    }
  }

  return (
    <main>
      <h1>URL Checker</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          inputMode="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <button type="submit">Check</button>
      </form>

      {error && <p>{error}</p>}

            {result && (
        <p>
          {result.valid ? '✅' : result.working ? '⚠️' : '❌'} {result.message}
          {result.status && ` (status ${result.status})`}
        </p>
      )}
    </main>
  );
}

export default App;