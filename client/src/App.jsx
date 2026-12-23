import { useState } from 'react';
import './App.css';

const ICONS = {
  ok: 'M5 12.5l4.5 4.5L19 7.5',
  warn: 'M12 5v8M12 18v.5',
  fail: 'M6 6l12 12M18 6L6 18',
};

const TITLES = {
  ok: 'It works',
  warn: 'It answered, but with a problem',
  fail: 'No answer',
};

function Icon({ name }) {
  return (
    <svg className="answer__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function App() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);
    setError('');
    setIsLoading(true);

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
    } finally {
      setIsLoading(false);
    }
  }

  const verdict = result && (result.valid ? 'ok' : result.working ? 'warn' : 'fail');

  return (
    <main className="checker">
      <header className="checker__header">
        <h1 className="checker__title">URL Checker</h1>
        <p className="checker__intro">Paste a link and see who answers.</p>
      </header>

      <form className="checker__form" onSubmit={handleSubmit}>
        <label className="checker__label" htmlFor="url-input">
          Website address
        </label>
        <div className="checker__row">
          <input
            id="url-input"
            className="checker__input"
            type="text"
            inputMode="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            readOnly={isLoading}
            required
          />
          <button className="checker__button" type="submit" disabled={isLoading}>
            {isLoading ? 'Checking' : 'Check'}
          </button>
        </div>
      </form>

      <section className="checker__result" aria-live="polite">
        {isLoading && (
          <div className="answer answer--loading">
            <div className="answer__text">
              <h2 className="answer__title">Checking the link</h2>
              <p className="answer__message">This can take a few seconds.</p>
            </div>
            <div className="stamp" aria-hidden="true" />
          </div>
        )}

        {!isLoading && !result && !error && (
          <div className="answer answer--empty">
            <div className="answer__text">
              <h2 className="answer__title">Nothing checked yet</h2>
              <p className="answer__message">Enter an address above, then press Check.</p>
            </div>
            <div className="stamp" aria-hidden="true" />
          </div>
        )}

        {error && (
          <div className="answer answer--error">
            <div className="answer__text">
              <Icon name="fail" />
              <h2 className="answer__title">The check didn’t run</h2>
              <p className="answer__message">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className={`answer answer--${verdict}`}>
            <div className="answer__text">
              <Icon name={verdict} />
              <h2 className="answer__title">{TITLES[verdict]}</h2>
              <p className="answer__message">{result.message}</p>
            </div>
            <div className="stamp">
              <span className="stamp__code">{result.status || '–'}</span>
              <span className="stamp__label">{result.status ? 'status' : 'no status'}</span>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;