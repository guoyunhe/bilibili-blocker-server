import {
  Alert,
  Anchor,
  Group,
  Pagination,
  Paper,
  Rating,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'

import {
  getAccountRatingHistory,
  type AccountHistoryPagination,
  type AccountRatingHistoryEntry,
} from '../services/accounts.js'
import { errorMessage } from '../utils/error_message.js'

type AccountRatingHistorySectionProps = {
  uid: string
  refreshToken: number
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export default function AccountRatingHistorySection({
  uid,
  refreshToken,
}: AccountRatingHistorySectionProps) {
  const [ratings, setRatings] = useState<AccountRatingHistoryEntry[]>([])
  const [pagination, setPagination] = useState<AccountHistoryPagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    getAccountRatingHistory(uid, page)
      .then((result) => {
        if (!active) return
        setRatings(result.ratings)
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
            评分历史
          </Title>
          <Text c="dimmed" mt={4} size="sm">
            显示该账号最近收到的用户评分。
          </Text>
        </div>
        {error && (
          <Alert color="red" icon={<WarningCircleIcon size={20} />} title="评分历史加载失败">
            {error}
          </Alert>
        )}
        <Table.ScrollContainer minWidth={560}>
          <Table highlightOnHover striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>评分用户</Table.Th>
                <Table.Th>评分</Table.Th>
                <Table.Th>最后变更</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {ratings.map((rating) => (
                <Table.Tr key={rating.id}>
                  <Table.Td>
                    <Anchor component={Link} href={`/users/${rating.userId}`}>
                      {rating.userName}
                    </Anchor>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs" wrap="nowrap">
                      <Rating
                        aria-label={`${(rating.rating / 20).toFixed(1)} 星`}
                        color="yellow"
                        fractions={5}
                        readOnly
                        size="sm"
                        value={rating.rating / 20}
                      />
                      <Text>{(rating.rating / 20).toFixed(1)}</Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>{formatDate(rating.updatedAt)}</Table.Td>
                </Table.Tr>
              ))}
              {!loading && ratings.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={3}>
                    <Text c="dimmed" py="md" ta="center">
                      暂无评分记录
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
