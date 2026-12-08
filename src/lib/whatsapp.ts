import { BRL, TRAILER } from '../data/menu'
import type { Order } from './types'

/** Anota AI style status messages, sent from the kitchen panel with one tap. */
export function whatsappStatusMessage(o: Order): string {
  const items = o.items.map((i) => `➡️ ${i.qty}x ${i.name}`).join('\n')
  const delivery =
    o.type === 'entrega'
      ? `🛵 Entrega (taxa de ${BRL(o.deliveryFeeCents)})\n🏠 ${o.street}, ${o.number} — ${o.bairro}, Capivari\n(Previsão de entrega: entre 40 e 50 minutos)`
      : `Retirada no local\n(Previsão para retirada: entre 40 e 50 minutos)`
  const payment =
    o.payment === 'pix' ? 'Pix' : o.payment === 'cartao' ? 'Cartão' : 'Dinheiro'
  const header =
    o.status === 'preparando'
      ? `Oba! Seu pedido nº ${o.id} está *EM PRODUÇÃO!* 🥳`
      : o.status === 'pronto'
        ? o.type === 'entrega'
          ? `Acabou a espera! Seu pedido nº ${o.id} *saiu para entrega!* 🛵`
          : `Acabou a espera! Seu pedido nº ${o.id} está te esperando *para retirada!*`
        : o.status === 'entregue'
          ? `Pedido nº ${o.id} *entregue!* Obrigado pela preferência! 😋`
          : o.status === 'cancelado'
            ? `Seu pedido nº ${o.id} foi *cancelado*. Qualquer dúvida é só chamar!`
            : `Já recebemos seu pedido e ele está *em análise!*\n\nPedido nº ${o.id}\n\nItens:\n${items}\n\n💳 ${payment}\n\n${delivery}\n\nTotal: *${BRL(o.totalCents)}*\n\nObrigado pela preferência, se precisar de algo é só chamar! 😋`
  if (o.status === 'novo') return header
  return `${header}\n\nPedido nº ${o.id} — ${TRAILER.name}`
}

export function whatsappLink(o: Order): string {
  const phone = o.phone.replace(/\D/g, '')
  const to = phone.length >= 10 ? `55${phone.replace(/^55/, '')}` : TRAILER.whatsapp
  return `https://wa.me/${to}?text=${encodeURIComponent(whatsappStatusMessage(o))}`
}

export function whatsappOrderLink(o: Order): string {
  const msg = `Olá! Pedido nº ${o.id} — ${TRAILER.name}\n\n${o.items.map((i) => `• ${i.qty}x ${i.name}${i.observation ? ` (${i.observation})` : ''}`).join('\n')}\n\n${o.type === 'entrega' ? `Entrega: ${o.street}, ${o.number} — ${o.bairro}` : 'Retirada no local'}\nTotal: ${BRL(o.totalCents)}`
  return `https://wa.me/${TRAILER.whatsapp}?text=${encodeURIComponent(msg)}`
}
