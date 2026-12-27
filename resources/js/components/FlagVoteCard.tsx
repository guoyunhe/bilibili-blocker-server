import { Badge, Button, Card, Group, Text } from '@mantine/core'
import { ThumbsDownIcon } from '@phosphor-icons/react/ThumbsDown'
import { ThumbsUpIcon } from '@phosphor-icons/react/ThumbsUp'
import { useEffect, useState } from 'react'
import { useLocation, useSearch } from 'wouter'

import { useAuth } from '../contexts/AuthContext.js'
import {
  getAccount,
  getFlagVote,
  type AccountFlag,
  type VoteDirection,
  voteForFlag,
} from '../services/accounts.js'
import { sendAddRuleUidsMessage } from '../services/extension.js'
import { errorMessage } from '../utils/error_message.js'
import { createReturnPath, saveReturnPath } from '../utils/return_path.js'
import styles from './FlagVoteCard.module.css'

type FlagVoteCardProps = {
  flag: AccountFlag
  uid: string
  onFlagUpdated: (flag: AccountFlag) => void
  onError: (message: string) => void
}

export default function FlagVoteCard({
  flag,
  uid,
  onFlagUpdated,
  onError,
}: FlagVoteCardProps) {
  const [pathname, navigate] = useLocation()
  const search = useSearch()
  const { authReady, user } = useAuth()
  const [userVote, setUserVote] = useState<VoteDirection | null>(null)
  const [loadingVote, setLoadingVote] = useState(false)
  const [votingDirection, setVotingDirection] = useState<VoteDirection | null>(null)
  const viewerId = authReady && user ? user.id : null
  const returnTo = createReturnPath(pathname, search, window.location.hash)
  const voteDisabled = !authReady || (!!user && !user.emailVerifiedAt)

  useEffect(() => {
    let active = true
    setUserVote(null)

    if (viewerId === null) {
      setLoadingVote(false)
      return () => {
        active = false
      }
    }

    setLoadingVote(true)
    getFlagVote(uid, flag.code)
      .then((vote) => {
        if (active) setUserVote(vote)
      })
      .catch((reason: unknown) => {
        if (active) onError(errorMessage(reason))
      })
      .finally(() => {
        if (active) setLoadingVote(false)
      })

    return () => {
      active = false
    }
  }, [flag.code, onError, uid, viewerId])

  async function handleVote(direction: VoteDirection) {
    if (!user) {
      if (returnTo) saveReturnPath(returnTo)
      navigate('/login')
      return
    }
    if (!user.emailVerifiedAt) {
      if (returnTo) saveReturnPath(returnTo)
      navigate('/email/verification/send')
      return
    }
    if (votingDirection !== null) return

    onError('')
    setVotingDirection(direction)
    try {
      await voteForFlag(uid, flag.code, direction)
      const [updatedAccount, userVote] = await Promise.all([
        getAccount(uid),
        getFlagVote(uid, flag.code),
      ])
      const updatedFlag = updatedAccount.flags.find((item) => item.code === flag.code)
      if (updatedFlag) onFlagUpdated(updatedFlag)
      setUserVote(userVote)
      if (direction === 'up' && updatedFlag?.status === 'approved') {
        sendAddRuleUidsMessage(flag.code, [uid])
      }
    } catch (reason) {
      onError(errorMessage(reason))
    } finally {
      setVotingDirection(null)
    }
  }

  return (
    <Card className={styles.flagItem} padding="md" radius="md" withBorder>
      <div className={styles.flagCardContent}>
        <div>
          <Group gap="sm">
            <Text fw={600}>{flag.name}</Text>
            <Badge
              color={
                flag.status === 'approved'
                  ? 'bilibili'
                  : flag.status === 'rejected'
                    ? 'bilibiliPink'
                    : 'gray'
              }
              variant="light"
            >
              {flag.status === 'approved' ? '认可' : flag.status === 'rejected' ? '不认可' : '待定'}
            </Badge>
          </Group>
          <Text className={styles.flagDescription} c="dimmed" mt={4} size="sm">
            {flag.description}
          </Text>
        </div>
        <Group className={styles.flagVoteGroup} gap="xs">
          <Button
            aria-label={`赞成 ${flag.name}，${flag.upScore} 积分`}
            aria-pressed={userVote === 'up'}
            color="bilibili"
            disabled={voteDisabled || loadingVote || votingDirection !== null}
            loading={votingDirection === 'up'}
            leftSection={<ThumbsUpIcon size={18} />}
            size="sm"
            variant={userVote === 'up' ? 'filled' : 'light'}
            onClick={() => void handleVote('up')}
          >
            {flag.upScore}
          </Button>
          <Button
            aria-label={`反对 ${flag.name}，${flag.downScore} 积分`}
            aria-pressed={userVote === 'down'}
            color="bilibiliPink"
            disabled={voteDisabled || loadingVote || votingDirection !== null}
            loading={votingDirection === 'down'}
            leftSection={<ThumbsDownIcon size={18} />}
            size="sm"
            variant={userVote === 'down' ? 'filled' : 'light'}
            onClick={() => void handleVote('down')}
          >
            {flag.downScore}
          </Button>
          <Text
            aria-label={`净得分 ${flag.score}`}
            c={flag.score < 0 ? 'red' : 'bilibili'}
            component="span"
            ml="sm"
            size="sm"
          >
            {flag.score > 0 ? `+${flag.score}` : flag.score}
          </Text>
        </Group>
      </div>
    </Card>
  )
}
