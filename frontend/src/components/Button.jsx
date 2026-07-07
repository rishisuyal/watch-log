const variants = {
  primary: 'bg-accent hover:bg-accent-hover text-white border-transparent',
  ghost: 'bg-transparent hover:bg-white/5 text-ink-2 hover:text-ink border-white/15',
  danger: 'bg-transparent hover:bg-status-critical/10 text-series-6 border-status-critical/35',
}

const sizes = {
  md: 'h-8 px-3.5 text-[13px]',
  sm: 'h-[26px] px-2.5 text-xs',
}

export default function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center gap-1.5 rounded-md border font-semibold cursor-pointer
        disabled:opacity-45 disabled:cursor-not-allowed transition-colors
        ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  )
}
