export function Icon({ name, className = "w-5 h-5", ...props }: { name: string, className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-current inline-block ${className}`}
      style={{
        maskImage: `url(https://api.iconify.design/${name}.svg)`,
        WebkitMaskImage: `url(https://api.iconify.design/${name}.svg)`,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
      }}
      {...props}
    />
  )
}
