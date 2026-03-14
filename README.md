# memex-sdk

Unofficial TypeScript SDK for the MemeX platform (`app.memex.xyz`).

## Project Status

- Unofficial SDK maintained independently from MemeX
- Source-first repository; npm publication is not available yet
- Intended for Node.js 20+ environments with native `fetch`
- Upstream API changes may break this SDK without notice

## What This Repository Covers

- Public feed, social, user, trading, and rewards API wrappers
- TypeScript-first resource classes and response types
- ESM + CJS build output
- Retry handling for 5xx responses
- Deterministic SDK error types for HTTP, transport, timeout, abort, and response parsing failures

## What This Repository Does Not Cover

- Wallet login or token acquisition flows
- On-chain buy or sell transaction signing
- Stability guarantees against upstream private API changes
- npm distribution or long-term compatibility guarantees

## Repository Layout

```text
src/
  client.ts
  http.ts
  errors.ts
  resources/
  types/
tests/
```

## Getting Started From Source

Clone and build the repository:

```bash
git clone https://github.com/0xc05m1c0wl/memex-sdk.git
cd memex-sdk
pnpm install
pnpm build
```

Run the full validation workflow locally:

```bash
pnpm validate
```

If you want to consume the package from another local project before any npm release exists, install it from the repository path after building:

```bash
pnpm add /absolute/path/to/memex-sdk
```

## API Example

The exported API looks like this once the package is installed or linked:

```ts
import { MemexClient } from 'memex-sdk';

const memex = new MemexClient({
  timeoutMs: 15_000,
});

const latest = await memex.feed.getLatest({ limit: 10 });
console.log(latest.contents);

const price = await memex.trading.getMUsdPrice();
console.log(price.priceUsd);
```

## Authenticated Usage

Authenticated endpoints require a valid access token supplied by the caller:

```ts
import { MemexClient } from 'memex-sdk';

const memex = new MemexClient({
  accessToken: process.env.MEMEX_ACCESS_TOKEN,
  timeoutMs: 15_000,
});

const me = await memex.user.me();
console.log(me.username);
```

## Error Model

```ts
import {
  MemexApiError,
  MemexAuthError,
  MemexTransportError,
  MemexTimeoutError,
  MemexAbortError,
  MemexResponseParseError,
} from 'memex-sdk';

try {
  await memex.user.me();
} catch (error) {
  if (error instanceof MemexAuthError) {
    console.error('Authentication failed');
  } else if (error instanceof MemexTimeoutError) {
    console.error(`Timed out after ${error.timeoutMs}ms`);
  } else if (error instanceof MemexAbortError) {
    console.error('Request cancelled by caller');
  } else if (error instanceof MemexTransportError) {
    console.error('Network or transport failure');
  } else if (error instanceof MemexResponseParseError) {
    console.error(`Invalid success payload: ${error.body}`);
  } else if (error instanceof MemexApiError) {
    console.error(`HTTP ${error.status}: ${error.body}`);
  }
}
```

## Development

Install dependencies:

```bash
pnpm install
```

Common commands:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm validate
```

## Support Boundaries

This SDK is best-effort. The repository documents the current reverse-engineered behavior of the MemeX API, but it does not guarantee:

- upstream API stability
- backward compatibility across upstream breaking changes
- token acquisition instructions will remain valid over time
- support for browser wallet login flows

## License

MIT
