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
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'

import AccountIdentity from '../components/AccountIdentity.js'
import { getRecentVotes, type RecentVote, type UserPagination } from '../services/admin.js'
import { errorMessage } from '../utils/error_message.js'
import { useIsMobile } from '../utils/use_is_mobile.js'
import AdminLayout from './AdminLayout.js'
import styles from './AdminLayout.module.css'

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export default function AdminVotesPage() {
  const isMobile = useIsMobile()
  const [votes, setVotes] = useState<RecentVote[]>([])
  const [votePagination, setVotePagination] = useState<UserPagination | null>(null)
  const [votePage, setVotePage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadVotes(nextPage: number) {
    setError('')
    setLoading(true)
    try {
      const result = await getRecentVotes(nextPage)
      setVotes(result.votes)
      setVotePagination(result.pagination)
      setVotePage(result.pagination.currentPage)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadVotes(1)
  }, [])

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
                最近投票
              </Title>
              <Text c="dimmed" mt={4} size="sm">
                按最后投票变更时间排序，共 {votePagination?.total ?? 0} 条记录；取消的投票也会显示。
              </Text>
            </div>
            <Button
              disabled={loading}
              fullWidth={isMobile}
              leftSection={<ArrowClockwiseIcon size={18} />}
              loading={loading}
              variant="default"
              onClick={() => void loadVotes(votePage)}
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
                {votes.map((vote) => (
                  <Paper key={vote.id} p="md" radius="md" withBorder>
                    <Stack gap="xs">
                      <Group align="flex-start" gap="sm" justify="space-between" wrap="nowrap">
                        <div className={styles.cardHeading}>
                          <Anchor
                            component={Link}
                            fw={600}
                            href={`/users/${vote.userId}`}
                            size="sm"
                          >
                            {vote.userName}
                          </Anchor>
                          <Text className={styles.wrapAnywhere} c="dimmed" size="xs">
                            {vote.userEmail}
                          </Text>
                        </div>
                        <Badge
                          color={vote.vote > 0 ? 'bilibili' : vote.vote < 0 ? 'red' : 'gray'}
                          variant="light"
                        >
                          {vote.vote > 0 ? `+${vote.vote}` : vote.vote}
                        </Badge>
                      </Group>
                      <Group gap="lg">
                        <div>
                          <Text c="dimmed" size="xs">
                            标记
                          </Text>
                          <Text fw={600} size="sm">
                            {vote.flagName}{' '}
                            <Text c="dimmed" component="span" fw={400} size="xs">
                              {vote.flagCode}
                            </Text>
                          </Text>
                        </div>
                        <div>
                          <Text c="dimmed" size="xs">
                            账号
                          </Text>
                          <AccountIdentity
                            follower={vote.follower}
                            level={vote.level}
                            uid={vote.uid}
                            username={vote.username}
                          />
                        </div>
                      </Group>
                      <Text c="dimmed" size="xs">
                        最后变更于 {formatDate(vote.updatedAt)}
                      </Text>
                    </Stack>
                  </Paper>
                ))}
              </SimpleGrid>
              {!loading && votes.length === 0 && (
                <Text c="dimmed" py="md" ta="center">
                  暂无投票记录
                </Text>
              )}
              {loading && (
                <Text c="dimmed" py="md" ta="center">
                  正在加载投票记录…
                </Text>
              )}
            </Stack>
          ) : (
            <div className={styles.tableScroll}>
              <Table highlightOnHover miw={800} striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>投票用户</Table.Th>
                    <Table.Th>账号</Table.Th>
                    <Table.Th>标记</Table.Th>
                    <Table.Th>投票</Table.Th>
                    <Table.Th>最后变更</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {votes.map((vote) => (
                    <Table.Tr key={vote.id}>
                      <Table.Td>
                        <Anchor component={Link} href={`/users/${vote.userId}`} fw={600}>
                          {vote.userName}
                        </Anchor>
                        <Text c="dimmed" size="xs">
                          {vote.userEmail}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <AccountIdentity
                          follower={vote.follower}
                          level={vote.level}
                          uid={vote.uid}
                          username={vote.username}
                        />
                      </Table.Td>
                      <Table.Td>
                        <Text fw={600}>{vote.flagName}</Text>
                        <Text c="dimmed" size="xs">
                          {vote.flagCode}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge
                          color={vote.vote > 0 ? 'bilibili' : vote.vote < 0 ? 'red' : 'gray'}
                          variant="light"
                        >
                          {vote.vote > 0 ? `+${vote.vote}` : vote.vote}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{formatDate(vote.updatedAt)}</Table.Td>
                    </Table.Tr>
                  ))}
                  {!loading && votes.length === 0 && (
                    <Table.Tr>
                      <Table.Td colSpan={5}>
                        <Text c="dimmed" py="md" ta="center">
                          暂无投票记录
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                  {loading && (
                    <Table.Tr>
                      <Table.Td colSpan={5}>
                        <Text c="dimmed" py="md" ta="center">
                          正在加载投票记录…
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            </div>
          )}
          {votePagination && votePagination.lastPage > 1 && (
            <Group justify={isMobile ? 'center' : 'flex-end'}>
              <Pagination
                siblings={isMobile ? 0 : 1}
                total={votePagination.lastPage}
                value={votePage}
                onChange={(nextPage) => void loadVotes(nextPage)}
              />
            </Group>
          )}
        </Stack>
      </Paper>
    </AdminLayout>
  )
}
