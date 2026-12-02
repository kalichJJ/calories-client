export const numberValue = (value: string | null | undefined) => Number(value ?? 0);
export const formatNumber = (value: string | number | null | undefined, digits = 0) => numberValue(String(value ?? 0)).toLocaleString('ru-RU', { maximumFractionDigits: digits });
export const nutritionLabels = { calories: 'Ккал', proteins: 'Белки', fats: 'Жиры', carbs: 'Углеводы' } as const;
