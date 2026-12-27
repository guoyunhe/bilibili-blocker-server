import { Alert, Anchor, Grid, Text, Title } from '@mantine/core'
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
  const returnTo = createReturnPath(pathname, search, window.location.hash)

  useEffect(() => {
    setVoteError('')
  }, [authReady, uid, user?.id])

  return (
    <>
      <div>
        <Title order={3} size="h4">
          规则标记投票
        </Title>
        <Text c="dimmed" mt={4} size="sm">
          为该账号的每个标记投赞成票或反对票。每位用户对每个标记只能投一票，净得分达到 3 分及以上时认可。
        </Text>
      </div>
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
      {account.flags.length > 0 ? (
        <Grid gap="sm">
          {account.flags.map((flag) => (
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
      ) : (
        <Text c="dimmed">尚未定义任何标记。</Text>
      )}
    </>
  )
}
