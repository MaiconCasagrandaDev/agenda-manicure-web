# Agenda Manicure · Web

Site de agendamento online para profissionais de beleza. As clientes conhecem o estúdio, escolhem os serviços e marcam horário pelo celular em poucos passos. A profissional gerencia tudo por um painel.

**🔗 Demonstração:** [agenda-manicure-web-blond.vercel.app](https://agenda-manicure-web-blond.vercel.app)

> A demo usa o estúdio fictício **"Studio Carol"**. Só o lado da cliente é público. Os pedidos feitos lá são apagados todo dia, então use um nome e um celular de teste.

A API está em [agenda-manicure-api](https://github.com/MaiconCasagrandaDev/agenda-manicure-api).

## Telas

**Cliente**
1. **Início:** capa, sobre o estúdio, serviços em destaque, como funciona, horário de atendimento (com "Aberto agora"), endereço e Instagram
2. **Serviços:** lista com foto, preço e duração; dá para escolher até 3
3. **Horário:** dias disponíveis e horários separados em manhã e tarde
4. **Seus dados:** nome e celular
5. **Pedido recebido:** resumo do agendamento, aguardando confirmação

**Painel da profissional** (`/admin`, com login)
- **Pedidos:** confirma ou recusa, com mensagem pronta para o WhatsApp
- **Agenda:** dia a dia, com lembrete e cancelamento pelo WhatsApp
- **Bloqueios:** dia inteiro, manhã, tarde, horário específico ou férias; se houver clientes marcadas, mostra quem são e permite cancelar e avisar cada uma

## Destaques

- Pensado primeiro para o celular, com layout próprio no computador
- Nada fixo no código: nome, contatos, textos, imagens e cor do tema vêm da API (5 temas)
- Datas e horários sempre no fuso de Brasília, mesmo que o aparelho esteja em outro fuso
- Avisos pelo WhatsApp com links `wa.me` e mensagem pronta, sem custo por mensagem
- Sessão do painel por cookie `HttpOnly` no mesmo domínio do site (a Vercel repassa `/api/*` para a API)

## Tecnologias

- React + TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Hospedagem: Vercel (plano grátis)

## Como rodar

Pré-requisitos: Node.js e a [API](https://github.com/MaiconCasagrandaDev/agenda-manicure-api) rodando.

```bash
npm install
```

Copie o `.env.example` para `.env` e ajuste. **Nunca suba o `.env` para o GitHub.**

```env
VITE_API_URL=http://localhost:3000
```

```bash
npm run dev
```

- Cliente: `http://localhost:5173/`
- Painel: `http://localhost:5173/admin`

> Variáveis `VITE_` ficam visíveis no navegador: nunca coloque senhas nelas.

## Publicação (Vercel)

| Variável | Valor |
| --- | --- |
| `VITE_API_URL` | `/api` |
| `VITE_DEMO_MODE` | `true` só na demonstração (mostra os avisos de demo) |

O [vercel.json](vercel.json) repassa `/api/*` para a API, manda as outras rotas para o `index.html` (React Router) e adiciona cabeçalhos de segurança.

## Estrutura

```
src/
├── api/          # chamadas à API
├── booking/      # estado do agendamento (Context)
├── business/     # dados do estabelecimento e tema
├── components/   # cabeçalho, rodapé, cards, campos
├── lib/          # formatação, horário, telefone, WhatsApp
└── pages/        # telas da cliente
    └── admin/    # telas do painel
```

## Próximos passos

- Tela "Meu negócio" no painel (nome, contatos, textos e tema)
- Cadastro de serviços e do horário de atendimento pelo painel
- Calendário do mês no painel
- Área "Meus horários" para a cliente
- Lembretes do dia seguinte e convites de retorno pelo WhatsApp

---

Desenvolvido por [Maicon Casagranda](https://github.com/MaiconCasagrandaDev) · estudante de Análise e Desenvolvimento de Sistemas · [portfólio](https://portifolio-maicon-sepia.vercel.app/)
