<div align="center">
  <p align="center">
    <img src="/logo.png" alt="r-hooks" width="500px" />
  </p>
</div>

# r-hooks

A collection of React hooks that make everyday code easier: state helpers, request management, DOM listeners, and more.

- Written in TypeScript, fully typed
- No runtime dependencies (React as peer dependency)
- SSR friendly

## Installation

```bash
# yarn
yarn add @akira1ce/r-hooks

# npm
npm install @akira1ce/r-hooks

# pnpm
pnpm add @akira1ce/r-hooks
```

Requires React 18+.

## Usage

```tsx
import { useState } from 'react'
import { useInterval } from '@akira1ce/r-hooks'

const Counter = () => {
  const [count, setCount] = useState(0)

  useInterval(() => setCount((prev) => prev + 1), 1000)

  return (
    <div>
      <span>{count}</span>
      <button onClick={() => setCount(0)}>reset</button>
    </div>
  )
}
```

## Hooks

### State

- **[useControl](/docs/en/use-control.md)** - Controlled/uncontrolled component state management
- **[useLeast](/docs/en/use-least.md)** - Keeps the latest value, solves closure issues
- **[useUpdate](/docs/en/use-update.md)** - Forces component re-render
- **[use](/docs/en/use.md)** - Simulates the React 18+ `use` hook, handles Promise states

### Effect & timing

- **[useDeepEffect](/docs/en/use-deep-effect.md)** - `useEffect` with deep dependency comparison
- **[useInterval](/docs/en/use-interval.md)** - Interval management with automatic cleanup
- **[useMemoizedFn](/docs/en/use-memoized-fn.md)** - Memoized function with a stable reference

### Request & async

- **[useRequest](/docs/en/use-request.md)** - General request management, supports polling
- **[useQuery](/docs/en/use-query.md)** - Async data fetching with loading/error states
- **[useOptions](/docs/en/use-options.md)** - Array-to-options mapping, returns `options` and `optionsMap`
- **[useXStream](/docs/en/use-x-stream.md)** - Stream-based request handling
- **[useLoop](/docs/en/use-loop.md)** - Polling with retry and manual start/stop
- **[useWebSocket](/docs/en/use-web-socket.md)** - WebSocket with auto-reconnect, heartbeat, and offline message queuing

### DOM & UI

- **[useClickAway](/docs/en/use-click-away.md)** - Detects clicks outside a target element
- **[useEventListener](/docs/en/use-event-listener.md)** - Event listener hook
- **[useEventEmitter](/docs/en/use-event-emitter.md)** - Event bus for notifying components that are far apart
- **[useAutoScroll](/docs/en/use-auto-scroll.md)** - Automatic scroll management
- **[useMarquee](/docs/en/use-marquee.md)** - Marquee scrolling with auto-play and manual control
- **[useLockBodyScroll](/docs/en/use-lock-body-scroll.md)** - Locks or unlocks body scrolling
- **[useMos](/docs/en/use-mos.md)** - Tracks mouse movement over an element, returns detailed mouse and element info

## Docs

- **[createEventEmitter](/docs/en/use-event-emitter.md#event-bus-outside-react)** - Framework-agnostic event bus, also exported for use without React

## Documentation

Full API docs for every hook:

- [English](/docs/en)
- [中文](/docs/zh)

## Development

```bash
yarn build          # build CJS + ESM bundles into dist/
yarn test:package   # build and verify the package entries load
yarn lint           # lint sources
yarn format         # format with prettier
```

## License

[MIT](./LICENSE)
