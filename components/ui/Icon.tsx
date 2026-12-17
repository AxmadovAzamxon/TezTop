import type { ComponentType, SVGProps } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Box,
  CheckCircle2,
  CircleDot,
  CreditCard,
  Crown,
  Eye,
  EyeOff,
  FileText,
  Heart,
  Home,
  Hourglass,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  MonitorSmartphone,
  Package,
  PhoneCall,
  PlusCircle,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Ticket,
  Trash2,
  Unlock,
  User,
  UserPlus,
  Users,
  XCircle,
  type LucideProps,
} from 'lucide-react'

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  'add-circle': PlusCircle,
  box: Box,
  'box-minimalistic': Package,
  card: CreditCard,
  'chart-2': BarChart3,
  'chart-square': BarChart3,
  'chat-round-line': MessageCircle,
  'chat-square-call': PhoneCall,
  'check-circle': CheckCircle2,
  'close-circle': XCircle,
  'crown-star': Crown,
  'danger-circle': AlertCircle,
  'danger-triangle': AlertTriangle,
  devices: MonitorSmartphone,
  'document-text': FileText,
  'eye-closed': EyeOff,
  eye: Eye,
  'hamburger-menu': Menu,
  heart: Heart,
  'home-2': Home,
  hourglass: Hourglass,
  'lock-keyhole': Lock,
  'lock-unlocked': Unlock,
  'logout-2': LogOut,
  'magic-stick-3': Sparkles,
  magnifer: Search,
  'minimalistic-magnifer': Search,
  restart: RotateCcw,
  settings: Settings,
  'shield-check': ShieldCheck,
  'shield-cross': ShieldAlert,
  'shield-star': Shield,
  shop: Store,
  spinner: Loader2,
  star: Star,
  ticket: Ticket,
  'transfer-horizontal': ArrowLeftRight,
  'trash-bin-trash': Trash2,
  user: User,
  'user-plus': UserPlus,
  'users-group-rounded': Users,
  widget: LayoutGrid,
}

export function Icon({
  name,
  className = 'w-5 h-5',
  ...props
}: { name: string; className?: string } & Omit<SVGProps<SVGSVGElement>, 'ref'>) {
  const normalized = name.replace(/^solar:/, '').replace(/-(linear|bold)$/, '')
  const LucideIcon = ICON_MAP[normalized] || CircleDot
  const isFilled =
    name.endsWith('-bold') && (normalized === 'star' || normalized === 'heart')

  return (
    <LucideIcon
      className={`inline-block shrink-0 ${className}`}
      fill={isFilled ? 'currentColor' : 'none'}
      aria-hidden="true"
      {...props}
    />
  )
}
