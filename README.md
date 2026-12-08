# Trailer Rei da Pizza — site de pedidos (Vercel)

Site completo de pedidos do Trailer Rei da Pizza, Capivari - SP
(Rua Santa Catarina, São Marcos). Cardápio exato dos panfletos: **40 itens**
— 17 combos/promoções, 10 pizzas a R$ 46 com Xereta 2L grátis, 7 pastéis,
Batata Maluca P/M/G e Caldo de Cana. Nada inventado, sem montador meio a meio.

WhatsApp do trailer: (19) 98999-4405 · Entrega e retirada · Pagamento na
entrega/retirada: Pix, cartão ou dinheiro (com troco).

## O que o site faz

- Cardápio estilo iFood (vermelho `#EA1D2C`, fundo branco), fotos geradas
  por sabor/tipo, carrinho e checkout com nome, telefone, entrega/retirada,
  endereço + bairro, pagamento e troco.
- Frete por bairro em 3 zonas do trailer: Perto até ~2 km **R$ 6,00**
  (São Marcos e Centro já cadastrados), Médio 2–5 km R$ 8,00 (exemplo),
  Longe acima de 5 km R$ 12,00 (exemplo). Editável na área do dono.
- Acompanhamento do pedido por número + telefone: Novo → Preparando →
  Pronto → Entregue, atualizando a cada 5 s. Só mostra status, itens e
  total — nunca nome, telefone ou endereço.
- Área do dono escondida no rodapé, com senha. **A senha vem da variável
  de ambiente `VITE_OWNER_PASSWORD`** (padrão `change-me` se não definida).
  **Nunca deixe `change-me` no ar — troque antes de publicar.**
- Painel da cozinha: lista pedidos, avança status, bipe em pedido novo,
  impressão automática do cupom 80 mm, reimpressão por pedido, impressão
  térmica Bluetooth direta (Web Bluetooth ESC/POS, Chrome no Android ou
  no computador, papel 58/80 mm, botão de teste) e, sem Bluetooth, cupom
  na impressora padrão do aparelho. O cliente **não** vê botão de imprimir.
- Avisar no WhatsApp: ao mudar o status, o painel monta a mensagem pronta
  estilo Anota AI (recebido, em produção, pronto para retirada/entrega) e
  abre o WhatsApp do cliente com o texto preenchido — é 1 toque, não envio
  automático. O envio 100% automático exigiria a API oficial paga do WhatsApp.

## Limites honestos

- **Sem Supabase, o site é local:** pedidos ficam no navegador
  (localStorage). Cozinha e cliente precisam estar no mesmo aparelho/
  navegador para o pedido aparecer no painel. Para sincronizar entre
  aparelhos, configure o Supabase (abaixo) — é grátis no começo.
- Bluetooth direto não funciona no iPhone (o iOS não expõe Web Bluetooth).
  Use Chrome no Android ou no computador, ou a impressora padrão.
- Fotos: 16 fotos geradas, uma por sabor/tipo (ex.: as 3 pizzas de frango
  compartilham a foto de frango com catupiry). Combos usam a foto do item
  principal. Não são recortes dos panfletos.

## Publicar na Vercel — 5 passos

### 1. Suba o código para o GitHub
```bash
cd trailer-rei-da-pizza-vercel
git init && git add . && git commit -m "Trailer Rei da Pizza"
# crie um repositório vazio no GitHub e:
git remote add origin https://github.com/SEU-USUARIO/trailer-rei-da-pizza.git
git push -u origin main
```

### 2. Importe na Vercel
- Em [vercel.com](https://vercel.com) → **Add New → Project** → importe o
  repositório. O projeto já tem `vercel.json` (framework Vite,
  `npm run build`, saída `dist`). Clique em **Deploy**.

### 3. Configure as variáveis de ambiente
Em Vercel → Project → **Settings → Environment Variables**:
| Variável | Valor |
|---|---|
| `VITE_OWNER_PASSWORD` | uma senha forte, só do dono (obrigatório trocar) |
| `VITE_WHATSAPP_NUMBER` | `5519989994405` |
| `VITE_SUPABASE_URL` | (opcional, ver passo 4) |
| `VITE_SUPABASE_ANON_KEY` | (opcional, ver passo 4) |

Depois de mudar variáveis, faça **Redeploy**.

### 4. (Recomendado) Ative o Supabase para sincronizar pedidos
1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode o arquivo `supabase/schema.sql` deste repositório.
3. Copie **Project URL** e **anon key** (Settings → API) para as variáveis
   do passo 3 e faça redeploy.

### 5. Teste antes de entregar
- Peça uma pizza R$ 46 em São Marcos: total deve ser **R$ 52,00**
  (R$ 46 + frete R$ 6).
- Peça em dinheiro com troco para R$ 100 e confira o troco no cupom.
- Na área do dono, avance o status e confira o “Avisar no WhatsApp”.
- Conecte a impressora Bluetooth no Chrome (Android/PC) e faça o
  teste de impressão. Deixe o painel aberto no trailer.
- O endereço grátis fica `https://SEU-PROJETO.vercel.app`. Um domínio
  `.com.br` (cerca de R$ 40/ano no Registro.br) é opcional: compre e
  aponte em Vercel → Settings → Domains.

## Rodar localmente

```bash
npm install
cp .env.example .env   # preencha VITE_OWNER_PASSWORD
npm run dev            # http://localhost:5173
npm run build          # testa a build de produção
```

## Arquivos

- `src/data/menu.ts` — os 40 itens, preços e fretes (fonte da verdade)
- `src/lib/store.ts` — pedidos (Supabase ou localStorage) e frete
- `src/lib/print.ts` — cupom 80 mm e Bluetooth ESC/POS
- `src/lib/whatsapp.ts` — mensagens de status estilo Anota AI
- `src/App.tsx` — cardápio, checkout, acompanhamento e painel da cozinha
- `supabase/schema.sql` — tabela `orders`
- `public/images/` — 16 fotos geradas por sabor/tipo
