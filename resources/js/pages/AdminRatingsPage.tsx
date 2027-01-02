import {
  Alert,
  Anchor,
  Button,
  Flex,
  Group,
  Pagination,
  Paper,
  Rating,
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
import { getRecentRatings, type RecentRating, type UserPagination } from '../services/admin.js'
import { errorMessage } from '../utils/error_message.js'
import { useIsMobile } from '../utils/use_is_mobile.js'
import styles from './AdminLayout.module.css'

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export default function AdminRatingsPage() {
  const isMobile = useIsMobile()
  const [ratings, setRatings] = useState<RecentRating[]>([])
  const [ratingPagination, setRatingPagination] = useState<UserPagination | null>(null)
  const [ratingPage, setRatingPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadRatings(nextPage: number) {
    setError('')
    setLoading(true)
    try {
      const result = await getRecentRatings(nextPage)
      setRatings(result.ratings)
      setRatingPagination(result.pagination)
      setRatingPage(result.pagination.currentPage)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadRatings(1)
  }, [])

  return (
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
              最近评分
            </Title>
            <Text c="dimmed" mt={4} size="sm">
              按最后评分变更时间排序，共 {ratingPagination?.total ?? 0} 条记录；评分以 5
              星制显示（原始分值 0-100）。
            </Text>
          </div>
          <Button
            disabled={loading}
            fullWidth={isMobile}
            leftSection={<ArrowClockwiseIcon size={18} />}
            loading={loading}
            variant="default"
            onClick={() => void loadRatings(ratingPage)}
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
              {ratings.map((rating) => (
                <Paper key={rating.id} p="md" radius="md" withBorder>
                  <Stack gap="xs">
                    <Group align="flex-start" gap="sm" justify="space-between" wrap="nowrap">
                      <div className={styles.cardHeading}>
                        <Anchor
                          component={Link}
                          fw={600}
                          href={`~/users/${rating.userId}`}
                          size="sm"
                        >
                          {rating.userName}
                        </Anchor>
                        <Text className={styles.wrapAnywhere} c="dimmed" size="xs">
                          {rating.userEmail}
                        </Text>
                      </div>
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
                    </Group>
                    <div>
                      <Text c="dimmed" size="xs">
                        账号
                      </Text>
                      <AccountIdentity
                        follower={rating.follower}
                        level={rating.level}
                        uid={rating.uid}
                        username={rating.username}
                      />
                    </div>
                    <Text c="dimmed" size="xs">
                      最后变更于 {formatDate(rating.updatedAt)}
                    </Text>
                  </Stack>
                </Paper>
              ))}
            </SimpleGrid>
            {!loading && ratings.length === 0 && (
              <Text c="dimmed" py="md" ta="center">
                暂无评分记录
              </Text>
            )}
            {loading && (
              <Text c="dimmed" py="md" ta="center">
                正在加载评分记录…
              </Text>
            )}
          </Stack>
        ) : (
          <div className={styles.tableScroll}>
            <Table highlightOnHover miw={800} striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>评分用户</Table.Th>
                  <Table.Th>账号</Table.Th>
                  <Table.Th>评分</Table.Th>
                  <Table.Th>最后变更</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {ratings.map((rating) => (
                  <Table.Tr key={rating.id}>
                    <Table.Td>
                      <Anchor component={Link} href={`~/users/${rating.userId}`} fw={600}>
                        {rating.userName}
                      </Anchor>
                      <Text c="dimmed" size="xs">
                        {rating.userEmail}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <AccountIdentity
                        follower={rating.follower}
                        level={rating.level}
                        uid={rating.uid}
                        username={rating.username}
                      />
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
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" py="md" ta="center">
                        暂无评分记录
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
                {loading && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" py="md" ta="center">
                        正在加载评分记录…
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </div>
        )}
        {ratingPagination && ratingPagination.lastPage > 1 && (
          <Group justify={isMobile ? 'center' : 'flex-end'}>
            <Pagination
              siblings={isMobile ? 0 : 1}
              total={ratingPagination.lastPage}
              value={ratingPage}
              onChange={(nextPage) => void loadRatings(nextPage)}
            />
          </Group>
        )}
      </Stack>
    </Paper>
  )
}
