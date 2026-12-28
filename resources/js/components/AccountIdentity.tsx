import { Anchor, Group, Text } from '@mantine/core'
import { Link } from 'wouter'

import LevelIcon from './LevelIcon.js'

type AccountIdentityProps = {
  uid: string
  username: string | null
  level: number | null
}

export default function AccountIdentity({ uid, username, level }: AccountIdentityProps) {
  return (
    <>
      <Group gap="xs">
        <Anchor component={Link} href={`/accounts/${uid}`}>
          {username ?? uid}
        </Anchor>
        {level !== null && <LevelIcon level={level} />}
      </Group>
      {username && (
        <Text c="dimmed" size="xs">
          UID {uid}
        </Text>
      )}
    </>
  )
}
