import { Anchor, Group, Text } from '@mantine/core'
import { Link } from 'wouter'

import { formatFollowerCount } from '../utils/follower.js'
import LevelIcon from './LevelIcon.js'

type AccountIdentityProps = {
  uid: string
  username: string | null
  level: number | null
  follower?: number | null
}

export default function AccountIdentity({
  uid,
  username,
  level,
  follower = null,
}: AccountIdentityProps) {
  return (
    <>
      <Group gap="xs">
        <Anchor component={Link} href={`~/accounts/${uid}`}>
          {username ?? uid}
        </Anchor>
        {level !== null && <LevelIcon level={level} />}
      </Group>
      {(username || follower !== null) && (
        <Text c="dimmed" size="xs">
          {username ? `UID ${uid}` : null}
          {username && follower !== null ? ' · ' : null}
          {follower !== null ? `粉丝 ${formatFollowerCount(follower)}` : null}
        </Text>
      )}
    </>
  )
}
