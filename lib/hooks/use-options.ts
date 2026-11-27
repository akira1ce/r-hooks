import { useMemo } from "react";
import { get } from "../helper/object";

interface UseOptionsConfig {
	/** 映射为 option.label 的字段路径（如 "name"） */
	labelPath: string;
	/** 映射为 option.value 的字段路径（如 "id"） */
	valuePath: string;
}

export interface OptionItem {
	label: string;
	value: string;
}

export type OptionsItem = OptionItem;

/**
 * 将数组转换为下拉选项，并按 value 索引选项和原始数据
 *
 * @example
 * const { data, loading, run } = useQuery(apiGetBlueWhaleSystem, {
 *   defaultParams: { pageSize: 0 },
 * });
 * const { options, optionsMap } = useOptions(data?.res?.list, {
 *   labelPath: 'name',
 *   valuePath: 'id',
 * });
 *
 * // options    → { label: string; value: string }[]
 * // optionsMap    → Record<string, 原始数组元素类型>
 */
export const useOptions = <TItem extends object>(list: TItem[] | undefined, config: UseOptionsConfig) => {
	const { labelPath, valuePath } = config;

	return useMemo(() => {
		const _options: OptionItem[] = [];
		const _optionsMap: Record<string, TItem> = {};

		if (!Array.isArray(list)) return { options: _options, optionsMap: _optionsMap };

		for (const item of list) {
			const opt: OptionItem = {
				label: String(get(item, labelPath) ?? ""),
				value: String(get(item, valuePath) ?? ""),
			};
			_options.push(opt);
			_optionsMap[opt.value] = item;
		}

		return { options: _options, optionsMap: _optionsMap };
	}, [list, labelPath, valuePath]);
};
