# useOptions

A React hook that transforms an array into options, with a map for original items. Compose it with `useQuery` or pass local data directly.

## usage

```typescript
import { useOptions, useQuery } from '@akira1ce/r-hooks'

interface SystemDTO {
  id: number
  name: string
  status: string
}

const SystemSelect = () => {
  const fetchSystems = async (params?: { pageSize: number }) => {
    const response = await fetch('/api/systems', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    })
    return response.json()
    // Response shape: { res: { list: SystemDTO[], total: number } }
  }

  const { data, loading, run } = useQuery(fetchSystems, {
    defaultParams: { pageSize: 0 },
  })
  const { options, optionsMap } = useOptions(data?.res?.list, {
    labelPath: 'name',
    valuePath: 'id',
  })

  return (
    <Select loading={loading}>
      {options.map(opt => (
        <Option key={opt.value} value={opt.value}>
          {opt.label}
        </Option>
      ))}
    </Select>
  )
}

// Manual trigger with search
const SearchableSelect = () => {
  const [keyword, setKeyword] = useState('')

  const searchSystems = async (params?: { keyword: string }) => {
    const response = await fetch(`/api/systems/search?q=${params?.keyword}`)
    return response.json()
    // Response shape: { data: { items: SystemDTO[] } }
  }

  const { data, loading, run } = useQuery(searchSystems, {
    manual: true,
    defaultData: { data: { items: [] } },
  })
  const { options, optionsMap } = useOptions(data?.data?.items, {
    labelPath: 'name',
    valuePath: 'id',
  })

  // Quickly look up an option by its value
  const selectedSystem = optionsMap['42']

  return (
    <div>
      <input
        placeholder="Search systems..."
        onChange={(e) => run({ keyword: e.target.value })}
      />
      <Select loading={loading}>
        {options.map(opt => (
          <Option key={opt.value} value={opt.value}>
            {opt.label}
          </Option>
        ))}
      </Select>
    </div>
  )
}
```

## Api

### params

| Property | Description                                                     | Type                   |
| -------- | --------------------------------------------------------------- | ---------------------- |
| list     | Source array; absent or invalid input returns empty collections | `TItem[] \| undefined` |
| config   | Field paths for mapping                                         | `UseOptionsConfig`     |

#### UseOptionsConfig

| Property  | Description                   | Type     |
| --------- | ----------------------------- | -------- |
| labelPath | Field path for `option.label` | `string` |
| valuePath | Field path for `option.value` | `string` |

### return

| Property   | Description                                                  | Type                    |
| ---------- | ------------------------------------------------------------ | ----------------------- |
| options    | Normalized options                                           | `OptionItem[]`          |
| optionsMap | Original items keyed by value; item references are preserved | `Record<string, TItem>` |

Labels and values are converted to strings; missing fields become `''`. Duplicate values overwrite earlier entries in `optionsMap`, while `options` retains every item. Replace the array or changed items rather than mutating them in place so memoization can update.

Migration: replace `useOptions(api, config)` with `useQuery(api, queryOptions)` and `useOptions(data?.res?.list, { labelPath, valuePath })`. Request state comes from `useQuery`; `listPath` is removed.
