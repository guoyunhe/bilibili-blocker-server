import { Button, Container, Group, Loader, Paper, Stack, Tabs, Text, Title } from '@mantine/core'
import { StarIcon } from '@phosphor-icons/react/Star'
import { TagIcon } from '@phosphor-icons/react/Tag'
import { ThumbsUpIcon } from '@phosphor-icons/react/ThumbsUp'
import { UsersIcon } from '@phosphor-icons/react/Users'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'wouter'

import { useAuth } from '../contexts/AuthContext.js'
import styles from './AdminLayout.module.css'

type AdminLayoutProps = {
  children: ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { authReady, user } = useAuth()
  const [pathname, navigate] = useLocation()

  if (!authReady) {
    return (
      <Container className={styles.adminPage} size="xl">
        <Group c="dimmed" gap="sm">
          <Loader size="sm" />
          <Text>正在验证管理员权限…</Text>
        </Group>
      </Container>
    )
  }

  if (!user || user.role !== 'admin') {
    return (
      <Container className={styles.adminPage} size="xl">
        <Paper maw={520} mx="auto" p="xl" radius="lg" withBorder>
          <Stack align="center" gap="md">
            <Title order={1} size="h2">
              管理员后台
            </Title>
            <Text c="dimmed" ta="center">
              {!user ? '请先登录管理员账户。' : '当前账户没有管理员权限。'}
            </Text>
            {!user && (
              <Button component={Link} href="~/login">
                登录
              </Button>
            )}
          </Stack>
        </Paper>
      </Container>
    )
  }

  // 嵌套路由下 useLocation 返回相对于 /admin 的路径
  const activeTab =
    pathname === '/users'
      ? 'users'
      : pathname === '/votes'
        ? 'votes'
        : pathname === '/ratings'
          ? 'ratings'
          : 'flags'

  return (
    <Container className={styles.adminPage} size="xl">
      <Stack gap="xl">
        <div>
          <Text c="dimmed" fw={600} size="sm">
            管理控制台
          </Text>
          <Title order={1} size="h2">
            管理员后台
          </Title>
        </div>

        <Tabs
          value={activeTab}
          onChange={(value) => {
            if (value) navigate(`/${value}`)
          }}
        >
          <Tabs.List>
            <Tabs.Tab leftSection={<TagIcon size={18} />} value="flags">
              标记管理
            </Tabs.Tab>
            <Tabs.Tab leftSection={<UsersIcon size={18} />} value="users">
              用户管理
            </Tabs.Tab>
            <Tabs.Tab leftSection={<ThumbsUpIcon size={18} />} value="votes">
              最近投票
            </Tabs.Tab>
            <Tabs.Tab leftSection={<StarIcon size={18} />} value="ratings">
              最近评分
            </Tabs.Tab>
          </Tabs.List>
        </Tabs>

        <div className={styles.content}>{children}</div>
      </Stack>
    </Container>
  )
}
