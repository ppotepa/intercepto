# intercepto

A lightweight, **JSON-driven frontend API mocking library** with realistic network simulation. Perfect for rapid frontend development before your backend is ready.

## Features

- 🎯 **JSON-driven API definitions** — No JS required for basic mocks
- 🚀 **Zero dependencies** — Pure TypeScript, tree-shakeable
- 🌐 **Fetch interception** — Works with native `fetch` API
- 📡 **Network simulation** — Realistic latency, bandwidth throttling, errors, and offline mode
- 🔄 **Dynamic responses** — Template variables for params, query, headers, and random values
- ⚡ **Instant setup** — Drop into any frontend project
- 🧪 **Dev-focused** — Built for speed, not test frameworks

## Why intercepto?

| Tool       | Focus            | Your workflow                   |
| ---------- | ---------------- | ------------------------------- |
| MSW        | Testing          | ❌ Overkill for frontend-first dev |
| MirageJS   | Full fake server  | ❌ Heavy, steeper learning curve |
| JSON Server| REST only        | ❌ No network simulation         |
| **intercepto** | **Dev speed + realism** | ✅ Fast, lightweight, realistic |

## Quick Start

### 1. Installation

```bash
npm install intercepto
```

Or use directly from `dist/` in development:

```bash
npm install
npm run build
```

### 2. Create Mock Configuration

Create `mocks/api.json`:

```json
{
  "routes": [
    {
      "method": "GET",
      "path": "/api/users",
      "response": {
        "status": 200,
        "body": [
          { "id": 1, "name": "Alice" },
          { "id": 2, "name": "Bob" }
        ]
      },
      "network": {
        "latency": { "min": 200, "max": 600 }
      }
    }
  ]
}
```

### 3. Initialize in Your App

```js
import { createMockClient } from "intercepto";

createMockClient({
  configUrl: "/mocks/api.json",
  mode: "dev"
});

// Now all fetch calls are intercepted!
const res = await fetch("/api/users");
const users = await res.json();
```

### 4. Make Requests

Your fetch calls are now mocked:

```js
// This returns your mocked data with simulated latency
const response = await fetch("/api/users");
const data = await response.json();
console.log(data); // [{ id: 1, name: "Alice" }, ...]
```

## Configuration

### Route Definition

```json
{
  "method": "GET",
  "path": "/api/users/:id",
  "response": {
    "status": 200,
    "body": { "id": 1, "name": "Alice" },
    "headers": { "X-Custom": "value" }
  },
  "network": {
    "latency": { "min": 100, "max": 500 },
    "bandwidthKbps": 1024,
    "errorRate": 0.05,
    "timeout": 30000
  }
}
```

### Dynamic Responses

Use template variables in your response body:

```json
{
  "path": "/api/users/:id",
  "response": {
    "body": {
      "id": "$params.id",
      "email": "user$params.id@example.com"
    }
  }
}
```

**Supported variables:**

- `$params.*` — URL path parameters (e.g., `:id`)
- `$query.*` — Query string values
- `$headers.*` — Request headers
- `$random.uuid` — Random UUID
- `$random.int(min,max)` — Random integer

### Network Simulation

Control realistic network conditions:

```json
{
  "network": {
    "latency": { "min": 100, "max": 500 },
    "bandwidthKbps": 256,
    "errorRate": 0.1,
    "timeout": 30000
  }
}
```

**Options:**

| Option        | Type                    | Description                     |
| ------------- | ----------------------- | ------------------------------- |
| `latency`     | `{ min, max }` (ms)     | Random delay between min and max |
| `bandwidthKbps` | `number`                | Throttle response based on size |
| `errorRate`   | `0-1`                   | Probability of network failure  |
| `timeout`     | `number` (ms)           | Timeout delay                   |

## API

### `createMockClient(options)`

Initialize the mock client.

```ts
createMockClient({
  configUrl: "/api.json",           // Required: path to JSON config
  mode: "dev",                       // Optional: "dev" | "test" | "prod"
  passthrough: [/\/auth\//],         // Optional: RegExp patterns to skip mocking
  logLevel: "info"                   // Optional: "debug" | "info" | "warn" | "error"
});
```

### `mockClient.setSpeed(speed)`

Change network speed profile globally:

```js
mockClient.setSpeed("3g");    // 100-300ms latency, 750 Kbps
mockClient.setSpeed("2g");    // 300-800ms latency, 250 Kbps
mockClient.setSpeed("slow-4g"); // 50-150ms latency, 1600 Kbps
mockClient.setSpeed("4g");    // 10-50ms latency, 4000 Kbps (default)
```

### `mockClient.setErrorRate(rate)`

Set global error rate (0-1):

```js
mockClient.setErrorRate(0.1); // 10% of requests fail
```

### `mockClient.goOffline()` / `mockClient.goOnline()`

Simulate offline mode:

```js
mockClient.goOffline();  // All requests fail with network error
mockClient.goOnline();   // Resume normal operation
```

## Examples

### Example 1: Basic Mocking

See `examples/index.html` for a complete interactive demo.

```js
import { createMockClient } from "intercepto";

createMockClient({
  configUrl: "/examples/api-config.json",
  mode: "dev"
});

// All requests are now mocked
const users = await fetch("/api/users").then(r => r.json());
```

### Example 2: Passthrough Real Endpoints

Mock some endpoints, pass others through to the real backend:

```js
createMockClient({
  configUrl: "/mocks/api.json",
  passthrough: [
    /^\/api\/auth\//,      // Real auth
    /^\/api\/payments\//   // Real payments
  ]
});
```

### Example 3: Simulate Slow Network

Test your UI on slow connections:

```js
const mockClient = createMockClient({
  configUrl: "/mocks/api.json"
});

// Simulate 3G
mockClient.setSpeed("3g");

// Test loading states, spinners, etc.
await fetch("/api/users"); // Takes 100-300ms + bandwidth delay
```

### Example 4: Dynamic User IDs

Respond differently based on request parameters:

```json
{
  "routes": [
    {
      "method": "GET",
      "path": "/api/users/:id",
      "response": {
        "status": 200,
        "body": {
          "id": "$params.id",
          "name": "User Number $params.id",
          "uuid": "$random.uuid"
        }
      }
    }
  ]
}
```

Request: `GET /api/users/42`  
Response: `{ "id": "42", "name": "User Number 42", "uuid": "..." }`

## Development

### Build

```bash
npm run build
```

### Watch Mode

```bash
npm run dev
```

### Run Demo Server

```bash
npm start
```

Opens the interactive demo at `http://localhost:8080` with hot-reloadable configuration.

Alternatively, use `http-server`:

```bash
npm run serve
```

### Project Structure

```
.
├── src/
│   └── index.ts           # Core MockClient implementation
├── dist/                  # Compiled JavaScript & types
├── examples/
│   ├── index.html         # Interactive demo
│   └── api-config.json    # Example mock configuration
├── package.json
├── tsconfig.json
└── README.md
```

## Roadmap (v1+)

- [ ] **Scenarios/State** — Conditional responses based on mock state
- [ ] **Recording Mode** — Proxy real backend and record responses
- [ ] **UI Overlay** — Dev-only floating panel for network controls
- [ ] **Axios Adapter** — Native support for Axios
- [ ] **Service Worker Mode** — For offline-first apps

## Not in Scope

❌ Full JavaScript logic execution in JSON  
❌ Test framework integration (use MSW for that)  
❌ Backend server (use JSON Server for that)  
❌ Database simulation  

## License

MIT

## Contributing

Contributions welcome! This is intentionally minimal — focus on keeping it fast and declarative.

---

**Ready to speed up frontend development?** Start with `examples/index.html` or check out the [API docs](#api).
