export function formatFollowerCount(follower: number): string {
  if (follower < 10_000) return follower.toLocaleString('zh-CN')
  const unit = follower >= 100_000_000 ? 100_000_000 : 10_000
  const unitLabel = follower >= 100_000_000 ? '亿' : '万'
  const value = Math.round((follower / unit) * 10) / 10
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1)
  return `${text}${unitLabel}`
}
