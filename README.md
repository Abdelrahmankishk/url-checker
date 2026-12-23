# 🔗 URL Checker

> 🤖 **A full stack feature built with AI.** Paste a link and see who answers.

Enter a URL and find out whether it is **working** (the server responds) and returns a **valid response** (a `2xx` status).

## ✨ Features

- ✅ Clear verdict: works, answered with a problem, or no answer
- 💬 Readable reasons: domain not found, timeout, SSL problems, too many redirects and more
- 📝 Instant input validation in the browser, checked again on the server
- ⏳ Loading spinner and a friendly result card

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| 🎨 Frontend | React 19, Vite 8, CSS |
| ⚙️ Backend | Node.js, Express 5 |
| 🛡️ Security | Helmet, express-rate-limit, ipaddr.js |

## 🧭 How It Works

```mermaid
flowchart LR
    A[⚛️ React form] --> B[🚦 Rate limit]
    B --> C[🔍 Validation]
    C --> D{💾 Cached or in progress?}
    D -- Yes --> G[📦 Result]
    D -- No --> E[🚧 Concurrency limit]
    E --> F[🌐 Safe HEAD / GET request]
    F --> G
```

# 🏗️ System Design Fundamentals
 
| Fundamental | How it's applied |
|---|---|
| 💾 Caching | Results are reused for 60 seconds |
| 🤝 Request coalescing | Simultaneous checks of the same URL share one request |
| 🚧 Backpressure | Concurrency limit with a bounded queue, then `503` |
| 🚦 Rate limiting | Caps requests per IP |
| ⏱️ Timeouts | No check can hang longer than 5 seconds |
| 🪂 Fallback | `GET` is used when `HEAD` fails or returns `400` or higher |
| 📜 API contract | One response shape with stable codes |
| 🧩 Separation of concerns | Each responsibility has its own module |
| 🛡️ Defense in depth | Validation, SSRF protection, size limits and security headers |

## 🛡️ Security

- 🔒 **SSRF protection:** only public IP addresses are allowed, verified at connection time
- ↪️ **Safe redirects:** every hop is checked, with a maximum of 5
- 🚪 **Restrictions:** `http`/`https` only, ports 80 and 443 only, no credentials in URLs
- 🚦 **Rate limiting:** 10 requests per minute per IP
- 📏 **Size limits:** 2048-character URLs and 4 KB request bodies
- 🪖 **Security headers:** added by Helmet


## ⚡ Performance

- 💾 Results are cached in memory for 60 seconds (up to 1000 entries)
- 🤝 Simultaneous checks of the same URL share one request
- 🚧 Up to 10 checks run at once, with 50 more queued
- 🪶 `HEAD` is tried first, falling back to `GET`
- ⏱️ Each check times out after 5 seconds

## 🚀 Getting Started

**Requirements:** Node.js 22.12 or later

```bash
git clone https://github.com/Abdelrahmankishk/url-checker.git
cd url-checker
```

**1️⃣ Start the backend** (`http://localhost:3000`)

```bash
cd server
npm install
node index.js
```

**2️⃣ Start the frontend** in a second terminal

```bash
cd client
npm install
npm run dev
```

Open the address Vite prints, usually `http://localhost:5173` 🎉

## 📡 API

### `POST /api/check-url`

```json
{ "url": "example.com" }
```

If the URL has no scheme, `https://` is added.

**✅ Success**

```json
{
  "success": true,
  "data": {
    "working": true,
    "valid": true,
    "status": 200,
    "code": "OK",
    "message": "The URL is working and returned a valid response"
  },
  "error": null
}
```

**❌ Error**

```json
{
  "success": false,
  "data": null,
  "error": { "code": "BLOCKED_URL", "message": "This URL is not allowed" }
}
```

`success` means the API handled the check. A site that is down still returns `success: true`, with `working: false`.

### 🏷️ Result Codes (`data.code`)

| Group | Codes |
|---|---|
| 🌍 HTTP | `OK`, `AUTH_REQUIRED`, `FORBIDDEN`, `PAGE_NOT_FOUND`, `TARGET_RATE_LIMITED`, `SERVER_ERROR`, `INVALID_RESPONSE` |
| 📶 Network | `DNS_NOT_FOUND`, `DNS_LOOKUP_FAILED`, `CONNECTION_REFUSED`, `CONNECTION_RESET`, `CONNECTION_FAILED`, `TIMEOUT`, `TOO_MANY_REDIRECTS` |
| 🔐 SSL | `SSL_EXPIRED`, `SSL_DOMAIN_MISMATCH`, `SSL_SELF_SIGNED`, `SSL_UNTRUSTED`, `SSL_UNVERIFIED` |

### 🚨 Error Codes (`error.code`)

| Status | Codes |
|---|---|
| `400` | `URL_REQUIRED`, `URL_TOO_LONG`, `INVALID_URL`, `UNSUPPORTED_PROTOCOL`, `CREDENTIALS_NOT_ALLOWED`, `PORT_NOT_ALLOWED`, `BLOCKED_URL`, `INVALID_JSON` |
| `413` | `BODY_TOO_LARGE` |
| `429` | `RATE_LIMITED` |
| `500` | `INTERNAL_ERROR` |
| `503` | `SERVER_BUSY` |

Other client errors return `INVALID_REQUEST`.

## 📁 Project Structure

```
url-checker/
├── client/               # ⚛️ React app
│   └── src/
│       ├── App.jsx       # Form, validation and results
│       └── App.css       # Styling
└── server/               # ⚙️ Express API
    ├── index.js          # Route and error handling
    ├── checker.js        # Check flow and deduplication
    ├── safeRequest.js    # SSRF-safe requests and redirects
    ├── validateUrl.js    # URL validation
    ├── describe.js       # Result codes and messages
    ├── response.js       # Response shape
    ├── rateLimiter.js    # Rate limiting
    ├── cache.js          # In-memory cache
    └── limiter.js        # Concurrency limit
```

## ⚠️ Current Limitations

- 🧠 The cache and rate limits live in memory, so they reset on restart and aren't shared between server instances
- 🔌 The `/api` proxy works in development only; production needs a reverse proxy and Express's `trust proxy` setting
