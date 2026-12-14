# Imagens do Studio Carol (geradas por IA)

Imagens de demonstração do site. Ficam em `public/images/` e o banco guarda o caminho (ex.: `/images/servicos/mao.webp`).

## Situação

| # | Arquivo | Serviço | Situação |
| --- | --- | --- | --- |
| 1 | `capa.webp` | Capa da tela Início | ✅ pronta |
| 2 | `servicos/mao.webp` | Mão | ✅ pronta |
| 3 | `servicos/pe.webp` | Pé | ✅ pronta |
| 4 | `servicos/pe-e-mao.webp` | Pé e mão | ✅ pronta |
| 5 | `servicos/esmaltacao-gel.webp` | Esmaltação em gel | ✅ pronta |
| 6 | `servicos/blindagem.webp` | Blindagem | ✅ pronta |
| 7 | `servicos/spa-dos-pes.webp` | Spa dos pés | ✅ pronta |
| 8 | `servicos/alongamento-fibra.webp` | Alongamento em fibra de vidro | ✅ pronta |
| 9 | `servicos/alongamento-gel.webp` | Alongamento em gel | ✅ pronta |
| 10 | `servicos/manutencao-alongamento.webp` | Manutenção do alongamento | ✅ pronta |
| 11 | `servicos/remocao.webp` | Remoção de gel ou alongamento | ✅ pronta |
| 12 | `servicos/francesinha.webp` | Francesinha | ✅ pronta |
| 13 | `servicos/nail-art.webp` | Nail art | ⏳ falta |

Para continuar no ChatGPT: cole o **prompt mestre** (Opção A) numa conversa nova e diga
"Já tenho as imagens 1 a 12. Gere a imagem 13, sem nenhum texto ou palavra nos frascos."

Salve os PNG em `public/images/servicos/` com qualquer nome e peça ao Claude para converter
(WebP, 800×800 serviços / 1600×900 capa, recorte central, qualidade 80).

---

## Opção A: prompt mestre (ChatGPT, Gemini ou outra IA de chat que gera imagens)

Cole este texto primeiro. Depois peça uma imagem por vez ("Gere a imagem 1", "Agora a 2"...).

```
Você vai criar uma série de 13 fotos para o site de um estúdio de manicure chamado "Studio Carol". Todas as imagens precisam parecer da MESMA sessão de fotos, no mesmo estúdio.

ESTILO (vale para todas):
- Fotografia profissional de salão de beleza, fotorrealista.
- Luz natural suave de dia, sombras leves, sem flash.
- Paleta nude quente: creme, bege, caramelo suave, branco quebrado. Nada de cores fortes, neon, roxo ou lilás.
- Composição limpa e minimalista, fundo desfocado (profundidade de campo rasa).
- Elegante, feminino, delicado, estúdio de unhas de alto padrão.

PROIBIDO em todas:
- Rostos ou pessoas de corpo inteiro (só mãos e pés).
- Qualquer texto, letra, número, logotipo ou marca (inclusive em frascos de esmalte).
- Mãos deformadas: sempre 5 dedos, proporções naturais, unhas bem formadas.

FORMATO:
- Imagem 1 (capa): horizontal 16:9, assunto principal no centro.
- Imagens 2 a 13 (serviços): quadradas 1:1, assunto centralizado e bem enquadrado.

LISTA:
1. Capa: interior de um estúdio de unhas aconchegante e moderno, mesa de manicure com luminária suave, frascos de esmalte em tons nude organizados, plantas, paredes creme, cadeiras vazias, plano aberto e convidativo.
2. Mão: close de uma mão feminina com unhas curtas naturais recém-feitas, esmalte nude brilhante, cutículas bem feitas, apoiada numa toalha creme.
3. Pé: close de pés delicados com unhas recém-pintadas em rosa nude suave, apoiados numa toalha branca.
4. Pé e mão: uma mão e os pés juntos mostrando manicure e pedicure combinando em nude, vista de cima sobre toalha creme.
5. Esmaltação em gel: close de uma mão com esmalte em gel caramelo nude, brilho espelhado, cabine UV desfocada ao fundo.
6. Blindagem: close de unhas naturais fortes e saudáveis com camada protetora transparente e brilhante, formato arredondado, sobre tecido bege.
7. Spa dos pés: bacia de spa para os pés com água morna, pétalas de rosa, toalhinhas e pote de esfoliante; só os pés aparecem.
8. Alongamento em fibra de vidro: close de uma mão com unhas longas amendoadas, acabamento nude e branco leitoso, aparência natural e impecável.
9. Alongamento em gel: close de uma mão com alongamento em gel quadrado de comprimento médio, degradê nude suave, brilhante.
10. Manutenção do alongamento: mãos de manicure com luvas lixando a unha alongada de uma cliente, ferramentas organizadas na mesa.
11. Remoção: estação com algodão, potinho, espátula de madeira e lixa; mão com unhas naturais sem esmalte; setup limpo.
12. Francesinha: close de uma mão com francesinha clássica, base nude e pontas brancas finas, unhas curtas arredondadas.
13. Nail art: close de uma mão com nail art minimalista, base nude com linhas douradas finas e pontinhos em duas unhas de destaque.

Confirme que entendeu e aguarde eu pedir cada imagem.
```

## Opção B: prompts individuais (Midjourney, Leonardo, Ideogram, Firefly...)

Em inglês, que costuma dar resultado melhor nessas ferramentas. Cada um já tem o estilo completo.
No Midjourney, o `--ar` define o formato; em outras ferramentas, escolha o formato na tela e apague o `--ar`.

**Negative prompt** (se a ferramenta tiver esse campo):
```
text, letters, logo, brand, watermark, face, deformed hands, extra fingers, missing fingers, purple, lilac, neon, harsh flash
```

### 1. capa.webp (16:9)
```
Professional beauty salon photography, interior of a cozy modern nail studio, manicure table with a soft lamp, neatly arranged nail polish bottles in nude tones without labels, green plants, cream walls, empty chairs, wide shot, inviting atmosphere, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, no text, no logos, no people --ar 16:9
```

### 2. servicos/mao.webp (1:1)
```
Professional beauty salon photography, close-up of a woman's hand with freshly done short natural nails, glossy nude polish, neat cuticles, resting on a cream towel, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, anatomically correct hand with five fingers, no text, no logos, no face --ar 1:1
```

### 3. servicos/pe.webp (1:1)
```
Professional beauty salon photography, close-up of elegant feet with freshly painted toenails in soft nude pink polish, resting on a white towel, clean and delicate, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, photorealistic, natural anatomy, no text, no logos, no face --ar 1:1
```

### 4. servicos/pe-e-mao.webp (1:1)
```
Professional beauty salon photography, top view of a hand and feet together showing a matching nude manicure and pedicure on a cream towel, harmonious composition, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, natural anatomy with five fingers, no text, no logos, no face --ar 1:1
```

### 5. servicos/esmaltacao-gel.webp (1:1)
```
Professional beauty salon photography, close-up of a hand with glossy long-lasting gel polish in a caramel nude tone, mirror-like shine, small UV nail lamp softly blurred in the background, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

### 6. servicos/blindagem.webp (1:1)
```
Professional beauty salon photography, close-up of strong healthy natural nails with a clear glossy protective coating, rounded shape, hand resting on beige fabric, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

### 7. servicos/spa-dos-pes.webp (1:1)
```
Professional beauty salon photography, relaxing foot spa basin with warm water and rose petals, small folded towels and an exfoliating scrub jar without label, feet gently soaking, spa atmosphere, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, photorealistic, no text, no logos, no face --ar 1:1
```

### 8. servicos/alongamento-fibra.webp (1:1)
```
Professional beauty salon photography, close-up of a hand with long elegant almond-shaped nail extensions, nude and milky white finish, flawless natural-looking result, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

### 9. servicos/alongamento-gel.webp (1:1)
```
Professional beauty salon photography, close-up of a hand with medium-length square gel nail extensions, soft nude ombre finish, glossy and refined, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

### 10. servicos/manutencao-alongamento.webp (1:1)
```
Professional beauty salon photography, nail technician's hands in nude gloves filing a client's nail extension with a nail file, close-up, nail tools neatly arranged on the table, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, photorealistic, natural anatomy, no text, no logos, no faces --ar 1:1
```

### 11. servicos/remocao.webp (1:1)
```
Professional beauty salon photography, nail care station with cotton pads, a small ceramic bowl, a wooden cuticle pusher and a nail file, a hand resting with bare natural nails, clean minimal setup, soft natural daylight, warm nude color palette (cream, beige, soft caramel), shallow depth of field, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

### 12. servicos/francesinha.webp (1:1)
```
Professional beauty salon photography, close-up of a hand with a classic French manicure, nude base with thin white tips, short rounded nails, elegant, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

### 13. servicos/nail-art.webp (1:1)
```
Professional beauty salon photography, close-up of a hand with delicate minimalist nail art, nude base with fine gold lines and tiny dots on two accent nails, refined and modern, soft natural daylight, warm nude color palette (cream, beige, soft caramel), clean minimal composition, shallow depth of field, elegant and feminine, photorealistic, five fingers, no text, no logos, no face --ar 1:1
```

## Depois de gerar

1. Confira cada imagem: 5 dedos, unhas bem formadas, nenhum texto ou marca escondido.
2. Converta para WebP (ex.: squoosh.app, grátis, roda no navegador): serviços em 800×800 (até ~100 KB), capa em 1600×900 (até ~250 KB).
3. Salve em `agenda-manicure-web/public/images/` com os nomes acima.
