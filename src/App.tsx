import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BRL, CATEGORY_LABELS, DEFAULT_ZONES, MENU, TRAILER, type DeliveryZone, type MenuItem } from './data/menu'
import { createOrder, getZones, listOrders, saveZones, trackOrder, updateOrderStatus, zoneForBairro } from './lib/store'
import { hasSupabase } from './lib/supabase'
import { nextStatus, STATUS_LABELS, STATUS_STEPS, type CartItem, type Order, type OrderStatus } from './lib/types'
import { beep, connectBluetoothPrinter, printReceiptInBrowser, printViaBluetooth, type BtPrinter, type PaperWidth } from './lib/print'
import { whatsappLink, whatsappOrderLink, whatsappStatusMessage } from './lib/whatsapp'

type View = 'menu' | 'checkout' | 'tracking' | 'owner'

const OWNER_PASSWORD = (import.meta.env.VITE_OWNER_PASSWORD as string | undefined) || 'change-me'
const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '5519989994405'
void WHATSAPP_NUMBER

const LS_CART = 'trp_cart_v1'
const LS_LAST = 'trp_last_order_v1'

function loadCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem(LS_CART) ?? '[]') as CartItem[] } catch { return [] }
}

export default function App() {
  const [view, setView] = useState<View>('menu')
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [owner, setOwner] = useState(() => sessionStorage.getItem('trp_owner') === '1')
  const [pw, setPw] = useState('')
  const [pwError, setPwError] = useState('')
  const [showCart, setShowCart] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const justAddedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [lastOrder, setLastOrder] = useState<Order | null>(() => {
    try { return JSON.parse(localStorage.getItem(LS_LAST) ?? 'null') as Order | null } catch { return null }
  })
  const [tracked, setTracked] = useState<{ id: number; status: OrderStatus; items: CartItem[]; totalCents: number; type: 'entrega' | 'retirada'; createdAt: string } | null>(null)

  useEffect(() => { localStorage.setItem(LS_CART, JSON.stringify(cart)) }, [cart])
  const cartTotal = useMemo(() => cart.reduce((n, i) => n + i.priceCents * i.qty, 0), [cart])
  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.qty, 0), [cart])

  const addItem = (item: MenuItem) => {
    setJustAdded(item.id)
    if (justAddedTimer.current) clearTimeout(justAddedTimer.current)
    justAddedTimer.current = setTimeout(() => setJustAdded(null), 1200)
    setCart((c) => {
      const found = c.find((x) => x.itemId === item.id && !x.observation)
      if (found) return c.map((x) => (x === found ? { ...x, qty: x.qty + 1 } : x))
      return [...c, { itemId: item.id, name: item.name, priceCents: item.priceCents, qty: 1, observation: '' }]
    })
  }
  const setQty = (itemId: string, delta: number) =>
    setCart((c) => c.map((x) => (x.itemId === itemId ? { ...x, qty: Math.max(0, x.qty + delta) } : x)).filter((x) => x.qty > 0))
  const setObs = (itemId: string, obs: string) =>
    setCart((c) => c.map((x) => (x.itemId === itemId ? { ...x, observation: obs } : x)))

  const loginOwner = () => {
    if (pw === OWNER_PASSWORD) {
      sessionStorage.setItem('trp_owner', '1')
      setOwner(true)
      setPwError('')
      setView('owner')
    } else setPwError('Senha incorreta. Tente de novo.')
  }
  const logoutOwner = () => { sessionStorage.removeItem('trp_owner'); setOwner(false); setView('menu') }

  return (
    <div>
      <header className="topbar">
        <div>
          <div className="logo">TRAILER <span>REI DA PIZZA</span></div>
          <div className="addr">{TRAILER.address} · {TRAILER.whatsappDisplay}</div>
        </div>
        <button className="cartbtn" onClick={() => setShowCart(true)}>Sacola ({cartCount}) · {BRL(cartTotal)}</button>
      </header>

      {view === 'menu' && (
        <>
          <div className="hero">
            <h1>Qualidade e sabor <em>encontra aqui</em> no Rei da Pizza</h1>
            <p>Entregas e retiradas · Pagamento na entrega ou na retirada: Pix, cartão ou dinheiro.</p>
            <div className="chips">
              <span className="chip">Pizza R$ 46 + Refri 2L grátis</span>
              <span className="chip alt">Frete a partir de R$ 6</span>
              <span className="chip alt">Peça em 1 minuto</span>
            </div>
            <br /><a className="cta" href="#cat-combos">Ver cardápio ↓</a>
            <br /><span className="badge">Combos a partir de R$ 55,00</span>
          </div>
          <nav className="catnav" aria-label="Categorias do cardápio">
            {(Object.keys(CATEGORY_LABELS) as (keyof typeof CATEGORY_LABELS)[]).map((cat) => (
              <a key={cat} href={`#cat-${cat}`}>{CATEGORY_LABELS[cat]}</a>
            ))}
          </nav>
          <div className="wrap">
            <div className="notice">
              <strong>Acompanhar pedido:</strong> depois de pedir, toque em “Acompanhar pedido” abaixo e informe o número do pedido e o telefone. O status atualiza sozinho.
              <br /><button className="btn ghost" onClick={() => setView('tracking')}>Acompanhar pedido</button>
            </div>
            {(Object.keys(CATEGORY_LABELS) as (keyof typeof CATEGORY_LABELS)[]).map((cat) => (
              <section key={cat} id={`cat-${cat}`} className="menu-cat">
                <h2 className="cat">{CATEGORY_LABELS[cat]}</h2>
                <div className="grid">
                  {MENU.filter((m) => m.category === cat).map((item) => {
                    const inCart = cart.find((x) => x.itemId === item.id)
                    return (
                      <article className={`card ${justAdded === item.id ? 'added' : ''}`} key={item.id}>
                        <img src={item.image} alt={`Foto de ${item.name}`} loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                        <div className="body">
                          <h3>{item.name}</h3>
                          <p>{item.description}</p>
                          {item.flavourHint && <p><strong>{item.flavourHint}</strong></p>}
                          <div className="price">{BRL(item.priceCents)}</div>
                          {inCart ? (
                            <div className="qtyrow">
                              <button aria-label="Remover" onClick={() => setQty(item.id, -1)}>−</button>
                              <strong>{inCart.qty}</strong>
                              <button aria-label="Adicionar" onClick={() => setQty(item.id, 1)}>+</button>
                            </div>
                          ) : (
                            <button className={`addbtn ${justAdded === item.id ? 'added' : ''}`} onClick={() => addItem(item)}>{justAdded === item.id ? 'Adicionado ✓' : 'Adicionar'}</button>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      {view === 'checkout' && (
        <Checkout
          cart={cart} setObs={setObs} setQty={setQty}
          onDone={(o) => { setLastOrder(o); localStorage.setItem(LS_LAST, JSON.stringify(o)); setCart([]); setView('tracking'); setTracked({ id: o.id, status: o.status, items: o.items, totalCents: o.totalCents, type: o.type, createdAt: o.createdAt }) }}
          onBack={() => setView('menu')}
        />
      )}

      {view === 'tracking' && (
        <Tracking tracked={tracked} setTracked={setTracked} lastOrder={lastOrder} onBack={() => setView('menu')} />
      )}

      {view === 'owner' && !owner && (
        <div className="wrap" style={{ maxWidth: 420 }}>
          <h2>Área do dono</h2>
          <p>Digite a senha para abrir o painel da cozinha e o gerenciamento.</p>
          <label>Senha</label>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loginOwner()} placeholder="Senha da área do dono" />
          {pwError && <p style={{ color: 'red' }}>{pwError}</p>}
          <button className="btn" onClick={loginOwner}>Entrar</button>
          <button className="btn ghost" onClick={() => setView('menu')}>Voltar ao cardápio</button>
        </div>
      )}

      {view === 'owner' && owner && <Kitchen onLogout={logoutOwner} />}

      {view === 'menu' && cartCount > 0 && !showCart && (
        <button className="floating-cart" onClick={() => setShowCart(true)}>
          <span><span className="count">{cartCount}</span> Ver sacola</span>
          <span className="total">{BRL(cartTotal)}</span>
        </button>
      )}

      <footer className="footer">
        <p>{TRAILER.name} · {TRAILER.address}<br />Toda honra e glória a Deus</p>
        <button onClick={() => setView('owner')}>Área do dono</button>
      </footer>

      {showCart && (
        <div className="modal" onClick={() => setShowCart(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Sacola</h2>
            {cart.length === 0 ? <p>Sua sacola está vazia.</p> : (
              <>
                {cart.map((i) => (
                  <div key={i.itemId} style={{ marginBottom: 12 }}>
                    <strong>{i.qty}x {i.name}</strong> — {BRL(i.priceCents * i.qty)}
                    <div className="qtyrow" style={{ marginTop: 6 }}>
                      <button onClick={() => setQty(i.itemId, -1)}>−</button><strong>{i.qty}</strong><button onClick={() => setQty(i.itemId, 1)}>+</button>
                    </div>
                    <label>Observação / sabores</label>
                    <input value={i.observation} onChange={(e) => setObs(i.itemId, e.target.value)} placeholder="Ex.: 1 Americana, 1 Calabresa" />
                  </div>
                ))}
                <p><strong>Total: {BRL(cartTotal)}</strong></p>
                <button className="btn" onClick={() => { setShowCart(false); setView('checkout') }}>Finalizar pedido</button>
              </>
            )}
            <button className="btn ghost" onClick={() => setShowCart(false)}>Continuar pedindo</button>
          </div>
        </div>
      )}

      <div id="receipt-print-area" aria-hidden="true" />
    </div>
  )
}

// ---------------- Checkout ----------------
function Checkout({ cart, setObs, setQty, onDone, onBack }: {
  cart: CartItem[]
  setObs: (id: string, v: string) => void
  setQty: (id: string, d: number) => void
  onDone: (o: Order) => void
  onBack: () => void
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [type, setType] = useState<'entrega' | 'retirada'>('retirada')
  const [street, setStreet] = useState('')
  const [number, setNumber] = useState('')
  const [bairro, setBairro] = useState('')
  const [payment, setPayment] = useState<'pix' | 'cartao' | 'dinheiro'>('pix')
  const [changeFor, setChangeFor] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const zones = useMemo(() => getZones(), [])
  const allBairros = useMemo(() => zones.flatMap((z) => z.bairros.map((b) => ({ bairro: b, zone: z }))), [zones])
  const zone = zoneForBairro(bairro)
  const subtotal = cart.reduce((n, i) => n + i.priceCents * i.qty, 0)
  const fee = type === 'entrega' && zone ? zone.feeCents : 0
  const total = subtotal + fee
  const changeCents = changeFor ? Math.round(parseFloat(changeFor.replace(',', '.')) * 100) : null

  const submit = async () => {
    setError('')
    if (!name.trim() || !phone.trim()) return setError('Informe nome e telefone.')
    if (cart.length === 0) return setError('Sua sacola está vazia.')
    if (type === 'entrega') {
      if (!street.trim() || !number.trim() || !bairro) return setError('Informe rua, número e bairro para a entrega.')
      if (!zone) return setError('Bairro fora da área de entrega — a taxa será combinada com o trailer no WhatsApp.')
    }
    if (payment === 'dinheiro' && changeCents != null && changeCents < total) return setError('O troco precisa ser maior que o total.')
    setSending(true)
    try {
      const order = await createOrder({
        customerName: name.trim(), phone: phone.trim(), type, street, number, bairro,
        deliveryFeeCents: fee, deliveryZone: zone ? `${zone.label} — ${bairro}` : '',
        payment, changeForCents: payment === 'dinheiro' ? changeCents : null,
        items: cart, subtotalCents: subtotal, totalCents: total,
      })
      onDone(order)
    } catch (e) {
      setError(`Não consegui enviar o pedido: ${e instanceof Error ? e.message : 'erro desconhecido'}`)
    } finally { setSending(false) }
  }

  return (
    <div className="wrap" style={{ maxWidth: 560 }}>
      <h2>Finalizar pedido</h2>
      <div className="notice">Pagamento na entrega ou na retirada. Nada é cobrado pelo site — Pix e cartão são recebidos na hora.</div>
      {cart.map((i) => (
        <div key={i.itemId} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: '1px solid #eee' }}>
          <span>{i.qty}x {i.name}{i.observation ? ` (${i.observation})` : ''}</span>
          <span>{BRL(i.priceCents * i.qty)}</span>
        </div>
      ))}
      <p>Subtotal: {BRL(subtotal)}{fee ? <><br />Frete ({zone?.label}): {BRL(fee)}</> : null}<br /><strong>Total: {BRL(total)}</strong></p>
      <label>Seu nome</label><input value={name} onChange={(e) => setName(e.target.value)} />
      <label>Telefone (WhatsApp)</label><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(19) 9 9999-9999" />
      <label>Entrega ou retirada?</label>
      <select value={type} onChange={(e) => setType(e.target.value as 'entrega' | 'retirada')}>
        <option value="retirada">Retirada no local — {TRAILER.address}</option>
        <option value="entrega">Entrega</option>
      </select>
      {type === 'entrega' && (
        <>
          <label>Rua</label><input value={street} onChange={(e) => setStreet(e.target.value)} />
          <label>Número</label><input value={number} onChange={(e) => setNumber(e.target.value)} />
          <label>Bairro de entrega</label>
          <select value={bairro} onChange={(e) => setBairro(e.target.value)}>
            <option value="">Escolha o bairro…</option>
            {allBairros.map(({ bairro: b, zone: z }) => <option key={b} value={b}>{b} — {BRL(z.feeCents)}{z.example ? ' (exemplo)' : ''}</option>)}
            <option value="Outro">Outro bairro (taxa a combinar)</option>
          </select>
          {zone && <p>Frete {zone.label} ({zone.maxKm ? `até ${zone.maxKm} km` : 'acima de 5 km'}): {BRL(zone.feeCents)}{zone.example ? ' — valor de exemplo, confirme com o trailer.' : ''}</p>}
        </>
      )}
      <label>Pagamento na entrega/retirada</label>
      <select value={payment} onChange={(e) => setPayment(e.target.value as 'pix' | 'cartao' | 'dinheiro')}>
        <option value="pix">Pix (na hora)</option>
        <option value="cartao">Cartão de crédito/débito (na hora)</option>
        <option value="dinheiro">Dinheiro (na hora)</option>
      </select>
      {payment === 'dinheiro' && (
        <><label>Troco para quanto? (R$)</label><input value={changeFor} onChange={(e) => setChangeFor(e.target.value)} placeholder="Ex.: 100" inputMode="decimal" /></>
      )}
      <label>Observações do pedido</label>
      <textarea value={cart[0]?.observation ?? ''} onChange={(e) => cart[0] && setObs(cart[0].itemId, e.target.value)} placeholder="Sabores dos combos, sem cebola, etc." rows={2} />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button className="btn" disabled={sending} onClick={submit}>{sending ? 'Enviando…' : `Confirmar pedido — ${BRL(total)}`}</button>
      <button className="btn ghost" onClick={onBack}>Voltar ao cardápio</button>
    </div>
  )
}

// ---------------- Tracking ----------------
function Tracking({ tracked, setTracked, lastOrder, onBack }: {
  tracked: { id: number; status: OrderStatus; items: CartItem[]; totalCents: number; type: 'entrega' | 'retirada'; createdAt: string } | null
  setTracked: (t: typeof tracked) => void
  lastOrder: Order | null
  onBack: () => void
}) {
  const [num, setNum] = useState(lastOrder ? String(lastOrder.id) : '')
  const [phone, setPhone] = useState(lastOrder ? lastOrder.phone : '')
  const [error, setError] = useState('')
  const [waOpen, setWaOpen] = useState(false)

  const search = useCallback(async (id: number, ph: string) => {
    const t = await trackOrder(id, ph)
    if (!t) { setError('Pedido não encontrado. Confira o número e o telefone usados no pedido.'); return }
    setError(''); setTracked(t)
  }, [setTracked])

  useEffect(() => {
    if (tracked) {
      const timer = setInterval(() => { search(tracked.id, phone).catch(() => undefined) }, 5000)
      return () => clearInterval(timer)
    }
  }, [tracked, phone, search])

  const stepIdx = tracked ? STATUS_STEPS.indexOf(tracked.status) : -1
  return (
    <div className="wrap" style={{ maxWidth: 560 }}>
      <h2>Acompanhar pedido</h2>
      <label>Número do pedido</label><input value={num} onChange={(e) => setNum(e.target.value)} inputMode="numeric" />
      <label>Telefone usado no pedido</label><input value={phone} onChange={(e) => setPhone(e.target.value)} />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button className="btn" onClick={() => { const id = parseInt(num, 10); if (id) search(id, phone) }}>Buscar pedido</button>
      {tracked && (
        <>
          <h3>Pedido nº {tracked.id} — {STATUS_LABELS[tracked.status]}</h3>
          <div className="timeline">
            {STATUS_STEPS.map((s, i) => (
              <div key={s} className={`step ${tracked.status === 'cancelado' ? '' : i <= stepIdx ? 'done' : ''}`}>{STATUS_LABELS[s]}</div>
            ))}
          </div>
          {tracked.status === 'cancelado' && <p>Pedido cancelado.</p>}
          <p>{tracked.type === 'entrega' ? 'Entrega' : 'Retirada no local'} · Total {BRL(tracked.totalCents)}</p>
          {tracked.items.map((i) => <p key={i.itemId}>{i.qty}x {i.name}</p>)}
          <button className="btn green" onClick={() => setWaOpen(true)}>Acompanhar pedido no WhatsApp</button>
          {waOpen && lastOrder && (
            <p><a href={whatsappOrderLink(lastOrder)} target="_blank" rel="noreferrer">Abrir WhatsApp do trailer ({TRAILER.whatsappDisplay}) com o pedido nº {lastOrder.id}</a></p>
          )}
          <p style={{ color: '#666', fontSize: 13 }}>O status atualiza sozinho a cada 5 segundos. Só mostramos status, itens e total — nunca nome, telefone ou endereço de outros pedidos.</p>
        </>
      )}
      <button className="btn ghost" onClick={onBack}>Voltar ao cardápio</button>
    </div>
  )
}

// ---------------- Kitchen / Owner panel ----------------
function Kitchen({ onLogout }: { onLogout: () => void }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [autoPrint, setAutoPrint] = useState(true)
  const [paper, setPaper] = useState<PaperWidth>(80)
  const [bt, setBt] = useState<BtPrinter | null>(null)
  const [btError, setBtError] = useState('')
  const [tab, setTab] = useState<'orders' | 'manage'>('orders')
  const [zones, setZonesState] = useState<DeliveryZone[]>(getZones)
  const [waOrder, setWaOrder] = useState<Order | null>(null)
  const printedRef = useRef<Set<number>>(new Set())
  const seenRef = useRef<Set<number>>(new Set())

  const refresh = useCallback(async () => {
    const list = await listOrders()
    setOrders(list)
    const fresh = list.filter((o) => o.status === 'novo' && !seenRef.current.has(o.id))
    if (fresh.length) {
      beep()
      fresh.forEach((o) => seenRef.current.add(o.id))
      if (autoPrint) {
        for (const o of fresh) {
          if (printedRef.current.has(o.id)) continue
          printedRef.current.add(o.id)
          try {
            if (bt) await printViaBluetooth(bt, o, paper)
            else printReceiptInBrowser(o)
          } catch { printReceiptInBrowser(o) }
        }
      }
    }
  }, [autoPrint, bt, paper])

  useEffect(() => {
    refresh()
    const t = setInterval(refresh, 4000)
    const onChange = () => refresh()
    window.addEventListener('trp-orders-changed', onChange)
    return () => { clearInterval(t); window.removeEventListener('trp-orders-changed', onChange) }
  }, [refresh])

  const advance = async (o: Order) => {
    const next = nextStatus(o.status)
    if (!next) return
    await updateOrderStatus(o.id, next)
    const updated = { ...o, status: next }
    setWaOrder(updated)
    await refresh()
  }
  const reprint = async (o: Order) => {
    try { if (bt) await printViaBluetooth(bt, o, paper); else printReceiptInBrowser(o) }
    catch { printReceiptInBrowser(o) }
  }
  const connectBt = async () => {
    setBtError('')
    try { setBt(await connectBluetoothPrinter()) }
    catch (e) { setBtError(e instanceof Error ? e.message : 'Não consegui conectar.') }
  }
  const testPrint = async () => {
    if (!bt) return
    const sample: Order = { id: 0, token: 'teste', customerName: 'TESTE', phone: '', type: 'retirada', street: '', number: '', bairro: '', deliveryFeeCents: 0, deliveryZone: '', payment: 'pix', changeForCents: null, items: [{ itemId: 'x', name: 'Teste de impressão', priceCents: 0, qty: 1, observation: '' }], subtotalCents: 0, totalCents: 0, status: 'novo', createdAt: new Date().toISOString() }
    try { await printViaBluetooth(bt, sample, paper) } catch (e) { setBtError(e instanceof Error ? e.message : 'Falha no teste.') }
  }
  const updateZone = (id: string, patch: Partial<DeliveryZone>) => {
    const next = zones.map((z) => (z.id === id ? { ...z, ...patch, example: false } : z))
    setZonesState(next); saveZones(next)
  }

  return (
    <div className="wrap">
      <h2>Painel da cozinha</h2>
      <p style={{ color: '#666', fontSize: 13 }}>
        {hasSupabase ? 'Conectado ao Supabase — pedidos sincronizam entre aparelhos.' : 'Modo local: pedidos ficam salvos neste navegador. Para sincronizar entre aparelhos, configure o Supabase (veja o README).'}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn small" onClick={() => setTab('orders')}>Pedidos</button>
        <button className="btn small ghost" onClick={() => setTab('manage')}>Gerenciar</button>
        <button className="btn small ghost" onClick={onLogout}>Sair</button>
      </div>

      <div className="ordercard" style={{ marginTop: 12 }}>
        <h3>Impressão automática</h3>
        <label><input type="checkbox" checked={autoPrint} onChange={(e) => setAutoPrint(e.target.checked)} /> Ligada — todo pedido novo imprime sozinho</label>
        <p style={{ fontSize: 13 }}>Sem Bluetooth conectada, o cupom sai na impressora padrão deste aparelho. Com Bluetooth, sai direto na térmica, sem janela de impressão. Mantenha esta tela aberta no trailer.</p>
        <label>Papel da térmica</label>
        <select value={paper} onChange={(e) => setPaper(Number(e.target.value) as PaperWidth)}>
          <option value={80}>80mm</option>
          <option value={58}>58mm</option>
        </select>
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <button className="btn small" onClick={connectBt}>{bt ? `Impressora conectada: ${bt.device.name ?? 'térmica'}` : 'Conectar impressora Bluetooth'}</button>
          {bt && <button className="btn small ghost" onClick={testPrint}>Imprimir teste</button>}
        </div>
        {btError && <p style={{ color: 'red' }}>{btError}</p>}
        <p style={{ fontSize: 12, color: '#666' }}>Bluetooth direto funciona no Chrome do Android ou do computador. No iPhone, use a impressora padrão do aparelho.</p>
      </div>

      {tab === 'orders' && (
        <>
          <h3>Pedidos ({orders.length})</h3>
          {orders.length === 0 && <p>Nenhum pedido ainda.</p>}
          {orders.map((o) => (
            <div className="ordercard" key={o.id}>
              <h3>Pedido nº {o.id} <span className={`tag ${o.status === 'novo' ? 'new' : ''}`}>{STATUS_LABELS[o.status]}</span></h3>
              <p>{o.customerName} · {o.phone}<br />{o.type === 'entrega' ? `Entrega: ${o.street}, ${o.number} — ${o.bairro}` : 'Retirada no local'}<br />
              Pagamento: {o.payment === 'pix' ? 'Pix' : o.payment === 'cartao' ? 'Cartão' : 'Dinheiro'} (na entrega/retirada){o.payment === 'dinheiro' && o.changeForCents ? ` · Troco para ${BRL(o.changeForCents)}` : ''}</p>
              {o.items.map((i) => <p key={i.itemId}>{i.qty}x {i.name}{i.observation ? ` (${i.observation})` : ''}</p>)}
              <p>Subtotal {BRL(o.subtotalCents)}{o.deliveryFeeCents ? ` · Frete ${BRL(o.deliveryFeeCents)}` : ''} · <strong>Total {BRL(o.totalCents)}</strong></p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {nextStatus(o.status) && <button className="btn small" onClick={() => advance(o)}>Avançar: {STATUS_LABELS[nextStatus(o.status)!]}</button>}
                <button className="btn small ghost" onClick={() => reprint(o)}>Reimprimir</button>
                <button className="btn small green" onClick={() => setWaOrder(o)}>Avisar no WhatsApp</button>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'manage' && (
        <>
          <h3>Gerenciar — Taxas de entrega</h3>
          <p style={{ fontSize: 13 }}>Perto: até ~2 km do trailer. Médio: 2 a 5 km. Longe: acima de 5 km. Taxas marcadas como exemplo devem ser confirmadas pelo dono.</p>
          {zones.map((z) => (
            <div className="ordercard" key={z.id}>
              <h3>{z.label} {z.example && <span className="tag">exemplo</span>}</h3>
              <label>Taxa (R$)</label>
              <input type="number" step="0.5" min={0} value={(z.feeCents / 100).toFixed(2)} onChange={(e) => updateZone(z.id, { feeCents: Math.round(parseFloat(e.target.value || '0') * 100) })} />
              <label>Bairros (um por linha)</label>
              <textarea rows={3} value={z.bairros.join('\n')} onChange={(e) => updateZone(z.id, { bairros: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })} />
            </div>
          ))}
          <h3>Cardápio</h3>
          <p style={{ fontSize: 13 }}>O cardápio tem exatamente 40 itens dos panfletos. Para mudar preço ou item, edite <code>src/data/menu.ts</code> e publique de novo. Não invente itens fora dos panfletos.</p>
          <p>Itens: {MENU.length} · Zonas: {zones.map((z) => `${z.label} ${BRL(z.feeCents)}`).join(' · ')}</p>
        </>
      )}

      {waOrder && (
        <div className="modal" onClick={() => setWaOrder(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h3>Avisar o cliente no WhatsApp</h3>
            <p style={{ fontSize: 13 }}>Abre o WhatsApp com a mensagem pronta. É só apertar enviar — o envio 100% automático, sem toque, exigiria a API oficial paga do WhatsApp.</p>
            <pre className="wa">{whatsappStatusMessage(waOrder)}</pre>
            <a href={whatsappLink(waOrder)} target="_blank" rel="noreferrer"><button className="btn green">Enviar no WhatsApp</button></a>
            <button className="btn ghost" onClick={() => setWaOrder(null)}>Agora não</button>
          </div>
        </div>
      )}
    </div>
  )
}
