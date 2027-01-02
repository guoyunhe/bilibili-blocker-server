const compactFormatters = new Map<string, Intl.NumberFormat>()

function getCompactFormatter(locale: string): Intl.NumberFormat {
  let formatter = compactFormatters.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      notation: 'compact',
      compactDisplay: 'short',
      useGrouping: 'always',
    })
    compactFormatters.set(locale, formatter)
  }
  return formatter
}

/** `Intl` compact notation follows CLDR data, so `zh` yields 万/亿 while `en` yields K/M/B. */
export function formatFollowerCount(
  follower: number,
  locale: string = document.documentElement.lang || 'zh-CN'
): string {
  return getCompactFormatter(locale).format(follower)
}
