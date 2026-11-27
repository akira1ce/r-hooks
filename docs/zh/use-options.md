# useOptions

将数组转换为下拉选项，并提供原始数据的 value 索引。可与 `useQuery` 组合，也可直接使用本地数据。

## 用法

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
    // 响应结构: { res: { list: SystemDTO[], total: number } }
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

// 手动触发 + 搜索
const SearchableSelect = () => {
  const [keyword, setKeyword] = useState('')

  const searchSystems = async (params?: { keyword: string }) => {
    const response = await fetch(`/api/systems/search?q=${params?.keyword}`)
    return response.json()
    // 响应结构: { data: { items: SystemDTO[] } }
  }

  const { data, loading, run } = useQuery(searchSystems, {
    manual: true,
    defaultData: { data: { items: [] } },
  })
  const { options, optionsMap } = useOptions(data?.data?.items, {
    labelPath: 'name',
    valuePath: 'id',
  })

  // 通过 value 快速查找对应选项
  const selectedSystem = optionsMap['42']

  return (
    <div>
      <input
        placeholder="搜索系统..."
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

### 参数

| 属性   | 说明                                   | 类型                   |
| ------ | -------------------------------------- | ---------------------- |
| list   | 原始数组；未提供或非数组输入返回空集合 | `TItem[] \| undefined` |
| config | 映射字段路径                           | `UseOptionsConfig`     |

#### UseOptionsConfig

| 属性      | 说明                             | 类型     |
| --------- | -------------------------------- | -------- |
| labelPath | 映射为 `option.label` 的字段路径 | `string` |
| valuePath | 映射为 `option.value` 的字段路径 | `string` |

### 返回值

| 属性       | 说明                                          | 类型                    |
| ---------- | --------------------------------------------- | ----------------------- |
| options    | 标准化的选项数组                              | `OptionItem[]`          |
| optionsMap | 以 value 为键的原始数据映射，保留原始元素引用 | `Record<string, TItem>` |

label 和 value 都会转换为字符串，缺失字段转换为 `''`。重复 value 会覆盖`optionsMap` 中先前的条目，`options` 则保留所有元素。更新数据时应替换数组或发生变化的元素，避免原地修改导致缓存不更新。

迁移：将 `useOptions(api, config)` 改为 `useQuery(api, queryOptions)` 与 `useOptions(data?.res?.list, { labelPath, valuePath })` 的组合。请求状态从 `useQuery` 获取，移除 `listPath`。
