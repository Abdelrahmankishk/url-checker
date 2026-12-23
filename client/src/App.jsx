import { useState } from 'react';

function App() {
  const [url, setUrl] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();

    const response = await fetch('/api/check-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const data = await response.json();

    console.log(data); // we'll show this on the page in Step 4
  }

  return (
    <main>
      <h1>URL Checker</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <button type="submit">Check</button>
      </form>
    </main>
  );
}

export default App;