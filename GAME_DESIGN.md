# RUNA IDLE — Documento de Design

**O idle perfeito do Vinicius, desenhado e otimizado pela Muse.**
Versão 1.0 — 2026-12-12. Status: design fechado para o MVP, aguardando as decisões marcadas **[DECISÃO DO VINICIUS]** no final.

---

## 1. Resumo executivo

**Runa Idle** é um idle RPG web, jogável no celular e no PC pelo navegador, em que o jogador comanda uma party de até 4 heróis caçando criaturas em hunts cada vez mais perigosas, completando bestiários, matando bosses numa fila automática diária, refinando equipamentos até o limite e dominando um mercado vivo entre jogadores — onde a moeda premium (Runas) circula por gold, exatamente como os diamantes que o Vinicius negocia no Cute Idle Land. A fantasia é original: um vale cercado de montanhas onde runas antigas despertaram as criaturas, e guildas de caçadores disputam riqueza e glória. Nada de sprite ou nome da CipSoft; os sistemas são inspirados no que funciona no Tibia, a arte e o mundo são nossos.

**Por que ele vence Exori Idle e Cute Idle Land** — porque foi desenhado a partir das frustrações reais de um jogador de elite dos dois:

| Frustração nos concorrentes | Correção no Runa Idle |
|---|---|
| Exori: drop de hunt é lixo de NPC, só boss importa | Loot de hunt é material de refino e crafting — hunt alimenta a evolução do equipamento |
| Cute: taxa de mercado de 12% come o flip | Taxa de 8%, e listagem em Runas com taxa menor (5%) para premiar quem movimenta a economia premium |
| Cute: clã não dá buff nenhum | Clã com buffs reais de XP/gold, boss de clã e sede evolutiva (ralo de gold) |
| Exori: bestiário trava o avanço de forma punitiva | Bestiário destrava hunt nova e dá bônus permanente, mas nunca bloqueia o XP |
| Cute: offline VIP 8h a 50% é mesquinho | Offline grátis 10h a 60%; VIP 24h a 100% — generosidade que retém |
| Os dois: pay-to-win disfarçado ou economia morta | Premium compra tempo e cosmético, nunca o melhor item; topo de equipamento só sai de boss e mercado |

**MVP em uma frase:** um herói, 6 hunts, bestiário, fila de bosses diária, loot com refino +1 a +10, mercado entre jogadores por gold e Runas, offline generoso — jogável no navegador, custo de infraestrutura zero.

**Modelo de dono:** o Vinicius deixa de farmar no jogo dos outros e passa a ser dono da economia. Lucro vem de VIP (R$ 9,90/mês), venda de Runas e cosméticos — sem vender poder que quebre o jogo e espante jogador.

---

## 2. Nome e tema

**Nome provisório recomendado: RUNA IDLE.** Curto, fácil de falar, fácil de buscar, e a runa é o símbolo visual do jogo (moeda premium, sistema de talentos, arte). Alternativas:

1. **Runa Idle** — recomendado. Direto, memorável, funciona em PT e EN.
2. **Vale Idle: Lendas do Vale** — homenagem ao Vale do Ribeira, onde o dono mora; mais "história", menos "marca".
3. **Thalor Idle** — nome de mundo inventado, estilo Tibia; mais imersivo, menos descritivo.

**[DECISÃO DO VINICIUS]** nome final (recomendação: Runa Idle).

**Tema/fantasia:** o Vale de Thalor, uma terra cercada por montanhas onde runas antigas enterradas começaram a pulsar energia. As criaturas ficaram maiores, mais fortes e carregam fragmentos de runa no corpo — é daí que vem o loot. Cidades de caçadores surgiram na borda do vale; guildas disputam as hunts mais ricas e os bosses que guardam as runas maiores. O jogador é o líder de uma party de caçadores que chegou ao vale para ficar rico. Motivação simples e honesta: **ficar forte, ficar rico, dominar o mercado.** É a mentalidade do dono virando a fantasia do jogo.

Arte: pixel art original ou ilustração 2D limpa gerada/desenhada por código e IA com curadoria — nunca asset da CipSoft. Estilo visual final é **[DECISÃO DO VINICIUS]** (recomendação: pixel art caprichada, que lê bem em tela pequena, é barata de produzir em volume e combina com idle).

---

## 3. Loop central

### Primeiros 5 minutos (sessão 1)
1. Tela inicial: "Criar seu caçador" — escolhe nome e 1 de 4 vocações (seção 4). Sem cadastro obrigatório: conta de convidado salva no navegador, login opcional depois para sincronizar celular/PC.
2. Cai direto na Hunt 1 (Campos do Vale) já caçando — **zero tutorial de texto**. O herói ataca sozinho, números de dano sobem, gold e XP pingam. Um balão único: "Você caça sozinho. Volte quando quiser."
3. Em ~2 minutos sobe de nível, dropa o primeiro item Incomum, o jogo mostra "Equipar" com um toque. Em ~4 minutos o bestiário da Hunt 1 fecha o primeiro estágio e um banner anuncia: "Nova hunt desbloqueada: Bosque Sombrio".
4. Fecha a sessão com o gancho: "Seus caçadores continuam caçando enquanto você está fora."

### Primeira hora
- Desbloqueia o **2º herói da party** (nível 10) e sente o salto de poder.
- Primeiro **boss da fila automática** (nível 12): loot raro de verdade, item Raro garantido na primeira kill.
- Primeiro **refino**: usa materiais de hunt para levar a arma a +3 e vê o dano subir na hora. É aqui que o jogador entende que drop de hunt importa.
- Primeira visita ao **mercado**: vê itens de outros jogadores, entende que pode vender o que sobra e comprar o que falta. Vê Runas sendo negociadas por gold e entende a moeda premium sem ninguém explicar.

### Dia a dia (o ritual de 5-15 min)
1. Abrir o jogo → coletar ganhos offline (tela de resumo satisfatória: XP, gold, itens, bestiário).
2. Rodar a fila de bosses do dia (cargas diárias) e coletar o loot raro.
3. Refinar/evoluir equipamento com os materiais acumulados.
4. Checar o mercado: vender excedente, caçar flip, ajustar preços.
5. Trocar de hunt se o bestiário fechou ou se o nível pede; ajustar talentos.
6. Daily reward, missões diárias rápidas, boss de clã se houver.
7. Fechar. A party continua caçando.

### Dia 7
Party completa (4 heróis), primeira especialização de classe, clã (buffs reais), world boss semanal com a comunidade, mercado virando fonte séria de gold. O jogador já tem um "build" e um item de estimação refinado alto.

### Dia 30
Endgame de otimização: hunts de elite, bosses lendários, refino +8/+10, sets completos, ranking de riqueza e de poder, guerra de mercado por itens míticos. Prestígio opcional (seção 5) para quem quer recomeçar com bônus permanente. O jogo vira o que o Vinicius faz hoje no Cute: **dominar a economia**.

---

## 4. Personagem: party, vocações, talentos

**Decisão: party de até 4 heróis, começando com 1.** Justificativa: a party é a alma do Exori (combinações, tanque + dano + cura) e o que separa um idle de Tibia de um clicker genérico; mas começar com 4 de uma vez esmaga o novato. Desbloqueio escalonado vira recompensa de progressão:

| Herói | Desbloqueio | Papel |
|---|---|---|
| 1º | Início | O personagem principal, vocação escolhida pelo jogador |
| 2º | Nível 10 da conta | Jogador escolhe a vocação |
| 3º | Nível 25 | Jogador escolhe a vocação |
| 4º | Nível 45 | Jogador escolhe a vocação |

Party clássica recomendada pelo jogo (sem obrigar): 1 tanque, 1 dano físico, 1 dano mágico, 1 suporte. Repetir vocação é permitido — builds malucas são conteúdo.

**Vocações (nomes originais, papéis clássicos):**

| Vocação | Papel | Fantasia | Habilidade assinatura |
|---|---|---|---|
| **Guardião** | Tanque corpo a corpo | Espada e escudo, armadura pesada | Provoca os monstros e aguenta o dano da party; golpe em área curto |
| **Caçador** | Dano físico à distância | Arco rúnico, mobilidade | Tiros perfurantes; crítico alto; o melhor single-target |
| **Arcanista** | Dano mágico em área | Runas de fogo/gelo/raio | Chuva de meteoros rúnicos — o AoE satisfatório que o dono ama no Cute |
| **Xamã** | Suporte/cura | Espíritos do vale | Cura a party, buffs de dano e velocidade; dano moderado |

**Evolução de classe (estilo Cute, que o dono aprovou):** nos níveis 30 e 60 de cada herói, a vocação evolui e o jogador escolhe 1 de 2 especializações. Ex.: Guardião → **Paladino do Vale** (mais cura/defesa) ou **Algoz** (dano corpo a corpo brutal); Arcanista → **Piromante** (dano em área) ou **Cronomante** (velocidade e controle). Especialização pode ser trocada por custo em gold (ralo de gold, seção 8) — nunca por dinheiro real.

**Talentos:** árvore simples por herói, 1 ponto a cada 2 níveis, 3 ramos (Dano / Sobrevivência / Utilidade-economia: +gold, +drop, +XP). O ramo de economia é proposital: o jogador de mercado pode buildar para farmar, como o dono faz. Reset de talentos custa gold crescente — ralo e liberdade ao mesmo tempo.

**Equipamento por herói:** arma, armadura, elmo, botas, amuleto, anel (6 slots). Simples de ler no celular, profundo o bastante com raridade + refino + afixos (seção 7).

---

## 5. Hunts, bestiário e progressão

**Hunts** são áreas de caça automática: a party luta contra ondas da criatura da área, ganhando XP, gold, materiais e drops. Cada hunt tem nível recomendado, criatura principal, tabela de loot própria e um **bestiário**.

**Desbloqueio de hunt nova — decisão:** matar X criaturas da hunt atual (bestiário estágio 1) **e** atingir o nível recomendado mínimo. O bestiário **nunca bloqueia ganho de XP/gold** (correção do Exori): quem quer rushar pode ficar na hunt antiga farmando; quem quer avançar completa o bestiário. Estágios 2 e 3 do bestiário dão bônus permanentes (+2% dano contra aquela criatura, +5% gold dela, título e cosmético) — completar bestiário é prestígio e poder, não pedágio.

**Estrutura de hunts do MVP (6) + expansão:**

| # | Hunt | Nível rec. | Criatura | Material assinatura |
|---|---|---|---|---|
| 1 | Campos do Vale | 1 | Javali Selvagem | Couro Grosso |
| 2 | Bosque Sombrio | 8 | Lobo da Névoa | Presa de Lobo |
| 3 | Pântano Podre | 18 | Sapo Venenoso Gigante | Glândula Venenosa |
| 4 | Mina Abandonada | 30 | Golem de Pedra | Minério Rúnico |
| 5 | Cripta dos Caídos | 45 | Esqueleto Guerreiro | Osso Ancestral |
| 6 | Pico Congelado | 65 | Yeti do Vale | Cristal de Gelo |
| 7+ | (v2/v3) Vulcão, Abismo, Céu Partido | 85/110/140 | ... | ... |

Cada material é usado no refino da faixa de nível correspondente — é o mecanismo que faz drop de hunt valer gold no mercado (quem está no nível 65 compra Cristal de Gelo de quem farma o Pico; quem está subindo vende material e financia o próprio equipamento).

**Curva de XP e gold (níveis 1-100).** Fórmulas-base (servidor autoritativo, ajustáveis por telemetria):

- XP para o próximo nível: `XP(n) = 60 × n^2,15`
- Gold médio por hora na hunt adequada ao nível: `G(n) ≈ 90 × n^1,9` (antes de bônus de clã/talento/VIP)
- Dano/HP das criaturas escalam ~`n^1,85`, um pouco abaixo do poder do jogador bem equipado — sensação de ficar forte, nunca parede.

| Nível | XP p/ próximo | Gold/hora (hunt ideal) | Tempo aprox. no nível* |
|---|---|---|---|
| 1 | 60 | 90 | minutos |
| 10 | 8.500 | 7.100 | ~1h |
| 25 | 61.000 | 41.000 | ~3h |
| 50 | 274.000 | 153.000 | ~5h |
| 75 | 650.000 | 330.000 | ~7h |
| 100 | 1.200.000 | 565.000 | ~9h |

\* Tempo de caça ativa+offline somados, jogador mediano sem VIP. Ritmo alvo: nível 10 no dia 1, nível 30 na primeira semana, nível 60 no primeiro mês, nível 100 em ~3 meses. Idle bom é maratona com recompensa diária, não corrida de um fim de semana.

**Prestígio (v2):** ao atingir o nível 100, o jogador pode "renascer" a conta: volta ao nível 1 com **+10% permanente de XP e gold por prestígio** (acumula, teto de +100%) e um selo visual no perfil. Equipamento e mercado **não** resetam — prestígio é bônus, não punição. Justificativa: dá vida infinita ao jogo sem inflacionar números de nível para sempre.

---

## 6. Bosses

Três camadas, copiando o que funciona e corrigindo o que irrita:

**1. Fila automática de bosses (o AutoBoss nosso).** Desbloqueia no nível 12. O jogador monta uma fila com os bosses que já derrotou e o jogo executa as lutas sozinho ao apertar um botão (ou automaticamente no login, opção VIP). **Cargas: 10/dia grátis, +5 com VIP.** Cada boss tem cooldown próprio de 20h para não farmar o mesmo loot infinitamente. Loot de boss é a fonte dos itens Raros+ e dos materiais de refino alto — vendável, emocionante, escasso na medida.

**2. Boss diário solo.** Um boss rotativo por dia, dificuldade escalada ao nível do jogador, recompensa garantida (baú com material raro + chance de item Épico). É o compromisso diário de 2 minutos que traz o jogador de volta.

**3. World boss (v2).** Uma vez por semana, um boss gigante com HP coletivo: todos os jogadores online batem nele durante 1 hora; recompensa por participação + ranking de dano. Dropa o único item **Mítico** do ciclo e uma quantidade pequena de Runas (moeda premium) — é a torneira gratuita de premium que faz o mercado de Runas girar (seção 8). Social, espetáculo e economia num sistema só.

**Regra de ouro do loot de boss:** boss dropa o que hunt não dropa (equipamento alto, material lendário), hunt dropa o que boss não dropa em quantidade (material de refino em volume). Os dois loops se alimentam; nenhum torna o outro inútil. É a correção direta da lição do Exori.

---

## 7. Loot, raridades e refino

**Raridades (6):** Comum (cinza) → Incomum (verde) → Raro (azul) → Épico (roxo) → Lendário (laranja) → Mítico (vermelho, só world boss/evento). Cada raridade adiciona afixos aleatórios (dano, crítico, HP, gold%, XP%, velocidade) — é o afixo perfeito que torna um item vendável por fortuna no mercado, como os itens de 1 diamante que o dono flipa no Cute.

**Refino +1 a +10 (o sistema que o dono ama: evoluir item).** Cada nível de refino aumenta os atributos base do item em ~8% (composto: +10 ≈ +115%). Custo em gold + materiais de hunt da faixa; chance de sucesso cai nos níveis altos, **mas falha nunca quebra nem rebaixa o item** — falha só consome os materiais. Justificativa: quebrar item gera rage-quit e desvaloriza o mercado; consumir material gera demanda infinita por loot de hunt. É o maior ralo de gold e de materiais do jogo (seção 8).

| Refino | Chance | Custo gold (item nv. 50) | Materiais |
|---|---|---|---|
| +1 a +3 | 100% | 2k / 5k / 12k | 5 / 10 / 20 comuns |
| +4 a +6 | 80% / 70% / 60% | 30k / 70k / 150k | 10 / 15 / 25 raros |
| +7 a +8 | 45% / 35% | 350k / 800k | 10 / 15 épicos |
| +9 a +10 | 25% / 15% | 1,8M / 4M | 5 / 10 lendários (boss) |

**Sets:** conjuntos de 3/5 peças com bônus (ex.: Set do Pico Congelado: +15% dano de gelo, +10% gold). Peças de set dropam de bosses específicos — cria caça direcionada e preço de mercado por peça que falta.

**O que faz um drop ser emocionante:** raridade alta + afixos certos + refino alto já aplicado. Um Épico com afixo de gold% perfeito vale mais que um Lendário mal rolado. O jogo mostra um selo "VALIOSO" estimado pelo preço médio de mercado — o jogador sabe na hora que dropou dinheiro, igual o dono reconhece um item de 1 diamante.

---

## 8. Economia — o coração do jogo

O dono é um operador de mercado. A economia foi desenhada para ser **jogável como jogo dentro do jogo**: flipar item, dominar um nicho de material, especular Runas. E para lucrar para o dono sem matar a galinha.

### Moedas
- **Gold:** moeda comum. Nasce em hunt/boss/missão, morre em refino, taxas e serviços. Não é vendido por dinheiro real — quem quer gold compra Runas e vende no mercado (canal oficial de RMT, seção 11).
- **Runas:** moeda premium. Entra por compra com dinheiro real, por VIP mensal e em gotas raras (world boss, eventos). **Negociável no mercado por gold**, como os diamantes do Cute. É essa negociabilidade que cria o mercado de verdade e o canal oficial de troca dinheiro↔gold.

### Fontes e ralos de gold (balanço alvo por jogador ativo/dia, nível 50)

| Fontes | Gold/dia | Ralos | Gold/dia |
|---|---|---|---|
| Hunt (ativa+offline) | ~1.800k | Refino (média) | ~900k |
| Bosses (fila + diário) | ~450k | Taxa de mercado (8%) | ~250k |
| Missões/daily | ~150k | Troca de especialização/talentos | ~80k |
| Venda de loot a NPC (piso) | ~100k | Sede de clã / crafting / serviços | ~400k |
| **Total fontes** | **~2.500k** | **Total ralos** | **~1.630k** |

O excedente (~35%) é intencional e controlado: jogador acumula para compras grandes no mercado (que transferem gold entre jogadores, não criam gold novo) e para refinos altos futuros. Se a telemetria mostrar inflação (preço médio da cesta de itens subindo >5%/semana), apertam-se os ralos: custo de refino alto e taxa de mercado são as duas torneiras de ajuste, sem precisar nerfar drop e irritar jogador.

### Mercado entre jogadores
- Listagem por **gold** (taxa de venda **8%**, contra os 12% do Cute — argumento de venda do jogo) ou por **Runas** (taxa **5%**, para empurrar a economia premium).
- Taxa de listagem pequena e fixa (anti-spam de anúncio), devolvida se o item vender.
- Histórico de preços visível por item (últimas vendas, média 7 dias) — informação é o que separa flipper de apostador; o dono sabe disso melhor que ninguém.
- Ordens de compra ("compro Cristal de Gelo a X") além de ordens de venda — mercado de verdade, não só vitrine.
- Limite de listagens simultâneas: 10 grátis, 30 VIP.

### Preço das Runas e do VIP
| Produto | Preço | Observação |
|---|---|---|
| 100 Runas | R$ 4,90 | Porta de entrada |
| 550 Runas | R$ 19,90 | Pacote popular |
| 1.500 Runas | R$ 49,90 | Melhor custo-benefício |
| **VIP mensal** | **R$ 9,90/mês** | Mesmo preço que o dono paga no Cute — provado que o público aceita |

**VIP entrega:** +50% XP e drop, offline 24h a 100%, +5 cargas de boss/dia, 300 Runas/mês, 30 listagens de mercado, fila de boss automática no login, selo visual. **VIP não entrega:** item, dano direto, nem nada que um jogador grátis não alcance com tempo. Tempo e conforto, nunca poder exclusivo.

**Para que servem Runas dentro do jogo:** comprar itens de outros jogadores no mercado, cosméticos (skins de herói, efeitos de habilidade, molduras de perfil), conveniências (troca de nome, slot extra de build, acelerar refino com material garantido — nunca chance comprada), passe de evento sazonal. **Runas nunca compram:** equipamento direto da loja, nível, ou chance de refino. O topo do jogo se conquista ou se compra de outro jogador — e é aí que o dono ganha duas vezes (vendeu a Runa, cobrou a taxa).

### Anti-inflação e saúde
- Ralos escalam com o nível (refino alto custa milhões — tabela da seção 7).
- Taxa de mercado **queima** gold e Runas (some do jogo), drenando as duas moedas proporcionalmente à atividade.
- Runas gratuitas são gota, não torneira: world boss + eventos ≈ 2-4% do volume mensal de Runas. Suficiente para o jogador grátis participar do mercado premium, insuficiente para desvalorizar quem compra.
- Telemetria semanal: preço da cesta, gold médio por nível, volume de mercado. Ajuste fino contínuo — o jogo é otimizado pela Muse com dados, como o dono pediu.

---

## 9. Offline, daily e retenção

- **Offline grátis:** até **10h** acumuladas a **60%** dos ganhos da hunt atual (XP, gold, materiais; sem drop de equipamento raro offline, para o online continuar especial).
- **Offline VIP:** até **24h** a **100%**, com drop normal.
- Tela de retorno caprichada: resumo animado do que a party fez, itens em destaque, bestiário progredido. O momento de abrir o jogo tem que ser o melhor momento do dia do jogador.
- **Daily reward:** calendário de 30 dias crescente (gold → materiais → Runas no dia 7/14/21 → item Épico no dia 30). Falhar um dia não reseta — só atrasa. Punição espanta; generosidade retém.
- **Missões diárias (3, rápidas):** "mate 500 criaturas", "refine 1 item", "venda algo no mercado" — recompensa em gold/material e um empurrão para usar todos os sistemas.
- **Eventos (v2/v3):** fim de semana de gold dobrado, hunt temática sazonal, corrida de nível com ranking. Evento é o calendário social do jogo.

## 10. Social

- **Clã (v2, mas desenhado desde já):** buffs reais e crescentes — sede do clã evolui com doações de gold (ralo) e destrava +5%/+10%/+15% de XP e gold para todos, boss de clã semanal, loja de clã com materiais. Correção direta do clã inútil do Cute: entrar num clã tem que ser decisão óbvia.
- **Grupo de hunt (v3):** até 4 jogadores juntam as parties numa hunt de elite: +40% XP, gold dividido com bônus de +10% (nunca perda líquida — correção do grupo do Cute, onde o gold despencava). Grupo tem que ser ganho nos dois eixos.
- **Rankings:** poder da party, riqueza (gold+itens avaliados), nível, bestiário completo, dano no world boss. Ranking é vaidade que retém jogador forte.
- **Chat:** global + clã + mercado (anúncios de venda). Moderação básica automática + denúncia. Chat de mercado é onde a economia ganha vida social — o dono conhece o valor disso dos chats do Cute/Exori.

## 11. Monetização e RMT

**O que vende:** VIP (assinatura), Runas (moeda premium negociável), cosméticos, passe de evento. **O que nunca vende:** equipamento, nível, chance de refino, dano. Linha vermelha permanente — é o que mantém jogador grátis jogando e, portanto, o mercado cheio e o jogo vivo para quem paga.

**RMT de jogador — decisão: canal oficial dentro do jogo.** O jogador que quer transformar dinheiro em gold compra Runas e vende no mercado; o que quer transformar gold em Runas (e, no limite, em valor real via revenda fora) compra no mercado. O dono lucra na venda inicial das Runas e na taxa de cada troca. RMT externo (Pix por item/conta fora do jogo) é proibido nos termos e combatido com banimento de conta compradora/vendedora quando detectado — não por moralismo, mas porque cada real trocado fora é um real que não passou pela loja nem pela taxa. Na v3, avaliar **vitrine oficial de contas/itens** com taxa do dono de 10%: se o mercado de RMT vai existir de qualquer jeito (e o dono sabe que vai), melhor ele acontecer dentro de casa, com segurança e comissão.

**[DECISÃO DO VINICIUS]** postura final de monetização: (a) modelo acima, recomendado; (b) mais agressivo (vender conveniências mais fortes); (c) mais leve (só VIP + cosmético). Recomendação: (a) — é o equilíbrio que o próprio dono aceita como jogador no Cute.

---

## 12. Stack técnica e infraestrutura GitHub

Princípio: **leve, barato, open-source, e a Muse consegue construir e manter sozinha.**

| Camada | Escolha | Por quê |
|---|---|---|
| Frontend | TypeScript + Vite, interface DOM/Canvas, PWA | Roda em qualquer navegador de celular/PC, instala como app, sem loja de aplicativo e sem taxa de 30% |
| Backend | Node.js (Fastify) | Mesma linguagem do frontend; a Muse programa os dois lados sem fricção |
| Banco de dados | PostgreSQL (Supabase free tier no início) | Contas, inventário, mercado e transações pedem banco relacional de verdade |
| Tempo real | Polling leve + WebSocket só onde importa (chat, world boss) | Idle não precisa de servidor de jogo em tempo real — é isso que torna o custo quase zero |
| Pagamentos | Pix via provedor brasileiro (ex.: Mercado Pago) | Público brasileiro paga no Pix; cartão é fricção |
| Repositório | GitHub (privado no início) | Código, issues, roadmap público quando lançar |
| CI/CD | GitHub Actions | Teste automático a cada commit, build e deploy automáticos |
| Hospedagem | Frontend: Cloudflare Pages/GitHub Pages (grátis). Backend: Fly.io/Render (free tier → ~US$ 5-20/mês) | Começa em zero, escala pagando pouco |

**Servidor autoritativo nos números que importam (anti-cheat básico):** o cliente só mostra; quem decide é o servidor. Ganhos offline são calculados no servidor pelo tempo decorrido; drop de boss e rolagem de afixo acontecem no servidor; toda transação de mercado é atômica no banco (item e moeda trocam juntos ou não trocam). O cliente pode até ser hackeado visualmente — não consegue criar gold, item ou Runa. Validação de taxa de requisições e logs de transação completam o básico. Anti-cheat perfeito não existe; este desenho torna a trapaça economicamente inútil, que é o que importa num jogo de mercado.

**Custo estimado por escala:**

| Jogadores ativos/mês | Infraestrutura | Custo/mês |
|---|---|---|
| Até ~500 | Free tiers (Pages + Fly/Render + Supabase) | **R$ 0** |
| ~5.000 | Backend pequeno pago + banco pago inicial | ~R$ 60-150 |
| ~50.000 | Servidores dedicados modestos + CDN | ~R$ 600-1.500 |
| 500.000+ | Arquitetura distribuída | Proporcional à receita — problema bom de ter |

O projeto Canary/OTClient do Drive entra como **referência de sistemas e conteúdo** (tabelas de monstros, fórmulas, ideias de quest) — não como base de código. O idle web é um jogo novo, leve, nosso.

## 13. Escopo do MVP e roadmap

### V1 — MVP jogável (lista fechada)
- Conta de convidado + login opcional (sincroniza celular/PC)
- 1 herói inicial + desbloqueio do 2º (nível 10); 4 vocações jogáveis
- 6 hunts com bestiário em 3 estágios
- Fila automática de bosses (10 cargas/dia) + boss diário solo
- Loot com 6 raridades e afixos; refino +1 a +10 sem quebra
- Mercado entre jogadores por gold e Runas (taxa 8%/5%), histórico de preços, ordens de compra
- Offline 10h/60% grátis, 24h/100% VIP; daily reward 30 dias; 3 missões diárias
- VIP + venda de Runas via Pix; cosméticos básicos
- Ranking de poder e riqueza; chat global e de mercado
- Painel do dono: telemetria de economia (preços, gold, volume) para otimização contínua

**Fora da V1, de propósito:** clã, world boss, grupo de hunt, prestígio, eventos sazonais, vitrine de RMT. MVP enxuto lança rápido e prova o loop; cada sistema a mais é um mês a mais sem jogador.

### V2 — Social e retenção
Clã com buffs e sede evolutiva, world boss semanal, prestígio, especializações de classe nível 60, eventos de fim de semana, hunts 7-9.

### V3 — Economia madura
Grupo de hunt, vitrine oficial de itens/contas com comissão, passe de evento sazonal, hunts 10+, cosméticos avançados, versão em inglês para abrir o mercado.

## 14. Riscos honestos

1. **Aquisição de jogadores (o maior risco, disparado).** Idle sem jogador é planilha. Mitigação: o dono já tem funis — @reinos.em.jogo (Instagram), Tudo Documentado e Mogli (YouTube), comunidades de Exori/Cute onde ele é conhecido. Lançamento para uma audiência pequena e fiel primeiro, feedback rápido, depois divulgação maior. O jogo também se divulga sozinho: ranking e mercado precisam de gente, e jogador traz jogador se o loop for bom.
2. **IP da CipSoft.** Mitigação: arte, nomes, monstros e mundo 100% originais; Tibia é inspiração de sistema, não fonte de asset. O Canary/OTClient do Drive é referência de estudo, nunca distribuído com o jogo.
3. **Custo de servidor.** Mitigação: arquitetura idle é barata por natureza (seção 12); começa em R$ 0 e só gasta quando houver receita. Nunca ligar o Canary 24/7 como base — foi a decisão certa não ir por esse caminho.
4. **Balanceamento/economia quebrada.** Mitigação: telemetria desde o dia 1, torneiras de ajuste (taxa, custo de refino) sem nerfar jogador, e o dono como primeiro testador de elite — se ele conseguir quebrar a economia, a gente descobre antes do público.
5. **Trapaça/RMT externo.** Mitigação: servidor autoritativo, canal oficial de troca, logs de transação (seções 11-12).

## 15. Decisões do Vinicius

Só três coisas são suas; o resto está decidido e justificado acima.

1. **Nome final:** Runa Idle (recomendado), Vale Idle ou Thalor Idle.
2. **Tema visual:** pixel art caprichada (recomendado) ou ilustração 2D limpa.
3. **Postura de monetização:** modelo equilibrado da seção 11 (recomendado), mais agressivo ou mais leve.

Com essas três respostas, o próximo passo é montar o repositório no GitHub e começar a V1 pelo loop central: herói caçando, loot caindo, refino subindo.

---

## Decisões travadas pelo Vinicius — 2026-12-12

1. **Nome: Runa Idle.** (recomendação aceita)
2. **Gráficos: Tibia, usando os assets que já estão na pasta do projeto no Drive** ("nem sei" — Canary/OTClient). Ordem expressa do Vinicius: não usar outro gráfico, não inventar arte nova. Isso substitui a recomendação de arte original/pixel art da seção de tema visual. Risco registrado: os sprites são propriedade da CipSoft; servidores OT operam nessa zona cinzenta há anos, mas monetização e visibilidade aumentam a exposição a takedown/reivindicação. Decisão consciente do dono do projeto. Caminho técnico: extrair os sprites (.spr/.dat e imagens do OTClient) da pasta, converter para sprite sheets PNG + metadados e renderizar no frontend web em canvas.
3. **Monetização: equilibrada, do jeito desenhado na seção 11.** (recomendação aceita)
