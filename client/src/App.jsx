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
      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        return;
      }

      setResult(data);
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

      {result && !result.working && <p>❌ The URL is not working.</p>}

      {result?.working && (
        <p>
          {result.valid
            ? '✅ The URL is working and returned a valid response'
            : '⚠️ The URL is reachable but did not return a valid response'}
          {' '}(status {result.status}).
        </p>
      )}
    </main>
  );
}

export default App;