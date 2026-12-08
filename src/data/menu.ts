export type Category = 'combos' | 'pizzas' | 'pasteis' | 'batata' | 'caldo'

export interface MenuItem {
  id: string
  name: string
  priceCents: number
  category: Category
  description: string
  image: string
  /** flavours the customer picks in the observation field (combos) */
  flavourHint?: string
}

export const CATEGORY_LABELS: Record<Category, string> = {
  combos: 'Promoções e Combos',
  pizzas: 'Pizzas',
  pasteis: 'Pastéis',
  batata: 'Batata Maluca',
  caldo: 'Caldo de Cana',
}

// Source: the 10 flyers sent by the owner. Exactly 40 items — nothing added.
// Pizzas are R$ 46,00 each and come with a free 2L Xereta soft drink.
// Combo flavours (promoção): Frango com Catupiry ou Cheddar, Mista, Calabresa,
// Três Queijos. Pastel promo flavours: Frango, Frango com Catupiry, Misto,
// Três Queijos, Queijo.
export const MENU: MenuItem[] = [
  // ---- Promoções e Combos (17) ----
  { id: 'promo-pizza-refri', name: 'Pizza + Refri Xereta 2L Grátis', priceCents: 4600, category: 'combos', description: 'Qualquer pizza salgada R$ 46,00 com um refri Xereta 2 litros grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-rei.jpg', flavourHint: 'Sabores da promoção: Frango com Catupiry ou Cheddar, Mista, Calabresa, Três Queijos' },
  { id: 'combo-2-pizzas', name: '2 Pizzas Salgadas', priceCents: 6000, category: 'combos', description: '2 pizzas salgadas à sua escolha.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-calabresa.jpg', flavourHint: 'Informe os 2 sabores na observação' },
  { id: 'combo-3-pizzas', name: '3 Pizzas Salgadas', priceCents: 9000, category: 'combos', description: '3 pizzas salgadas à sua escolha.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-tres-queijos.jpg', flavourHint: 'Informe os 3 sabores na observação' },
  { id: 'combo-2-pizzas-1-doce', name: '2 Pizzas Salgadas + 1 Doce', priceCents: 9500, category: 'combos', description: '2 pizzas salgadas + 1 pizza doce à sua escolha.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-frango-catupiry.jpg', flavourHint: 'Informe os sabores na observação' },
  { id: 'combo-2-pizzas-caldo-500', name: '2 Pizzas + Caldo de Cana 500ml', priceCents: 6800, category: 'combos', description: '2 pizzas salgadas + 1 garrafa de 500ml de caldo de cana.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-calabresa.jpg', flavourHint: 'Informe os 2 sabores na observação' },
  { id: 'combo-3-pizzas-caldo-1l', name: '3 Pizzas + Caldo de Cana 1L', priceCents: 10600, category: 'combos', description: '3 pizzas salgadas + 1 garrafa de 1 litro de caldo de cana.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-tres-queijos.jpg', flavourHint: 'Informe os 3 sabores na observação' },
  { id: 'combo-2-pizzas-2-acai', name: '2 Pizzas + 2 Açaí 200ml', priceCents: 7400, category: 'combos', description: '2 pizzas salgadas + 2 açaí de 200ml.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-rei.jpg', flavourHint: 'Informe os 2 sabores na observação' },
  { id: 'combo-3-pizzas-3-acai', name: '3 Pizzas + 3 Açaí 200ml', priceCents: 11000, category: 'combos', description: '3 pizzas salgadas + 3 açaí de 200ml.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-tres-queijos.jpg', flavourHint: 'Informe os 3 sabores na observação' },
  { id: 'combo-3-pizzas-batata', name: '3 Pizzas + Batata Cheddar e Bacon', priceCents: 11000, category: 'combos', description: '3 pizzas salgadas + batata frita com cheddar e bacon.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/batata-maluca.jpg', flavourHint: 'Informe os 3 sabores na observação' },
  { id: 'combo-2-pizzas-batata', name: '2 Pizzas + Batata Cheddar e Bacon', priceCents: 8200, category: 'combos', description: '2 pizzas salgadas + porção de batata frita com cheddar e bacon.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/batata-maluca.jpg', flavourHint: 'Informe os 2 sabores na observação' },
  { id: 'combo-3-pizzas-refri', name: '3 Pizzas + Refri Xereta 2L', priceCents: 9800, category: 'combos', description: '3 pizzas salgadas + 1 refri Xereta 2 litros.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-calabresa.jpg', flavourHint: 'Informe os 3 sabores na observação' },
  { id: 'combo-4-pasteis-refri-batata', name: '4 Pastéis + Refri Xereta 2L + Batata', priceCents: 7000, category: 'combos', description: '4 pastéis + 1 refri Xereta 2 litros + batata frita com cheddar e bacon.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-frango-catupiry.jpg', flavourHint: 'Sabores: Frango, Frango com Catupiry, Misto, Três Queijos, Queijo' },
  { id: 'combo-5-pasteis-refri', name: '5 Pastéis + Refri Xereta 2L', priceCents: 5500, category: 'combos', description: '5 pastéis + 1 refri Xereta 2 litros.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-queijo.jpg', flavourHint: 'Sabores: Frango, Frango com Catupiry, Misto, Três Queijos, Queijo' },
  { id: 'combo-4-pasteis-4-acai', name: '4 Pastéis + 4 Açaí 200ml', priceCents: 6500, category: 'combos', description: '4 pastéis + 4 açaí de 200ml.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-carne.jpg', flavourHint: 'Sabores: Frango, Frango com Catupiry, Misto, Três Queijos, Queijo' },
  { id: 'combo-3x-tudo', name: '3x X-Tudo', priceCents: 7000, category: 'combos', description: '3 X-Tudo. Comprando qualquer combo, grátis uma mini porção de batata frita com cheddar e bacon.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/x-tudo.jpg' },
  { id: 'combo-4x-bacon', name: '4x X-Bacon', priceCents: 7000, category: 'combos', description: '4 X-Bacon. Comprando qualquer combo, grátis uma mini porção de batata frita com cheddar e bacon.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/x-tudo.jpg' },
  { id: 'combo-4-dog', name: '4x Dog Especial', priceCents: 7000, category: 'combos', description: '4 Dog Especial. Comprando qualquer combo, grátis uma mini porção de batata frita com cheddar e bacon.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/dog-especial.jpg' },

  // ---- Pizzas (10) — R$ 46,00 each, free Xereta 2L ----
  { id: 'pizza-americana', name: 'Pizza Americana', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, lombo, mussarela, cheddar, presunto, bacon, catupiry, orégano e azeitonas. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-americana.jpg' },
  { id: 'pizza-a-moda', name: 'Pizza A Moda', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, mussarela, bacon, presunto, catupiry, cheddar, calabresa, alho frito, orégano e azeitonas. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-a-moda.jpg' },
  { id: 'pizza-moto-boy', name: 'Pizza Moto Boy', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, mussarela, frango, bacon, calabresa, catupiry, orégano e azeitonas. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-moto-boy.jpg' },
  { id: 'pizza-caipira', name: 'Pizza Caipira', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, frango, mussarela, bacon, calabresa, parmesão, catupiry, orégano e azeitonas. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-caipira.jpg' },
  { id: 'pizza-rei', name: 'Pizza Rei', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, frango, mussarela, catupiry, bacon, calabresa, parmesão, molho, orégano e azeitonas. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-rei.jpg' },
  { id: 'pizza-frango-catupiry', name: 'Pizza Frango com Catupiry', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, frango, mussarela e catupiry. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-frango-catupiry.jpg' },
  { id: 'pizza-frango-cheddar', name: 'Pizza Frango com Cheddar', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, frango, mussarela e cheddar. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-frango-catupiry.jpg' },
  { id: 'pizza-mista', name: 'Pizza Mista', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, mussarela, presunto e queijo. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-calabresa.jpg' },
  { id: 'pizza-calabresa', name: 'Pizza Calabresa', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, mussarela, calabresa e orégano. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-calabresa.jpg' },
  { id: 'pizza-tres-queijos', name: 'Pizza Três Queijos', priceCents: 4600, category: 'pizzas', description: 'Molho de tomate, mussarela e três queijos. + Refri Xereta 2L grátis.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pizza-tres-queijos.jpg' },

  // ---- Pastéis (7) — frito na hora ----
  { id: 'pastel-queijo', name: 'Pastel de Queijo', priceCents: 1000, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, de queijo.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-queijo.jpg' },
  { id: 'pastel-misto', name: 'Pastel Misto', priceCents: 1000, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, misto.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-queijo.jpg' },
  { id: 'pastel-frango-catupiry', name: 'Pastel de Frango com Catupiry', priceCents: 1000, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, de frango com catupiry.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-frango-catupiry.jpg' },
  { id: 'pastel-frango-queijo', name: 'Pastel de Frango com Queijo', priceCents: 1000, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, de frango com queijo.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-frango-catupiry.jpg' },
  { id: 'pastel-carne', name: 'Pastel de Carne', priceCents: 1200, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, de carne.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-carne.jpg' },
  { id: 'pastel-carne-queijo', name: 'Pastel de Carne com Queijo', priceCents: 1200, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, de carne com queijo.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-carne.jpg' },
  { id: 'pastel-carne-catupiry', name: 'Pastel de Carne com Catupiry', priceCents: 1200, category: 'pasteis', description: 'Pastel frito na hora, crocante e sequinho, de carne com catupiry.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/pastel-carne.jpg' },

  // ---- Batata Maluca (3) ----
  { id: 'batata-p', name: 'Batata Maluca P', priceCents: 2600, category: 'batata', description: 'Batata frita com cheddar, bacon e calabresa. Tamanho P.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/batata-maluca.jpg' },
  { id: 'batata-m', name: 'Batata Maluca M', priceCents: 3600, category: 'batata', description: 'Batata frita com cheddar, bacon e calabresa. Tamanho M.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/batata-maluca.jpg' },
  { id: 'batata-g', name: 'Batata Maluca G', priceCents: 4600, category: 'batata', description: 'Batata frita com cheddar, bacon e calabresa. Tamanho G.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/batata-maluca.jpg' },

  // ---- Caldo de Cana (3) ----
  { id: 'caldo-copo', name: 'Caldo de Cana — Copo 500ml', priceCents: 800, category: 'caldo', description: 'Caldo de cana gelado, 100% natural. Copo de 500ml.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/caldo-cana.jpg' },
  { id: 'caldo-garrafinha', name: 'Caldo de Cana — Garrafinha 500ml', priceCents: 1000, category: 'caldo', description: 'Caldo de cana gelado, 100% natural. Garrafinha de 500ml.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/caldo-cana.jpg' },
  { id: 'caldo-garrafa', name: 'Caldo de Cana — Garrafa 1 Litro', priceCents: 1800, category: 'caldo', description: 'Caldo de cana gelado, 100% natural. Garrafa de 1 litro.', image: 'https://raw.githubusercontent.com/br7non/trailer-rei-da-pizza/main/public/images/caldo-cana.jpg' },
]

export const TRAILER = {
  name: 'Trailer Rei da Pizza',
  whatsapp: '5519989994405',
  whatsappDisplay: '(19) 98999-4405',
  address: 'Rua Santa Catarina, São Marcos, Capivari - SP',
  slogan: 'Qualidade e sabor encontra aqui no Rei da Pizza',
}

export interface DeliveryZone {
  id: string
  label: string
  maxKm: number | null
  feeCents: number
  example: boolean
  bairros: string[]
}

export const DEFAULT_ZONES: DeliveryZone[] = [
  { id: 'perto', label: 'Perto', maxKm: 2, feeCents: 600, example: false, bairros: ['São Marcos', 'Centro'] },
  { id: 'medio', label: 'Médio', maxKm: 5, feeCents: 800, example: true, bairros: [] },
  { id: 'longe', label: 'Longe', maxKm: null, feeCents: 1200, example: true, bairros: [] },
]

export const BRL = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
