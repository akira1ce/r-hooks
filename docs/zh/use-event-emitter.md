# useEventEmitter

在多个组件之间进行事件通知有时会让人非常头疼，借助 EventEmitter，可以让这一过程变得更加简单。

`useEventEmitter()` 创建一个可以通过 props 或 Context 共享的事件总线。用 `emit` 发送事件，用 `on` 注册监听；调用 `on` 的组件卸载时会自动解绑。

`useEventEmitter` 适合在距离较远的组件之间进行事件通知，或在多个组件之间共享事件通知。子组件通知父组件时，仍然推荐直接通过 props 传递 `onEvent` 函数；父组件通知子组件时，可以使用 `ref` 调用子组件的方法。

## 用法

```tsx
'use client'

import { createContext, useContext } from 'react'
import { useEventEmitter } from '@akira1ce/r-hooks'

type Events = {
  hello: string
  reset: void
}

// 在组件中创建一次，再通过 props 或 Context 共享给其他组件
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

  // 在组件顶层调用；Receiver 卸载时自动解绑
  event$.on('hello', (val) => {
    console.log(val)
  })

  return null
}

const Sender = () => {
  const event$ = useContext(EventContext)!

  return <button onClick={() => event$.emit('hello', 'world')}>打招呼</button>
}
```

如果需要在 React 之外创建事件总线，可以使用 `createEventEmitter<Events>()`。它的 `subscribe` 方法返回取消订阅函数，需要手动清理。

## Api

### 参数

无。事件表通过类型参数传入：`useEventEmitter<Events>()`。

### 返回值

同一次挂载中，重渲染不会改变返回对象的引用。不同的 `useEventEmitter()` 调用会创建独立的总线。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| `emit` | 向当前监听者发送事件 | `(eventName: Name, ...args: EventArgs<Events[Name]>) => void` |
| `on` | 注册监听，调用组件卸载时自动解绑 | `(eventName: Name, listener: (payload: Events[Name]) => void) => void` |

`EventArgs<Payload>` 在 `Payload` 包含 `undefined` 时为 `[payload?: Payload]`，否则为 `[payload: Payload]`，所以 `void` 事件直接用 `emit('reset')` 即可。

## 说明

- 事件是**同步**发送且**不重放**的：`emit` 时没有订阅者，事件就会被丢弃。它不是状态容器，也不会触发 re-render。
- `on` 内部使用 Hook，必须在订阅组件或自定义 Hook 的顶层无条件调用，不能放在分支、循环、effect 或事件回调里。
- 监听在 `useEffect` 中注册，不会在渲染期间注册。总线或事件名变化时会解绑旧监听并重新订阅；只换回调不会重新订阅。建议在点击等事件回调里 `emit`，不要依赖多个组件的 effect 执行顺序。
- `useEventEmitter` 用于客户端组件，不可在 React Server Component 中调用。
