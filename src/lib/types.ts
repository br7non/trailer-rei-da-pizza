export type OrderStatus = 'novo' | 'preparando' | 'pronto' | 'entregue' | 'cancelado'

export interface CartItem {
  itemId: string
  name: string
  priceCents: number
  qty: number
  observation: string
}

export interface Order {
  id: number
  token: string
  customerName: string
  phone: string
  type: 'entrega' | 'retirada'
  street: string
  number: string
  bairro: string
  deliveryFeeCents: number
  deliveryZone: string
  payment: 'pix' | 'cartao' | 'dinheiro'
  changeForCents: number | null
  items: CartItem[]
  subtotalCents: number
  totalCents: number
  status: OrderStatus
  createdAt: string
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  novo: 'Novo',
  preparando: 'Preparando',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
}

export const STATUS_STEPS: OrderStatus[] = ['novo', 'preparando', 'pronto', 'entregue']

export const nextStatus = (s: OrderStatus): OrderStatus | null => {
  if (s === 'novo') return 'preparando'
  if (s === 'preparando') return 'pronto'
  if (s === 'pronto') return 'entregue'
  return null
}
