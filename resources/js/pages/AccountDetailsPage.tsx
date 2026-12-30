import { Alert, Anchor, Badge, Container, Group, Loader, Stack, Text, Title } from '@mantine/core'
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'
import { useParams } from 'wouter'

import AccountFlagVotingSection from '../components/AccountFlagVotingSection.js'
import AccountRatingHistorySection from '../components/AccountRatingHistorySection.js'
import AccountRatingSection from '../components/AccountRatingSection.js'
import AccountVoteHistorySection from '../components/AccountVoteHistorySection.js'
import LevelIcon from '../components/LevelIcon.js'
import { getAccount, type AccountDetails, type AccountFlag } from '../services/accounts.js'
import { getFlags, sortFlagsByCode, type PublicFlag } from '../services/flags.js'
import { errorMessage } from '../utils/error_message.js'
import { formatFollowerCount } from '../utils/follower.js'
import styles from './AccountDetailsPage.module.css'

function mergeAccountWithFlags(account: AccountDetails, flags: PublicFlag[]): AccountDetails {
  const accountFlagByCode = new Map(account.flags.map((flag) => [flag.code, flag]))

  return {
    ...account,
    flags: flags.map(({ code, name, description, group, recommended }) => {
      const accountFlag = accountFlagByCode.get(code)
      return {
        code,
        name,
        description,
        group,
        recommended,
        status: accountFlag?.status ?? null,
        upScore: accountFlag?.upScore ?? 0,
        downScore: accountFlag?.downScore ?? 0,
        score: accountFlag?.score ?? 0,
      }
    }),
  }
}

export default function AccountDetailsPage() {
  const { uid = '' } = useParams<{ uid?: string }>()
  const [account, setAccount] = useState<AccountDetails | null>(null)
  const [flags, setFlags] = useState<PublicFlag[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [historyRefreshToken, setHistoryRefreshToken] = useState(0)

  useEffect(() => {
    let active = true
    setAccount(null)
    setFlags([])
    setError('')

    if (!/^\d+$/.test(uid)) {
      setError('UID 必须为纯数字')
      setLoading(false)
      return () => {
        active = false
      }
    }

    setLoading(true)
    Promise.all([getAccount(uid), getFlags()])
      .then(([accountResult, flagsResult]) => {
        if (active) {
          const sortedFlags = sortFlagsByCode(flagsResult)
          setFlags(sortedFlags)
          setAccount(mergeAccountWithFlags(accountResult, sortedFlags))
        }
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
  }, [uid])

  function handleAccountUpdated(updatedAccount: AccountDetails) {
    setAccount(mergeAccountWithFlags(updatedAccount, flags))
    setHistoryRefreshToken((token) => token + 1)
  }

  function handleFlagUpdated(updatedFlag: AccountFlag) {
    setAccount((current) => {
      if (!current) return current
      return {
        ...current,
        flags: current.flags.map((flag) =>
          flag.code === updatedFlag.code ? { ...flag, ...updatedFlag } : flag
        ),
      }
    })
    setHistoryRefreshToken((token) => token + 1)
  }

  const associatedFlagCount =
    account?.flags.filter((flag) => flag.status === 'approved').length ?? 0

  return (
    <Container className={styles.detailsPage} size="xl">
      <Stack gap="lg">
        <Stack gap="lg">
          <div>
            <Text c="dimmed" fw={600} size="sm">
              账号详情
            </Text>
            <Group align="center" justify="space-between" wrap="wrap">
              <Group align="center" gap="sm" wrap="wrap">
                <Title order={1} size="h2">
                  {account?.username ?? `UID ${uid}`}
                </Title>
                {account?.level != null && <LevelIcon level={account.level} />}
                {account?.username && (
                  <Text c="dimmed" size="sm">
                    UID {uid}
                  </Text>
                )}
                {account?.follower != null && (
                  <Text c="dimmed" size="sm">
                    粉丝 {formatFollowerCount(account.follower)}
                  </Text>
                )}
              </Group>
              <Anchor
                href={`https://space.bilibili.com/${uid}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                打开 Bilibili 个人空间
              </Anchor>
            </Group>
          </div>
          {loading && (
            <Group c="dimmed" gap="sm">
              <Loader size="sm" />
              <Text>正在查询账号…</Text>
            </Group>
          )}
          {error && (
            <Alert color="red" icon={<WarningCircleIcon size={20} />} title="查询失败">
              {error}
            </Alert>
          )}
          {account && (
            <>
              <Group>
                <Text c="dimmed">已关联屏蔽规则</Text>
                <Badge color="bilibiliPink" variant="light">
                  {associatedFlagCount} 条
                </Badge>
              </Group>
              <AccountRatingSection
                account={account}
                uid={uid}
                onAccountUpdated={handleAccountUpdated}
              />
              <AccountFlagVotingSection
                account={account}
                uid={uid}
                onFlagUpdated={handleFlagUpdated}
              />
              <AccountVoteHistorySection refreshToken={historyRefreshToken} uid={uid} />
              <AccountRatingHistorySection refreshToken={historyRefreshToken} uid={uid} />
            </>
          )}
        </Stack>
      </Stack>
    </Container>
  )
}
