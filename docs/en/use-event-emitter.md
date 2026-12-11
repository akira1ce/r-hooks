# useEventEmitter

`useEventEmitter()` creates an event bus you can share through props or Context. Use `emit` to send events and `on` to listen. When the component that calls `on` unmounts, its listener is removed automatically.

`useEventEmitter` is meant for notifications between distant components, or for sharing one event bus between many components. When a child needs to notify its parent, pass an `onEvent` prop instead; when a parent needs to call into a child, use a ref.

## usage

```tsx
'use client'

import { createContext, useContext } from 'react'
import { useEventEmitter } from '@akira1ce/r-hooks'

type Events = {
  hello: string
  reset: void
}

// Create the bus once in a component, then share it with props or Context
const EventContext = createContext<ReturnType<typeof useEventEmitter<Events>> | null>(null)

const Parent = () => {
  const event$ = useEventEmitter<Events>()

  return (
    <EventContext.Provider value={event$}>
      <Sender />
      <Receiver />
    </EventContext.Provider>
  )
}

const Receiver = () => {
  const event$ = useContext(EventContext)!

  // Call at the top level. The listener is removed when Receiver unmounts.
  event$.on('hello', (val) => {
    console.log(val)
  })

  return null
}

const Sender = () => {
  const event$ = useContext(EventContext)!

  return <button onClick={() => event$.emit('hello', 'world')}>say hello</button>
}
```

For an event bus outside React, use `createEventEmitter<Events>()`. Its `subscribe` method returns a cleanup function you must call yourself.

## Api

### params

None. The events map is supplied as a type argument: `useEventEmitter<Events>()`.

### return

The returned object remains stable across re-renders of the same mounted component. Separate calls to `useEventEmitter()` create independent buses.

| Method | Description | Type |
| --- | --- | --- |
| `emit` | Send an event to current listeners | `(eventName: Name, ...args: EventArgs<Events[Name]>) => void` |
| `on` | Listen and automatically unsubscribe on unmount | `(eventName: Name, listener: (payload: Events[Name]) => void) => void` |

`EventArgs<Payload>` is `[payload?: Payload]` when `Payload` includes `undefined`, otherwise `[payload: Payload]` — so `void` events are emitted as `emit('reset')`.

## Notes

- Events are delivered **synchronously** and are **not replayed**. If nobody is subscribed at the moment of `emit`, the event is dropped. It is not a state container and does not trigger re-renders.
- `on` uses React Hooks. Call it unconditionally at the top level of a component or custom Hook, not in a branch, loop, effect, or event handler.
- Listeners are registered in `useEffect`, not during render. Changing the bus or event name resubscribes; changing only the callback does not. Prefer emitting from event handlers rather than relying on effect order across components.
- `useEventEmitter` is for Client Components, not React Server Components.
