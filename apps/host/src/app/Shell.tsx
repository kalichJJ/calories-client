import { api } from '@calories/api-client';
import { useState } from 'react';
import { Routes, useNavigate, Route, Navigate, NavLink } from 'react-router-dom';
import { queryClient } from '.';
import { BookOpen, Database, LogOut, UserRound } from 'lucide-react';
import {
  AppShell,
  Burger,
  Button,
  Group,
  Stack,
  Text,
  NavLink as MantineNavLink,
} from '@mantine/core';
import { RemoteBoundary } from '../shared/error-boundary';
import { Catalog, Diary, Profile } from '../main';

export const Shell = () => {
  const navigate = useNavigate();

  const [opened, setOpened] = useState(false);

  const logout = async () => {
    await api.logout().catch(() => undefined);
    queryClient.clear();
    navigate('/login');
  };

  const links = [
    ['/app/diary', 'Дневник', BookOpen],
    ['/app/catalog', 'Каталог', Database],
    ['/app/profile', 'Профиль', UserRound],
  ] as const;
  return (
    <AppShell
      header={{ height: 68 }}
      navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="lg" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={() => setOpened((value) => !value)} hiddenFrom="sm" />
            <Text fw={900} c="teal">
              NUTRI TRACK
            </Text>
          </Group>
          <Button variant="subtle" leftSection={<LogOut size={16} />} onClick={logout}>
            Выйти
          </Button>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="md">
        <Stack>
          {links.map(([to, label, Icon]) => (
            <MantineNavLink
              key={to}
              component={NavLink}
              to={to}
              label={label}
              leftSection={<Icon size={18} />}
              onClick={() => setOpened(false)}
            />
          ))}
        </Stack>
      </AppShell.Navbar>
      <AppShell.Main>
        <Routes>
          <Route
            path="/diary"
            element={
              <RemoteBoundary>
                <Diary />
              </RemoteBoundary>
            }
          />
          <Route
            path="/catalog/*"
            element={
              <RemoteBoundary>
                <Catalog />
              </RemoteBoundary>
            }
          />
          <Route
            path="/profile/*"
            element={
              <RemoteBoundary>
                <Profile />
              </RemoteBoundary>
            }
          />
          <Route path="*" element={<Navigate to="/diary" replace />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  );
};
