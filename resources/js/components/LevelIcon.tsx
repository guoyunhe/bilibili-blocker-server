type LevelIconProps = {
  className?: string
  level: number
}

export default function LevelIcon({ className, level }: LevelIconProps) {
  return (
    <img
      alt={`Lv${level}`}
      className={className}
      height={14}
      src={`/img/level/${level}.svg`}
      width={26}
    />
  )
}
