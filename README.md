# Runa Idle

Idle RPG web estilo Tibia: party de até 4 heróis caçando em hunts com bestiário,
fila diária de bosses, loot com raridades e afixos, refino +1 a +10 **sem quebra
de item**, mercado entre jogadores por gold e Runas (moeda premium negociável,
taxa de 8%/5%) e progresso offline generoso (10h a 60% grátis, 24h a 100% VIP).

Documento de design completo: [GAME_DESIGN.md](GAME_DESIGN.md)

## Como jogar

**Online:** GitHub Pages deste repositório (após o primeiro deploy).

**Local:**
```bash
cd game
npm install
npm run dev     # desenvolvimento, abre no navegador
# ou produção:
npm run build && npm run preview
```

O progresso salva no navegador (localStorage) e os ganhos offline são
calculados ao reabrir o jogo.

## Arquitetura

- `game/` — frontend TypeScript + Vite, interface DOM/Canvas, PWA-ready.
- `game/src/sim/engine.ts` — núcleo de simulação **sem DOM** (combate, economia,
  refino, mercado, offline). Separado de propósito: quando o backend
  Node/Fastify + PostgreSQL entrar, este módulo migra pro servidor e vira a
  autoridade dos números (anti-cheat econômico, design seção 12).
- `game/src/content.json` — tabelas de conteúdo (hunts, bosses, itens, afixos,
  vocações, daily, missões), geradas com apoio do Gemini e revisadas.
- `game/public/assets/` — atlas de sprites (PNG + JSON) extraído dos assets de
  Tibia do projeto do dono (Canary/OTClient): sprites `.bmp.lzma` +
  `appearances.dat` + `catalog-content.json`, convertidos por `tools/`.
- `tools/` — pipeline de extração de assets (não baixa a pasta inteira do Drive,
  só as sheets necessárias).

## Status do MVP

Implementado e verificado no navegador: criação de caçador, combate visível com
sprites de Tibia, 6 hunts com bestiário, party desbloqueável (níveis 10/25/45),
fila de bosses (10 cargas/dia, cooldown 20h) + boss diário, loot com raridades/
afixos, refino sem quebra, mercado simulado local (comprar, vender, listar por
gold/Runas com taxas), daily reward, missões, talentos, offline e save local.

Pendente: backend (contas, mercado real entre jogadores, chat, ranking),
pagamento Pix/VIP de verdade (a loja é só vitrine nesta versão), clã, world
boss, especializações de classe e prestígio (v2/v3 do design).
