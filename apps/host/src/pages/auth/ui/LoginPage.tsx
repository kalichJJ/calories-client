import { api } from '@calories/api-client';
import { Paper, Stack, Text, Title, TextInput, PasswordInput, Button } from '@mantine/core';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { queryClient } from '../../../app';
import { ErrorState } from '@calories/ui';

export const LoginPage = ({ register = false }: { register?: boolean }) => {
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await (register ? api.register({ phone, password }) : api.login({ phone, password }));
      await queryClient.invalidateQueries({ queryKey: ['auth.me'] });
      navigate('/app/diary');
    } catch {
      setError('Проверьте телефон и пароль.');
    }
  };

  return (
    <main className="auth-page">
      <Paper shadow="sm" radius="lg" p="xl" maw={420} w="100%">
        <Stack>
          <Text c="teal" fw={800}>
            NUTRI TRACK
          </Text>

          <Title order={1}>{register ? 'Создайте аккаунт' : 'С возвращением'}</Title>

          <Text c="dimmed">Дневник питания без лишней сложности.</Text>

          {error && <ErrorState message={error} />}

          <form onSubmit={submit}>
            <Stack>
              <TextInput
                label="Телефон"
                required
                value={phone}
                onChange={(e) => setPhone(e.currentTarget.value)}
              />

              <PasswordInput
                label="Пароль"
                required
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
              />

              <Button type="submit" fullWidth>
                {register ? 'Зарегистрироваться' : 'Войти'}
              </Button>

              <Button variant="subtle" onClick={() => navigate(register ? '/login' : '/register')}>
                {register ? 'Уже есть аккаунт' : 'Создать аккаунт'}
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </main>
  );
};
