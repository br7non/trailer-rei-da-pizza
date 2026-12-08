import { BRL, DEFAULT_ZONES, type DeliveryZone } from '../data/menu'
import { hasSupabase, supabase } from './supabase'
import type { Order } from './types'

const LS_ORDERS = 'trp_orders_v1'
const LS_ZONES = 'trp_zones_v1'
const LS_SEQ = 'trp_seq_v1'

const readLS = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const writeLS = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full / unavailable */
  }
}

// ---------- Zones ----------
export function getZones(): DeliveryZone[] {
  return readLS<DeliveryZone[]>(LS_ZONES, DEFAULT_ZONES)
}
export function saveZones(zones: DeliveryZone[]) {
  writeLS(LS_ZONES, zones)
}
export function zoneForBairro(bairro: string): DeliveryZone | undefined {
  return getZones().find((z) => z.bairros.some((b) => b.toLowerCase() === bairro.toLowerCase()))
}

// ---------- Orders (Supabase when configured, else localStorage) ----------
type OrderRow = Record<string, unknown>

const toOrder = (r: OrderRow): Order => ({
  id: Number(r.id),
  token: String(r.token ?? ''),
  customerName: String(r.customer_name ?? ''),
  phone: String(r.phone ?? ''),
  type: (r.type as Order['type']) ?? 'retirada',
  street: String(r.street ?? ''),
  number: String(r.number ?? ''),
  bairro: String(r.bairro ?? ''),
  deliveryFeeCents: Number(r.delivery_fee_cents ?? 0),
  deliveryZone: String(r.delivery_zone ?? ''),
  payment: (r.payment as Order['payment']) ?? 'pix',
  changeForCents: r.change_for_cents == null ? null : Number(r.change_for_cents),
  items: (r.items as Order['items']) ?? [],
  subtotalCents: Number(r.subtotal_cents ?? 0),
  totalCents: Number(r.total_cents ?? 0),
  status: (r.status as Order['status']) ?? 'novo',
  createdAt: String(r.created_at ?? new Date().toISOString()),
})

const toRow = (o: Omit<Order, 'id' | 'token' | 'createdAt'> & { id?: number; token?: string }): OrderRow => ({
  customer_name: o.customerName,
  phone: o.phone,
  type: o.type,
  street: o.street,
  number: o.number,
  bairro: o.bairro,
  delivery_fee_cents: o.deliveryFeeCents,
  delivery_zone: o.deliveryZone,
  payment: o.payment,
  change_for_cents: o.changeForCents,
  items: o.items,
  subtotal_cents: o.subtotalCents,
  total_cents: o.totalCents,
  status: o.status,
  token: o.token ?? Math.random().toString(36).slice(2, 10),
})

export async function listOrders(): Promise<Order[]> {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('id', { ascending: false })
    if (error) throw error
    return (data ?? []).map(toOrder)
  }
  return readLS<Order[]>(LS_ORDERS, []).slice().sort((a, b) => b.id - a.id)
}

export async function createOrder(
  input: Omit<Order, 'id' | 'token' | 'createdAt' | 'status'>,
): Promise<Order> {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .insert(toRow({ ...input, status: 'novo' }))
      .select()
      .single()
    if (error) throw error
    return toOrder(data as OrderRow)
  }
  const seq = readLS<number>(LS_SEQ, 0) + 1
  writeLS(LS_SEQ, seq)
  const order: Order = {
    ...input,
    id: seq,
    token: Math.random().toString(36).slice(2, 10),
    status: 'novo',
    createdAt: new Date().toISOString(),
  }
  const all = readLS<Order[]>(LS_ORDERS, [])
  all.push(order)
  writeLS(LS_ORDERS, all)
  window.dispatchEvent(new Event('trp-orders-changed'))
  return order
}

export async function updateOrderStatus(id: number, status: Order['status']): Promise<void> {
  if (hasSupabase && supabase) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    if (error) throw error
    return
  }
  const all = readLS<Order[]>(LS_ORDERS, []).map((o) => (o.id === id ? { ...o, status } : o))
  writeLS(LS_ORDERS, all)
  window.dispatchEvent(new Event('trp-orders-changed'))
}

/** Public tracking: only status, items and total — never name/phone/address. */
export async function trackOrder(
  id: number,
  phone: string,
): Promise<Pick<Order, 'id' | 'status' | 'items' | 'totalCents' | 'type' | 'createdAt'> | null> {
  const digits = phone.replace(/\D/g, '')
  const orders = await listOrders()
  const o = orders.find((x) => x.id === id && x.phone.replace(/\D/g, '').endsWith(digits.slice(-8)))
  if (!o) return null
  return { id: o.id, status: o.status, items: o.items, totalCents: o.totalCents, type: o.type, createdAt: o.createdAt }
}

export const formatOrderWhatsApp = (o: Order) => {
  const lines = o.items.map((i) => `• ${i.qty}x ${i.name}${i.observation ? ` (${i.observation})` : ''} — ${BRL(i.priceCents * i.qty)}`).join('\n')
  const delivery =
    o.type === 'entrega'
      ? `Entrega: ${o.street}, ${o.number} — ${o.bairro}${o.deliveryFeeCents ? ` (frete ${BRL(o.deliveryFeeCents)})` : ''}`
      : 'Retirada no local'
  const payment =
    o.payment === 'pix' ? 'Pix' : o.payment === 'cartao' ? 'Cartão' : `Dinheiro${o.changeForCents ? ` (troco para ${BRL(o.changeForCents)})` : ''}`
  return (
    `Olá! Pedido nº ${o.id} — Trailer Rei da Pizza\n\n${lines}\n\n${delivery}\nPagamento na entrega/retirada: ${payment}\nTotal: ${BRL(o.totalCents)}\n\nNome: ${o.customerName}`
  )
}
