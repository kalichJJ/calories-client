import { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { api } from '@calories/api-client';
import { ErrorState, LoadingState, EmptyState, NutritionCard } from '@calories/ui';

export default function DiaryApp() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [mealName, setMealName] = useState('');
  const [addingEntryToMealId, setAddingEntryToMealId] = useState<string | null>(null);
  const [entryType, setEntryType] = useState<'food' | 'recipe'>('food');
  const [entryId, setEntryId] = useState<string | null>(null);
  const [entryQuantity, setEntryQuantity] = useState<string | number>('');
  const queryClient = useQueryClient();

  const dayQueryKey = ['diary.day', date];
  const day = useQuery({ queryKey: dayQueryKey, queryFn: () => api.diaryDay(date) });
  const foods = useQuery({
    queryKey: ['diary.foods'],
    queryFn: () => api.foods('limit=100'),
    enabled: addingEntryToMealId !== null,
  });
  const recipes = useQuery({
    queryKey: ['diary.recipes'],
    queryFn: () => api.recipes('limit=100'),
    enabled: addingEntryToMealId !== null,
  });
  const createMeal = useMutation({
    mutationFn: (name: string) => api.createMeal(day.data!.id, { name }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: dayQueryKey });
      setMealName('');
      setIsAddingMeal(false);
    },
  });

  const cancelAddingMeal = () => {
    setMealName('');
    setIsAddingMeal(false);
    createMeal.reset();
  };

  const saveMeal = () => {
    const name = mealName.trim();
    if (name) createMeal.mutate(name);
  };

  const createEntry = useMutation({
    mutationFn: () => {
      if (!addingEntryToMealId || !entryId || !entryQuantity || Number(entryQuantity) <= 0) {
        throw new Error('Заполните все поля записи.');
      }

      return api.createEntry(addingEntryToMealId, {
        quantity_grams: Number(entryQuantity),
        ...(entryType === 'food' ? { food_id: entryId } : { recipe_id: entryId }),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: dayQueryKey });
      setAddingEntryToMealId(null);
      setEntryId(null);
      setEntryQuantity('');
    },
  });

  const startAddingEntry = (mealId: string) => {
    setAddingEntryToMealId(mealId);
    setEntryType('food');
    setEntryId(null);
    setEntryQuantity('');
    createEntry.reset();
  };

  const cancelAddingEntry = () => {
    setAddingEntryToMealId(null);
    setEntryId(null);
    setEntryQuantity('');
    createEntry.reset();
  };

  const entryOptions =
    entryType === 'food'
      ? (foods.data?.items ?? []).map((food) => ({ value: food.id, label: food.name }))
      : (recipes.data?.items ?? []).map((recipe) => ({ value: recipe.id, label: recipe.name }));

  const canSaveEntry = Boolean(
    addingEntryToMealId && entryId && entryQuantity && Number(entryQuantity) > 0,
  );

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
            <Group justify="space-between" align="center">
              <Title order={2}>Приёмы пищи</Title>
              {!isAddingMeal && (
                <ActionIcon
                  aria-label="Добавить приём пищи"
                  variant="light"
                  size="lg"
                  onClick={() => setIsAddingMeal(true)}
                >
                  +
                </ActionIcon>
              )}
            </Group>
            {isAddingMeal && (
              <Card withBorder>
                <Stack gap="sm">
                  <TextInput
                    label="Название приёма пищи"
                    placeholder="Например, Завтрак"
                    value={mealName}
                    onChange={(event) => setMealName(event.currentTarget.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') saveMeal();
                      if (event.key === 'Escape') cancelAddingMeal();
                    }}
                    autoFocus
                    disabled={createMeal.isPending}
                    error={createMeal.isError ? 'Не удалось сохранить приём пищи.' : undefined}
                  />
                  <Group justify="flex-end">
                    <Button
                      variant="subtle"
                      onClick={cancelAddingMeal}
                      disabled={createMeal.isPending}
                    >
                      Отменить
                    </Button>
                    <Button
                      onClick={saveMeal}
                      loading={createMeal.isPending}
                      disabled={!mealName.trim()}
                    >
                      Сохранить
                    </Button>
                  </Group>
                </Stack>
              </Card>
            )}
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

                    {addingEntryToMealId === meal.id ? (
                      <Card withBorder bg="gray.0">
                        <Stack gap="sm">
                          <Group grow align="flex-end">
                            <Select
                              label="Тип"
                              data={[
                                { value: 'food', label: 'Продукт' },
                                { value: 'recipe', label: 'Блюдо' },
                              ]}
                              value={entryType}
                              onChange={(value) => {
                                setEntryType(value as 'food' | 'recipe');
                                setEntryId(null);
                              }}
                            />
                            <Select
                              label={entryType === 'food' ? 'Продукт' : 'Блюдо'}
                              placeholder="Выберите"
                              searchable
                              clearable
                              data={entryOptions}
                              value={entryId}
                              onChange={setEntryId}
                              disabled={foods.isLoading || recipes.isLoading}
                              nothingFoundMessage="Ничего не найдено"
                            />
                            <NumberInput
                              label="Количество, г"
                              placeholder="100"
                              min={0}
                              decimalScale={2}
                              value={entryQuantity}
                              onChange={setEntryQuantity}
                            />
                          </Group>
                          {createEntry.isError && (
                            <Text size="sm" c="red">
                              Не удалось добавить запись. Проверьте данные и попробуйте ещё раз.
                            </Text>
                          )}
                          <Group justify="flex-end">
                            <Button
                              variant="subtle"
                              onClick={cancelAddingEntry}
                              disabled={createEntry.isPending}
                            >
                              Отменить
                            </Button>
                            <Button
                              onClick={() => createEntry.mutate()}
                              loading={createEntry.isPending}
                              disabled={!canSaveEntry}
                            >
                              Сохранить
                            </Button>
                          </Group>
                        </Stack>
                      </Card>
                    ) : (
                      <Button
                        variant="light"
                        size="compact-sm"
                        onClick={() => startAddingEntry(meal.id)}
                      >
                        + Добавить запись
                      </Button>
                    )}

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
