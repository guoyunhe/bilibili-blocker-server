import { Alert, Anchor, Badge, Grid, Group, Stack, Text, TextInput, Title } from '@mantine/core'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/MagnifyingGlass'
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'
import { Link, useLocation, useSearch } from 'wouter'

import FlagVoteCard from './FlagVoteCard.js'
import { useAuth } from '../contexts/AuthContext.js'
import type { AccountDetails, AccountFlag } from '../services/accounts.js'
import { createReturnPath, saveReturnPath } from '../utils/return_path.js'

type AccountFlagVotingSectionProps = {
  account: AccountDetails
  uid: string
  onFlagUpdated: (flag: AccountFlag) => void
}

export default function AccountFlagVotingSection({
  account,
  uid,
  onFlagUpdated,
}: AccountFlagVotingSectionProps) {
  const [pathname] = useLocation()
  const search = useSearch()
  const { authReady, user } = useAuth()
  const [voteError, setVoteError] = useState('')
  const [query, setQuery] = useState('')
  const returnTo = createReturnPath(pathname, search, window.location.hash)

  useEffect(() => {
    setVoteError('')
  }, [authReady, uid, user?.id])

  const normalizedQuery = query.trim().toLowerCase()
  const sortedFlags = [...account.flags].sort(
    (left, right) => right.score - left.score || left.code.localeCompare(right.code)
  )
  const visibleFlags = normalizedQuery
    ? sortedFlags.filter(
        (flag) =>
          flag.code.toLowerCase().includes(normalizedQuery) ||
          flag.name.toLowerCase().includes(normalizedQuery) ||
          (flag.group?.name.toLowerCase().includes(normalizedQuery) ?? false)
      )
    : sortedFlags
  const flagGroups = Array.from(
    visibleFlags.reduce((groups, flag) => {
      const groupId = flag.group?.id ?? null
      const group = groups.get(groupId) ?? {
        id: groupId,
        name: flag.group?.name ?? '',
        order: flag.group?.order ?? 0,
        flags: [],
      }
      group.flags.push(flag)
      groups.set(groupId, group)
      return groups
    }, new Map<number | null, { id: number | null; name: string; order: number; flags: AccountFlag[] }>())
  )
    .map(([, group]) => group)
    .sort((left, right) => {
      if (left.id === null) return 1
      if (right.id === null) return -1
      return left.order - right.order || left.id - right.id
    })
  const showGroupHeadings = flagGroups.some((group) => group.name) || flagGroups.length > 1

  return (
    <>
      <Group align="flex-end" gap="md" justify="space-between" wrap="wrap">
        <div>
          <Title order={3} size="h4">
            规则标记投票
          </Title>
          <Text c="dimmed" mt={4} size="sm">
            为该账号的每个标记投赞成票或反对票。每位用户对每个标记只能投一票，普通用户每票 1
            分，管理员每票 3 分；总积分达到 3 分及以上时认可，达到 -3 分及以下时否定。
          </Text>
        </div>
        {account.flags.length > 0 && (
          <TextInput
            aria-label="搜索规则标记"
            leftSection={<MagnifyingGlassIcon size={18} />}
            placeholder="搜索"
            value={query}
            w={{ base: '100%', sm: 260 }}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        )}
      </Group>
      {authReady && !user && (
        <Text c="dimmed" size="sm">
          <Anchor
            component={Link}
            href="/login"
            onClick={() => {
              if (returnTo) saveReturnPath(returnTo)
            }}
          >
            登录
          </Anchor>
          后即可参与投票。
        </Text>
      )}
      {authReady && user && !user.emailVerifiedAt && (
        <Text c="dimmed" size="sm">
          请先验证邮箱后再参与投票。
          <Anchor
            component={Link}
            href="/email/verification/send"
            ml={4}
            onClick={() => {
              if (returnTo) saveReturnPath(returnTo)
            }}
          >
            前往验证
          </Anchor>
        </Text>
      )}
      {voteError && (
        <Alert color="red" icon={<WarningCircleIcon size={20} />} title="投票状态或提交失败">
          {voteError}
        </Alert>
      )}
      {account.flags.length === 0 ? (
        <Text c="dimmed">尚未定义任何标记。</Text>
      ) : visibleFlags.length === 0 ? (
        <Text c="dimmed">未找到匹配的标记。</Text>
      ) : (
        <Stack gap="lg">
          {flagGroups.map((group) => (
            <Stack key={group.id ?? '__ungrouped'} gap="sm">
              {showGroupHeadings && (
                <Group gap="xs">
                  <Title order={4} size="h5">
                    {group.name || '未分组'}
                  </Title>
                  <Badge color="gray" variant="light">
                    {group.flags.length}
                  </Badge>
                </Group>
              )}
              <Grid gap="sm">
                {group.flags.map((flag) => (
                  <Grid.Col key={flag.code} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                    <FlagVoteCard
                      flag={flag}
                      uid={uid}
                      onFlagUpdated={onFlagUpdated}
                      onError={setVoteError}
                    />
                  </Grid.Col>
                ))}
              </Grid>
            </Stack>
          ))}
        </Stack>
      )}
    </>
  )
}
