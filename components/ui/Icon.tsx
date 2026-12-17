import type { SVGProps } from 'react'
import { CircleDot } from 'lucide-react'
import { SOLAR_ICONS } from './solarIcons'

export function Icon({
  name,
  className = 'w-5 h-5',
  ...props
}: { name: string; className?: string } & Omit<SVGProps<SVGSVGElement>, 'ref'>) {
  const icon = SOLAR_ICONS[name]

  if (!icon) {
    return (
      <CircleDot
        className={`inline-block shrink-0 ${className}`}
        aria-hidden="true"
        {...props}
      />
    )
  }

  return (
    <svg
      viewBox={icon.viewBox}
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon.body }}
      {...props}
    />
  )
}
