import { useState } from 'react';
import { Card, Group, SimpleGrid, Stack, Text, Title, Badge } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { api } from '@calories/api-client';
import { ErrorState, LoadingState, EmptyState, NutritionCard } from '@calories/ui';

export default function DiaryApp() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const day = useQuery({ queryKey: ['diary.day', date], queryFn: () => api.diaryDay(date) });

  return (
    <Stack maw={1000} mx="auto">
      <Group justify="space-between">
        <div>
          <Text c="teal" fw={700}>
            ДНЕВНИК
          </Text>
          <Title order={1}>Мой день</Title>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.currentTarget.value)} />
      </Group>
      {day.isLoading && <LoadingState />}
      {day.isError && (
        <ErrorState message="Не удалось загрузить дневник. Проверьте подключение к API." />
      )}
      {day.data && (
        <>
          <Text c="dimmed">
            {format(new Date(`${day.data.date}T12:00:00`), 'd MMMM yyyy', { locale: ru })}
          </Text>
          <NutritionCard nutrition={day.data.nutrition} />
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            {Object.entries(day.data.goals).map(([key, value]) => (
              <Card withBorder key={key}>
                <Text size="sm" c="dimmed">
                  Цель: {key.replaceAll('_', ' ')}
                </Text>
                <Text fw={700}>{value ?? '—'}</Text>
              </Card>
            ))}
          </SimpleGrid>
          <Stack gap="sm">
            <Title order={2}>Приёмы пищи</Title>
            {day.data.meals?.length ? (
              day.data.meals.map((meal) => (
                <Card withBorder key={meal.id}>
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text fw={700}>{meal.name}</Text>
                      <Badge variant="light">{meal.entries?.length ?? 0} записи</Badge>
                    </Group>

                    <Stack gap="xs">
                      {meal.entries?.map((entry) => (
                        <Group key={entry.id} justify="space-between">
                          <Text size="sm">
                            {entry.food_id ? entry.name || 'Продукт' : 'Блюдо'} ·{' '}
                            {entry.quantity_grams} г
                          </Text>
                          <Text size="sm">{entry.nutrition.calories} ккал</Text>
                        </Group>
                      ))}
                    </Stack>

                    <Group justify="space-between">
                      <Text size="sm" fw="bold">
                        Всего:
                      </Text>

                      <Text size="sm" c="dimmed">
                        {meal.nutrition.calories} ккал, {meal.nutrition.proteins} г белков,{' '}
                        {meal.nutrition.fats} г жиров, {meal.nutrition.carbs} г углеводов
                      </Text>
                    </Group>
                  </Stack>
                </Card>
              ))
            ) : (
              <EmptyState>За этот день пока нет приёмов пищи.</EmptyState>
            )}
          </Stack>
        </>
      )}
    </Stack>
  );
}
