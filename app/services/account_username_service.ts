import Account from '#models/account'

const maxUsernameLength = 128

export async function updateAccountUsername(uid: string, username: string) {
  const normalized = username.trim().slice(0, maxUsernameLength)
  if (!normalized) return

  const account = await Account.firstOrNew({ uid })
  if (account.username === normalized) return

  account.username = normalized
  await account.save()
}
