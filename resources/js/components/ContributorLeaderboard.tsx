import { Alert, Anchor, Group, Loader, Paper, Stack, Text, ThemeIcon } from '@mantine/core'
import { TrophyIcon } from '@phosphor-icons/react/Trophy'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'

import { getLeaderboard, type LeaderboardUser } from '../services/extension_store_stats.js'
import { errorMessage } from '../utils/error_message.js'
import styles from './ContributorLeaderboard.module.css'

export default function ContributorLeaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getLeaderboard()
      .then((result) => {
        if (active) setUsers(result)
      })
      .catch((reason: unknown) => {
        if (active) setError(errorMessage(reason))
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <Paper className={styles.leaderboard} p="lg" radius="lg" withBorder>
      <Stack gap="md">
        <Group gap="sm">
          <ThemeIcon color="bilibiliPink" radius="md" size={34} variant="light">
            <TrophyIcon aria-hidden="true" size={18} />
          </ThemeIcon>
          <div>
            <Text fw={700}>贡献排行榜</Text>
            <Text c="dimmed" size="xs">
              按有效投票数排名
            </Text>
          </div>
        </Group>
        {error ? (
          <Alert color="red" role="alert" title="贡献排行榜加载失败">
            {error}
          </Alert>
        ) : users ? (
          users.length > 0 ? (
            <ol className={styles.list}>
              {users.map((user, index) => (
                <li className={styles.item} key={user.id}>
                  <span className={styles.rank} data-rank={index + 1}>
                    {index + 1}
                  </span>
                  <Anchor
                    className={styles.name}
                    component={Link}
                    href={`/users/${user.id}`}
                    underline="never"
                  >
                    {user.name}
                  </Anchor>
                  <Text c="dimmed" className={styles.votes} fw={600} size="sm">
                    {user.voteCount.toLocaleString()} 票
                  </Text>
                </li>
              ))}
            </ol>
          ) : (
            <Text c="dimmed" size="sm">
              暂无贡献记录
            </Text>
          )
        ) : (
          <Group c="dimmed" gap="xs">
            <Loader size="xs" />
            <Text size="sm">正在加载贡献排行榜…</Text>
          </Group>
        )}
      </Stack>
    </Paper>
  )
}
