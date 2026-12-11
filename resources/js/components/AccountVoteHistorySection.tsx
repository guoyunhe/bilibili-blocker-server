import {
  Alert,
  Anchor,
  Badge,
  Group,
  Pagination,
  Paper,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'

import {
  getAccountVoteHistory,
  type AccountHistoryPagination,
  type AccountVoteHistoryEntry,
} from '../services/accounts.js'
import { errorMessage } from '../utils/error_message.js'

type AccountVoteHistorySectionProps = {
  uid: string
  refreshToken: number
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export default function AccountVoteHistorySection({
  uid,
  refreshToken,
}: AccountVoteHistorySectionProps) {
  const [votes, setVotes] = useState<AccountVoteHistoryEntry[]>([])
  const [pagination, setPagination] = useState<AccountHistoryPagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    getAccountVoteHistory(uid, page)
      .then((result) => {
        if (!active) return
        setVotes(result.votes)
        setPagination(result.pagination)
      })
      .catch((reason: unknown) => {
        if (active) setError(errorMessage(reason))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [uid, page, refreshToken])

  return (
    <Paper p="lg" radius="lg" withBorder>
      <Stack gap="md">
        <div>
          <Title order={3} size="h4">
            投票历史
          </Title>
          <Text c="dimmed" mt={4} size="sm">
            显示该账号最近收到的规则标记投票；已撤销的投票不会出现在列表中。
          </Text>
        </div>
        {error && (
          <Alert color="red" icon={<WarningCircleIcon size={20} />} title="投票历史加载失败">
            {error}
          </Alert>
        )}
        <Table.ScrollContainer minWidth={560}>
          <Table highlightOnHover striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>投票用户</Table.Th>
                <Table.Th>标记</Table.Th>
                <Table.Th>投票</Table.Th>
                <Table.Th>最后变更</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {votes.map((vote) => (
                <Table.Tr key={vote.id}>
                  <Table.Td>
                    <Anchor component={Link} href={`/users/${vote.userId}`}>
                      {vote.userName}
                    </Anchor>
                  </Table.Td>
                  <Table.Td>
                    <Text fw={600}>{vote.flagName}</Text>
                    <Text c="dimmed" size="xs">
                      {vote.flagCode}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      color={vote.vote === 1 ? 'bilibili' : vote.vote === -1 ? 'red' : 'gray'}
                      variant="light"
                    >
                      {vote.vote === 1 ? '赞成' : vote.vote === -1 ? '反对' : '已撤销'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{formatDate(vote.updatedAt)}</Table.Td>
                </Table.Tr>
              ))}
              {!loading && votes.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={4}>
                    <Text c="dimmed" py="md" ta="center">
                      暂无投票记录
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
        {pagination && pagination.lastPage > 1 && (
          <Group justify="flex-end">
            <Pagination total={pagination.lastPage} value={page} onChange={setPage} />
          </Group>
        )}
      </Stack>
    </Paper>
  )
}
