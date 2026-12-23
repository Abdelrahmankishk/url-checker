import { useRef, useState } from 'react';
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

// Same rules as the server, which still does its own checks
function validateUrl(value) {
  const text = value.trim();

  if (!text) return 'Enter a website address.';
  if (text.length > 2048) return 'This address is too long. Use 2048 characters or fewer.';
  if (/\s/.test(text)) return 'Remove the spaces from the address.';

  let parsed;
  try {
    const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text);
    parsed = new URL(hasScheme ? text : `https://${text}`);
  } catch {
    return 'This isn’t a valid address. Try something like example.com.';
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return 'Use an address that starts with http or https.';
  }
  if (parsed.username || parsed.password) {
    return 'Remove the username or password from the address.';
  }
  if (!['', '80', '443'].includes(parsed.port)) {
    return 'Only ports 80 and 443 can be checked.';
  }
  if (!parsed.hostname.includes('.') && !parsed.hostname.startsWith('[')) {
    return 'Add the full domain, like example.com.';
  }

  return '';
}

function Icon({ name }) {
  return (
    <svg className="answer__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Plane({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 11L22 3l-6 18-4.5-7.5L2 11zM11.5 13.5L22 3" />
    </svg>
  );
}

function App() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [inputError, setInputError] = useState('');
  const inputRef = useRef(null);
  const [checkedUrl, setCheckedUrl] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);
    setError('');

    const message = validateUrl(url);
    setInputError(message);
    if (message) {
      inputRef.current.focus();
      return;
    }

    setIsLoading(true);
    setCheckedUrl(url.trim());

    try {
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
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
        <h1 className="checker__title">
          URL Checker
          <Plane className="plane checker__plane" />
        </h1>
        <svg className="checker__trail" viewBox="0 0 240 24" aria-hidden="true">
          <path d="M2 14Q32 2 62 14T122 14T182 14T238 10" />
        </svg>
        <p className="checker__intro">Paste a link and see who answers.</p>
      </header>

      <form className="checker__form" onSubmit={handleSubmit} noValidate>
        <label className="checker__label" htmlFor="url-input">
          Website address
        </label>
        <div className="checker__row">
          <div className="checker__field">
            <svg className="checker__link-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
            </svg>
            <input
              id="url-input"
              ref={inputRef}
              aria-invalid={Boolean(inputError)}
              aria-describedby="url-error"
              className="checker__input"
              type="text"
              inputMode="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setInputError('');
              }}
              readOnly={isLoading}
              required
            />
          </div>
          <button className="checker__button" type="submit" disabled={isLoading}>
            {isLoading ? 'Checking' : 'Check'}
            <Plane className="plane checker__button-plane" />
          </button>
        </div>
        <div id="url-error" className="checker__error" role="alert">
          {inputError && (
            <div key={inputError} className="note">
              <span className="note__badge" aria-hidden="true">
                <svg className="note__icon" viewBox="0 0 24 24">
                  <path d="M3 6h18v12H3zM3 7l9 7 9-7" />
                </svg>
                <span className="note__mark">!</span>
              </span>
              <div>
                <p className="note__title">Check the address</p>
                <p className="note__message">{inputError}</p>
              </div>
            </div>
          )}
        </div>
      </form>

      <section className="checker__result" aria-live="polite">
        {isLoading && (
          <div className="answer answer--loading">
            <div className="answer__text">
              <h2 className="answer__title">Checking the link</h2>
              <p className="answer__message">This can take a few seconds.</p>
              <p className="answer__url">{checkedUrl}</p>
            </div>
            <div className="spinner" aria-hidden="true" />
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
              <p className="answer__url">{checkedUrl}</p>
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
