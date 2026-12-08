import { BRL, TRAILER } from '../data/menu'
import type { Order } from './types'

export type PaperWidth = 58 | 80

// ---------- ESC/POS receipt (Bluetooth thermal printer) ----------
const enc = new TextEncoder()
const line = (s = '') => enc.encode(s + '\n')
const center = (s: string) => enc.encode(`\x1b\x61\x01${s}\n\x1b\x61\x00`)
const bold = (s: string) => enc.encode(`\x1b\x45\x01${s}\x1b\x45\x00\n`)

export function receiptEscPos(o: Order, width: PaperWidth): Uint8Array {
  const w = width === 58 ? 32 : 48
  const chunks: Uint8Array[] = []
  const push = (...parts: Uint8Array[]) => chunks.push(...parts)
  push(new Uint8Array([0x1b, 0x40])) // init
  push(center(TRAILER.name.toUpperCase()))
  push(center(TRAILER.address))
  push(center(TRAILER.whatsappDisplay))
  push(line('-'.repeat(w)))
  push(bold(`PEDIDO Nº ${o.id}`))
  push(line(`Data: ${new Date(o.createdAt).toLocaleString('pt-BR')}`))
  push(line(`Cliente: ${o.customerName}`))
  push(line(o.type === 'entrega' ? `Entrega: ${o.street}, ${o.number} — ${o.bairro}` : 'Retirada no local'))
  push(line(`Pagamento: ${o.payment === 'pix' ? 'Pix' : o.payment === 'cartao' ? 'Cartão' : 'Dinheiro'} (na entrega/retirada)`))
  if (o.payment === 'dinheiro' && o.changeForCents) push(line(`Troco para: ${BRL(o.changeForCents)}`))
  push(line('-'.repeat(w)))
  for (const i of o.items) {
    push(line(`${i.qty}x ${i.name}`))
    if (i.observation) push(line(`   ${i.observation}`))
    push(line(`   ${BRL(i.priceCents * i.qty)}`))
  }
  push(line('-'.repeat(w)))
  push(line(`Subtotal: ${BRL(o.subtotalCents)}`))
  if (o.deliveryFeeCents) push(line(`Frete (${o.deliveryZone}): ${BRL(o.deliveryFeeCents)}`))
  push(bold(`TOTAL: ${BRL(o.totalCents)}`))
  push(line(''))
  push(center('Toda honra e glória a Deus'))
  push(new Uint8Array([0x1d, 0x56, 0x00])) // cut
  const total = chunks.reduce((n, c) => n + c.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const c of chunks) { out.set(c, off); off += c.length }
  return out
}

// Web Bluetooth: Chrome on Android / desktop only. iOS Safari does not expose
// navigator.bluetooth, so on iPhone the app falls back to window.print().
export interface BtPrinter {
  device: BluetoothDevice
  characteristic: BluetoothRemoteGATTCharacteristic
}

export async function connectBluetoothPrinter(): Promise<BtPrinter> {
  const nav = navigator as Navigator & { bluetooth?: { requestDevice: (o: unknown) => Promise<BluetoothDevice> } }
  if (!nav.bluetooth) throw new Error('Este navegador não suporta Bluetooth. Use o Chrome no Android ou no computador.')
  const device = await nav.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb'],
  })
  const server = await device.gatt?.connect()
  const service = await server?.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb')
  const chars = await service?.getCharacteristics()
  const characteristic = chars?.find((c) => c.properties.write || c.properties.writeWithoutResponse)
  if (!characteristic) throw new Error('Não encontrei o canal de escrita da impressora. Confira se ela é térmica ESC/POS.')
  return { device, characteristic }
}

export async function printViaBluetooth(printer: BtPrinter, o: Order, width: PaperWidth) {
  const data = receiptEscPos(o, width)
  // GATT writes are limited (~512 bytes); chunk the receipt.
  for (let i = 0; i < data.length; i += 200) {
    const chunk = data.slice(i, i + 200)
    if (printer.characteristic.properties.writeWithoutResponse) {
      await printer.characteristic.writeValueWithoutResponse(chunk)
    } else {
      await printer.characteristic.writeValueWithResponse(chunk)
    }
    await new Promise((r) => setTimeout(r, 40))
  }
}

// ---------- Browser receipt (window.print, 80mm CSS in App) ----------
export function printReceiptInBrowser(o: Order) {
  const el = document.getElementById('receipt-print-area')
  if (!el) return
  el.innerHTML = receiptHtml(o)
  window.print()
}

export function receiptHtml(o: Order): string {
  const items = o.items
    .map((i) => `<div class="r-row"><span>${i.qty}x ${i.name}</span><span>${BRL(i.priceCents * i.qty)}</span></div>${i.observation ? `<div class="r-obs">${i.observation}</div>` : ''}`)
    .join('')
  return `
    <div class="receipt">
      <h2>${TRAILER.name}</h2>
      <p>${TRAILER.address}<br/>${TRAILER.whatsappDisplay}</p>
      <hr/>
      <p><strong>PEDIDO Nº ${o.id}</strong><br/>${new Date(o.createdAt).toLocaleString('pt-BR')}<br/>Cliente: ${o.customerName}</p>
      <p>${o.type === 'entrega' ? `Entrega: ${o.street}, ${o.number} — ${o.bairro}` : 'Retirada no local'}</p>
      <p>Pagamento: ${o.payment === 'pix' ? 'Pix' : o.payment === 'cartao' ? 'Cartão' : 'Dinheiro'} (na entrega/retirada)${o.payment === 'dinheiro' && o.changeForCents ? `<br/>Troco para: ${BRL(o.changeForCents)}` : ''}</p>
      <hr/>${items}<hr/>
      <p>Subtotal: ${BRL(o.subtotalCents)}${o.deliveryFeeCents ? `<br/>Frete (${o.deliveryZone}): ${BRL(o.deliveryFeeCents)}` : ''}<br/><strong>TOTAL: ${BRL(o.totalCents)}</strong></p>
      <p>Toda honra e glória a Deus</p>
    </div>`
}

export function beep() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 880; gain.gain.value = 0.15
    osc.start(); osc.stop(ctx.currentTime + 0.25)
  } catch { /* audio unavailable */ }
}
