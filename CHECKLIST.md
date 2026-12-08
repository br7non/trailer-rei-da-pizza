# Checklist — catálogo exato (fonte: os 10 panfletos)

Contagem final: **40 itens** — 17 combos/promoções, 10 pizzas, 7 pastéis,
3 Batata Maluca, 3 Caldo de Cana. Verificado por script contra
`src/data/menu.ts` (40 entradas `name + priceCents`, categorias
17/10/7/3/3). Nenhum item inventado, sem montador meio a meio, sem broto/
borda — nada disso existe nos panfletos.

| Item | Preço | Imagem |
|---|---|---|
| Pizza + Refri Xereta 2L Grátis | R$ 46,00 | pizza-rei.jpg |
| 2 Pizzas Salgadas | R$ 60,00 | pizza-calabresa.jpg |
| 3 Pizzas Salgadas | R$ 90,00 | pizza-tres-queijos.jpg |
| 2 Pizzas Salgadas + 1 Doce | R$ 95,00 | pizza-frango-catupiry.jpg |
| 2 Pizzas + Caldo de Cana 500ml | R$ 68,00 | pizza-calabresa.jpg |
| 3 Pizzas + Caldo de Cana 1L | R$ 106,00 | pizza-tres-queijos.jpg |
| 2 Pizzas + 2 Açaí 200ml | R$ 74,00 | pizza-rei.jpg |
| 3 Pizzas + 3 Açaí 200ml | R$ 110,00 | pizza-tres-queijos.jpg |
| 3 Pizzas + Batata Cheddar e Bacon | R$ 110,00 | batata-maluca.jpg |
| 2 Pizzas + Batata Cheddar e Bacon | R$ 82,00 | batata-maluca.jpg |
| 3 Pizzas + Refri Xereta 2L | R$ 98,00 | pizza-calabresa.jpg |
| 4 Pastéis + Refri + Batata | R$ 70,00 | pastel-frango-catupiry.jpg |
| 5 Pastéis + Refri Xereta 2L | R$ 55,00 | pastel-queijo.jpg |
| 4 Pastéis + 4 Açaí 200ml | R$ 65,00 | pastel-carne.jpg |
| 3x X-Tudo | R$ 70,00 | x-tudo.jpg |
| 4x X-Bacon | R$ 70,00 | x-tudo.jpg |
| 4x Dog Especial | R$ 70,00 | dog-especial.jpg |
| Pizza Americana | R$ 46,00 | pizza-americana.jpg |
| Pizza A Moda | R$ 46,00 | pizza-a-moda.jpg |
| Pizza Moto Boy | R$ 46,00 | pizza-moto-boy.jpg |
| Pizza Caipira | R$ 46,00 | pizza-caipira.jpg |
| Pizza Rei | R$ 46,00 | pizza-rei.jpg |
| Pizza Frango com Catupiry | R$ 46,00 | pizza-frango-catupiry.jpg |
| Pizza Frango com Cheddar | R$ 46,00 | pizza-frango-catupiry.jpg |
| Pizza Mista | R$ 46,00 | pizza-calabresa.jpg |
| Pizza Calabresa | R$ 46,00 | pizza-calabresa.jpg |
| Pizza Três Queijos | R$ 46,00 | pizza-tres-queijos.jpg |
| Pastel de Queijo | R$ 10,00 | pastel-queijo.jpg |
| Pastel Misto | R$ 10,00 | pastel-misto → pastel-queijo.jpg |
| Pastel de Frango com Catupiry | R$ 10,00 | pastel-frango-catupiry.jpg |
| Pastel de Frango com Queijo | R$ 10,00 | pastel-frango-catupiry.jpg |
| Pastel de Carne | R$ 12,00 | pastel-carne.jpg |
| Pastel de Carne com Queijo | R$ 12,00 | pastel-carne.jpg |
| Pastel de Carne com Catupiry | R$ 12,00 | pastel-carne.jpg |
| Batata Maluca P | R$ 26,00 | batata-maluca.jpg |
| Batata Maluca M | R$ 36,00 | batata-maluca.jpg |
| Batata Maluca G | R$ 46,00 | batata-maluca.jpg |
| Caldo de Cana — Copo 500ml | R$ 8,00 | caldo-cana.jpg |
| Caldo de Cana — Garrafinha 500ml | R$ 10,00 | caldo-cana.jpg |
| Caldo de Cana — Garrafa 1 Litro | R$ 18,00 | caldo-cana.jpg |

## Limite conhecido das imagens (honesto)

Foram geradas 16 fotos, uma por sabor/tipo — não 40 fotos únicas.
Itens do mesmo sabor/tipo compartilham a foto (ex.: as 3 pizzas de
frango usam a foto de frango com catupiry; os 3 tamanhos de Batata
Maluca usam a mesma foto; combos usam a foto do item principal).
As quantidades dos combos (2/3 pizzas, 4/5 pastéis) **não** aparecem
contadas na foto do combo — o nome e a descrição do item trazem a
quantidade. Isso está documentado no README; gerar 40 fotos únicas
exigiria 40 gerações individuais.

## Verificações feitas

- `npm run build` — passou (tsc + vite, sem erros).
- `vite preview` + curl — index 200, imagens 200.
- Todas as 15 imagens referenciadas em `menu.ts` existem em
  `public/images/`.
Nenhuma senha real no repositório: a senha do dono só existe via variável de ambiente.
  Senha do dono só via `VITE_OWNER_PASSWORD` (padrão `change-me`).
- Frete: São Marcos e Centro pré-cadastrados em Perto R$ 6,00;
  Médio R$ 8,00 e Longe R$ 12,00 marcados como exemplo no código e no painel.
