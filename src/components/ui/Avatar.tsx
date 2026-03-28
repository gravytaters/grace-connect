interface AvatarProps {
  src?: string | null
  name?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-20 w-20 text-xl',
  }

  const initials = name
    ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? 'avatar'}
        className={`${sizes[size]} rounded-full object-cover bg-stone-200 shrink-0`}
      />
    )
  }

  return (
    <div className={`${sizes[size]} rounded-full bg-sage-200 text-sage-700 font-semibold flex items-center justify-center shrink-0`}>
      {initials}
    </div>
  )
}
