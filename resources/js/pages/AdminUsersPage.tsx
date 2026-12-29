import {
  Alert,
  Anchor,
  Badge,
  Button,
  Flex,
  Group,
  Pagination,
  Paper,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { ArrowClockwiseIcon } from '@phosphor-icons/react/ArrowClockwise'
import { TrashIcon } from '@phosphor-icons/react/Trash'
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'

import { useAuth } from '../contexts/AuthContext.js'
import {
  deleteAdminUser,
  getAdminUsers,
  type AdminUser,
  type UserPagination,
} from '../services/admin.js'
import { errorMessage } from '../utils/error_message.js'
import { useIsMobile } from '../utils/use_is_mobile.js'
import AdminLayout from './AdminLayout.js'
import styles from './AdminLayout.module.css'

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export default function AdminUsersPage() {
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [userPagination, setUserPagination] = useState<UserPagination | null>(null)
  const [userPage, setUserPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)
  const [error, setError] = useState('')

  async function loadUsers(nextPage: number) {
    setError('')
    setLoading(true)
    try {
      const result = await getAdminUsers(nextPage)
      setUsers(result.data)
      setUserPagination(result.meta)
      setUserPage(result.meta.currentPage)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers(1)
  }, [])

  async function handleDelete(userToDelete: AdminUser) {
    if (!window.confirm(`确定删除用户「${userToDelete.name}」及其投票记录吗？此操作无法撤销。`)) {
      return
    }

    setDeletingUserId(userToDelete.id)
    setError('')
    try {
      await deleteAdminUser(userToDelete.id)
      await loadUsers(1)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <AdminLayout>
      <Paper className={styles.section} p={{ base: 'md', sm: 'lg' }} radius="lg" withBorder>
        <Stack gap="md">
          <Flex
            align={isMobile ? 'stretch' : 'flex-end'}
            direction={isMobile ? 'column' : 'row'}
            gap="md"
            justify="space-between"
          >
            <div>
              <Title order={2} size="h3">
                用户管理
              </Title>
              <Text c="dimmed" mt={4} size="sm">
                用户投票数统计当前有效投票；评分数统计用户提交的评分。删除用户会同时删除其投票和评分记录。
                {userPagination ? ` 共 ${userPagination.total} 位用户。` : ''}
              </Text>
            </div>
            <Button
              disabled={loading}
              fullWidth={isMobile}
              leftSection={<ArrowClockwiseIcon size={18} />}
              loading={loading}
              variant="default"
              onClick={() => void loadUsers(userPage)}
            >
              刷新数据
            </Button>
          </Flex>

          {error && (
            <Alert color="red" icon={<WarningCircleIcon size={20} />} title="操作失败">
              {error}
            </Alert>
          )}

          {isMobile ? (
            <Stack gap="sm">
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                {users.map((item) => (
                  <Paper key={item.id} p="md" radius="md" withBorder>
                    <Stack gap="xs">
                      <Group align="flex-start" gap="sm" justify="space-between" wrap="nowrap">
                        <div className={styles.cardHeading}>
                          <Anchor component={Link} fw={600} href={`/users/${item.id}`} size="sm">
                            {item.name}
                          </Anchor>
                          <Text c="dimmed" size="xs">
                            ID {item.id}
                          </Text>
                        </div>
                        <Badge color={item.role === 'admin' ? 'bilibili' : 'gray'} variant="light">
                          {item.role === 'admin' ? '管理员' : '用户'}
                        </Badge>
                      </Group>
                      <Text className={styles.wrapAnywhere} c="dimmed" size="sm">
                        {item.email}
                      </Text>
                      <Group align="flex-start" gap="lg">
                        <Badge color={item.emailVerifiedAt ? 'green' : 'yellow'} variant="light">
                          {item.emailVerifiedAt ? '邮箱已验证' : '邮箱未验证'}
                        </Badge>
                        <div>
                          <Text c="dimmed" size="xs">
                            有效投票
                          </Text>
                          <Text fw={600} size="sm">
                            {item.voteCount}
                          </Text>
                        </div>
                        <div>
                          <Text c="dimmed" size="xs">
                            评分数
                          </Text>
                          <Text fw={600} size="sm">
                            {item.ratingCount}
                          </Text>
                        </div>
                      </Group>
                      <Text c="dimmed" size="xs">
                        注册于 {formatDate(item.createdAt)}
                      </Text>
                      {item.id !== user?.id && (
                        <Button
                          color="red"
                          disabled={deletingUserId !== null}
                          fullWidth
                          leftSection={<TrashIcon size={17} />}
                          loading={deletingUserId === item.id}
                          size="xs"
                          variant="light"
                          onClick={() => void handleDelete(item)}
                        >
                          删除用户
                        </Button>
                      )}
                    </Stack>
                  </Paper>
                ))}
              </SimpleGrid>
              {!loading && users.length === 0 && (
                <Text c="dimmed" py="md" ta="center">
                  暂无用户
                </Text>
              )}
              {loading && (
                <Text c="dimmed" py="md" ta="center">
                  正在加载用户…
                </Text>
              )}
            </Stack>
          ) : (
            <div className={styles.tableScroll}>
              <Table highlightOnHover miw={840} striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>用户</Table.Th>
                    <Table.Th>邮箱</Table.Th>
                    <Table.Th>邮箱验证</Table.Th>
                    <Table.Th>角色</Table.Th>
                    <Table.Th ta="right">有效投票</Table.Th>
                    <Table.Th ta="right">评分数</Table.Th>
                    <Table.Th>注册时间</Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {users.map((item) => (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Anchor component={Link} href={`/users/${item.id}`} fw={600}>
                          {item.name}
                        </Anchor>
                        <Text c="dimmed" size="xs">
                          ID {item.id}
                        </Text>
                      </Table.Td>
                      <Table.Td>{item.email}</Table.Td>
                      <Table.Td>
                        <Badge color={item.emailVerifiedAt ? 'green' : 'yellow'} variant="light">
                          {item.emailVerifiedAt ? '已验证' : '未验证'}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Badge color={item.role === 'admin' ? 'bilibili' : 'gray'} variant="light">
                          {item.role === 'admin' ? '管理员' : '用户'}
                        </Badge>
                      </Table.Td>
                      <Table.Td ta="right">{item.voteCount}</Table.Td>
                      <Table.Td ta="right">{item.ratingCount}</Table.Td>
                      <Table.Td>{formatDate(item.createdAt)}</Table.Td>
                      <Table.Td>
                        {item.id !== user?.id && (
                          <Button
                            color="red"
                            disabled={deletingUserId !== null}
                            loading={deletingUserId === item.id}
                            leftSection={<TrashIcon size={17} />}
                            size="xs"
                            variant="light"
                            onClick={() => void handleDelete(item)}
                          >
                            删除
                          </Button>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                  {!loading && users.length === 0 && (
                    <Table.Tr>
                      <Table.Td colSpan={8}>
                        <Text c="dimmed" py="md" ta="center">
                          暂无用户
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                  {loading && (
                    <Table.Tr>
                      <Table.Td colSpan={8}>
                        <Text c="dimmed" py="md" ta="center">
                          正在加载用户…
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            </div>
          )}
          {userPagination && userPagination.lastPage > 1 && (
            <Group justify={isMobile ? 'center' : 'flex-end'}>
              <Pagination
                siblings={isMobile ? 0 : 1}
                total={userPagination.lastPage}
                value={userPage}
                onChange={(nextPage) => void loadUsers(nextPage)}
              />
            </Group>
          )}
        </Stack>
      </Paper>
    </AdminLayout>
  )
}
