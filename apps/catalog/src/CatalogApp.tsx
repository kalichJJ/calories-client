import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert,
  Button,
  Card,
  Group,
  Modal,
  NumberInput,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@calories/api-client';
import type { FoodInput } from '@calories/contracts';
import { EmptyState, ErrorState, LoadingState } from '@calories/ui';

type FoodFormValues = {
  name: string;
  description: string;
  calories_per_100g: number | string;
  proteins_per_100g: number | string;
  fats_per_100g: number | string;
  carbs_per_100g: number | string;
};

const initialFoodValues: FoodFormValues = {
  name: '',
  description: '',
  calories_per_100g: '',
  proteins_per_100g: '',
  fats_per_100g: '',
  carbs_per_100g: '',
};

function AddFoodModal({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<FoodFormValues>(initialFoodValues);
  const [validationError, setValidationError] = useState('');

  const updateValue = <K extends keyof FoodFormValues>(key: K, value: FoodFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setValidationError('');
  };

  const createFood = useMutation({
    mutationFn: (values: FoodInput) => api.createFood(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['catalog.foods'] });
      setValues(initialFoodValues);
      onClose();
    },
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nutritionFields = [
      values.calories_per_100g,
      values.proteins_per_100g,
      values.fats_per_100g,
      values.carbs_per_100g,
    ];
    if (!values.name.trim()) {
      setValidationError('Введите название продукта');
      return;
    }
    if (nutritionFields.some((value) => value === '' || Number(value) < 0)) {
      setValidationError('Заполните все значения пищевой ценности');
      return;
    }
    createFood.mutate({
      name: values.name.trim(),
      description: values.description.trim() || null,
      calories_per_100g: Number(values.calories_per_100g),
      proteins_per_100g: Number(values.proteins_per_100g),
      fats_per_100g: Number(values.fats_per_100g),
      carbs_per_100g: Number(values.carbs_per_100g),
    });
  };

  const close = () => {
    if (createFood.isPending) return;
    createFood.reset();
    setValues(initialFoodValues);
    setValidationError('');
    onClose();
  };

  return (
    <Modal opened={opened} onClose={close} title="Новый продукт" centered size="lg">
      <form onSubmit={submit}>
        <Stack gap="md">
          <TextInput
            label="Название"
            placeholder="Например, овсяная каша"
            withAsterisk
            value={values.name}
            onChange={(event) => updateValue('name', event.currentTarget.value)}
          />
          <Textarea
            label="Описание"
            placeholder="Необязательно"
            autosize
            minRows={2}
            value={values.description}
            onChange={(event) => updateValue('description', event.currentTarget.value)}
          />
          <div>
            <Text size="sm" fw={500} mb={6}>
              Пищевая ценность на 100 г
            </Text>
            <SimpleGrid cols={{ base: 1, xs: 2 }}>
              <NumberInput
                label="Калории, ккал"
                placeholder="0"
                min={0}
                decimalScale={1}
                withAsterisk
                value={values.calories_per_100g}
                onChange={(value) => updateValue('calories_per_100g', value)}
              />
              <NumberInput
                label="Белки, г"
                placeholder="0"
                min={0}
                decimalScale={1}
                withAsterisk
                value={values.proteins_per_100g}
                onChange={(value) => updateValue('proteins_per_100g', value)}
              />
              <NumberInput
                label="Жиры, г"
                placeholder="0"
                min={0}
                decimalScale={1}
                withAsterisk
                value={values.fats_per_100g}
                onChange={(value) => updateValue('fats_per_100g', value)}
              />
              <NumberInput
                label="Углеводы, г"
                placeholder="0"
                min={0}
                decimalScale={1}
                withAsterisk
                value={values.carbs_per_100g}
                onChange={(value) => updateValue('carbs_per_100g', value)}
              />
            </SimpleGrid>
          </div>
          {(validationError || createFood.isError) && (
            <Alert color="red" title="Не удалось сохранить продукт">
              {validationError || 'Проверьте данные и попробуйте ещё раз.'}
            </Alert>
          )}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={close} disabled={createFood.isPending}>
              Отмена
            </Button>
            <Button type="submit" loading={createFood.isPending}>
              Сохранить продукт
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}

function Foods() {
  const [q, setQ] = useState('');
  const [isAddFoodOpened, setIsAddFoodOpened] = useState(false);
  const foods = useQuery({
    queryKey: ['catalog.foods', q],
    queryFn: () => api.foods(new URLSearchParams({ q, limit: '50' }).toString()),
  });

  return (
    <Stack>
      <Group align="flex-end" justify="space-between">
        <TextInput
          label="Поиск"
          placeholder="Поиск продуктов"
          value={q}
          onChange={(event) => setQ(event.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button onClick={() => setIsAddFoodOpened(true)}>Добавить продукт</Button>
      </Group>
      <AddFoodModal opened={isAddFoodOpened} onClose={() => setIsAddFoodOpened(false)} />
      {foods.isLoading && <LoadingState />}
      {foods.isError && <ErrorState />}
      {foods.data && (
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          {foods.data.items.map((food) => (
            <Card withBorder key={food.id}>
              <Text fw={700}>{food.name}</Text>
              <Text size="sm" c="dimmed">
                {food.calories_per_100g} ккал на 100 г
              </Text>
              <Group gap="xs" mt="sm">
                <Text size="sm">Б {food.proteins_per_100g}</Text>
                <Text size="sm">Ж {food.fats_per_100g}</Text>
                <Text size="sm">У {food.carbs_per_100g}</Text>
              </Group>
            </Card>
          ))}
        </SimpleGrid>
      )}
      {foods.data?.items.length === 0 && <EmptyState>Продукты не найдены.</EmptyState>}
    </Stack>
  );
}

function Recipes() {
  const recipes = useQuery({
    queryKey: ['catalog.recipes'],
    queryFn: () => api.recipes('limit=50'),
  });

  if (recipes.isLoading) return <LoadingState />;
  if (recipes.isError) return <ErrorState />;

  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      {recipes.data?.items.map((recipe) => (
        <Card withBorder key={recipe.id}>
          <Text fw={700}>{recipe.name}</Text>
          <Text size="sm" c="dimmed">
            {recipe.total_weight} г · {recipe.nutrition.calories} ккал
          </Text>
          <Text size="sm" mt="sm">
            {recipe.ingredients?.length ?? 0} ингредиентов
          </Text>
        </Card>
      ))}
    </SimpleGrid>
  );
}

export default function CatalogApp() {
  return (
    <Stack maw={1000} mx="auto">
      <Text c="teal" fw={700}>
        КАТАЛОГ
      </Text>
      <Title order={1}>Продукты и блюда</Title>
      <Tabs defaultValue="foods">
        <Tabs.List>
          <Tabs.Tab value="foods">Продукты</Tabs.Tab>
          <Tabs.Tab value="recipes">Блюда</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="foods" pt="lg">
          <Foods />
        </Tabs.Panel>
        <Tabs.Panel value="recipes" pt="lg">
          <Recipes />
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
