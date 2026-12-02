import { Alert, Card, Group, Loader, Stack, Text } from '@mantine/core';
import type { ReactNode } from 'react';
import { nutritionLabels, formatNumber } from '@calories/utilities';
import type { Nutrition } from '@calories/contracts';
export const LoadingState = () => <Group justify="center" py="xl"><Loader aria-label="Загрузка" /></Group>;
export const ErrorState = ({ message = 'Не удалось загрузить данные.' }: { message?: string }) => <Alert color="red" title="Ошибка">{message}</Alert>;
export const EmptyState = ({ children }: { children: ReactNode }) => <Text c="dimmed" ta="center" py="xl">{children}</Text>;
export function NutritionCard({ nutrition, title = 'Итого за день' }: { nutrition: Nutrition; title?: string }) { return <Card withBorder radius="lg" p="lg"><Text fw={700} mb="md">{title}</Text><Group grow>{Object.entries(nutrition).map(([key, value]) => <Stack gap={2} key={key}><Text size="xl" fw={800}>{formatNumber(value, 1)}</Text><Text size="xs" c="dimmed">{nutritionLabels[key as keyof Nutrition]}</Text></Stack>)}</Group></Card>; }
