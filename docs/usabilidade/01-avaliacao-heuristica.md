# Avaliação heurística · Trilha Rali

**Método:** inspeção pelas 10 heurísticas de Nielsen, com o app rodando localmente (`npm run dev`) e percorrido por script de navegador em dois tamanhos de tela: celular (Pixel 7, 412 px) e desktop (1366 × 768).
**Data:** 10/12/2026 · **Versão avaliada:** commit `6f40a7f`
**Perfis cobertos:** aluno e professor.

## Escala de severidade

| Nível | Significado |
|---|---|
| 4 · Catástrofe | Impede a tarefa. Corrigir antes de usar com turma. |
| 3 · Alta | Atrapalha muito ou faz o usuário desistir. Prioridade. |
| 2 · Média | Causa dúvida ou retrabalho, mas o usuário contorna. |
| 1 · Baixa | Cosmético. Corrigir se sobrar tempo. |

## Limitação desta avaliação

O ambiente onde rodei o app **não alcança o servidor (Google Apps Script)**. Por isso, tudo o que depende do servidor (responder missões, ler etiqueta NFC, ranking ao vivo, debriefing, login do professor) **não foi avaliado aqui**. Isso foi aproveitado de propósito: vi como o app se comporta **quando a conexão falha**, situação comum em laboratório com Wi-Fi instável. Os fluxos que dependem do servidor viram tarefas do [plano de teste com usuários](02-plano-teste-usuarios.md).

---

## Problemas encontrados

### H-01 · Busca da turma fica em "Procurando…" para sempre (severidade 3) · ✅ corrigido

> **Correção:** depois de 5 s aparece "Está demorando: se a lista não aparecer, digite o seu nome abaixo.". Se a busca falhar (sem conexão ou token errado), aparece o motivo e o botão **Tentar de novo**. A busca também deixou de engolir o erro "sala não encontrada", que antes deixava a tela em "Procurando…" para sempre.

**Onde:** CTF Online, Cruzada Online e Quem sou eu? (tela de entrada).
**O que acontece:** ao digitar o token, aparece "Procurando a turma da sala…". Com o servidor fora, a mensagem continuou na tela por mais de **70 segundos**, sem erro e sem botão de tentar de novo. Existe um campo "Digite o seu nome" logo abaixo, mas nada diz ao aluno que ele pode usá-lo.
**Heurísticas:** 1 (visibilidade do estado do sistema), 9 (ajudar a reconhecer e recuperar erros).
**Sugestão:** limitar a busca ao mesmo prazo das outras chamadas (15 s) e então mostrar: "Não achamos a turma. Confira o token ou digite seu nome abaixo." com botão **Tentar de novo**.
**Código:** `src/components/ctf/CtfStudent.tsx:308`

![CTF procurando turma](img/03-ctf-procurando-turma.png)

### H-02 · Treino livre da Cruzada: espera longa sem explicação e erro sem saída (severidade 2) · ✅ corrigido

> **Correção:** depois de 5 s aparece "A conexão está lenta; continuamos tentando.", e o erro agora tem o botão **Tentar de novo**.
>
> **Retificação:** na primeira versão deste relatório, escrevi que a lista "nunca aparece". Medindo com mais calma, o erro aparece depois de cerca de 17 s (o app tenta 5 vezes antes de desistir). Por isso a severidade caiu de 3 para 2.

**Onde:** Cruzada Online › Treino livre.
**O que acontece:** sem servidor, ficam cerca de 17 s em "Carregando disciplinas…" sem explicação. Depois aparece um erro, mas sem botão para tentar de novo: o aluno precisa recarregar a página.
**Heurísticas:** 1, 9.
**Sugestão:** estado de erro com explicação e **Tentar de novo**. Desabilitar **Gerar cruzada** com o motivo escrito ao lado.

![Cruzada carregando](img/04-cruzada-carregando.png)

### H-03 · Entrada do Rali: cerca de 20 s só com o ícone girando, e erro fala em "CTF" (severidade 3) · ✅ corrigido

> **Correção:** depois de 5 s, o botão passa a dizer "Conectando ao servidor…". A mensagem de erro agora é "Sem conexão com o servidor. Verifique a internet e tente de novo." e vale para todos os jogos.

**Onde:** Rali NFC › Entrar na sala.
**O que acontece:** o botão mostra um ícone girando e fica desabilitado (bom). Mas levou de **10 a 25 s** até aparecer o erro, sem nenhum texto de progresso. Quando o erro aparece, diz **"Sem conexão com o servidor do CTF"**, embora o aluno esteja no **Rali**.
**Heurísticas:** 1, 4 (consistência), 9.
**Sugestão:** depois de uns 5 s, trocar o texto do botão para "Conectando ao servidor…". Usar uma mensagem neutra: "Sem conexão com o servidor. Verifique a internet e tente de novo."
**Código:** `src/utils/ctfApi.ts:113`

![Rali aguardando](img/02-rali-aguardando.png)

### H-04 · Avatar da equipe aparece como "E(" no telão (severidade 2) · ✅ corrigido

> **Correção:** as iniciais ignoram símbolos e palavras genéricas ("Equipe", "Time", "Grupo", "Dupla", "Turma"). "Equipe A (Alpha)" agora vira **AA**. Há testes automáticos em `src/components/common/rankUi.test.ts`.

**Onde:** Telão (modo local / demonstração), Top 5.
**O que acontece:** as iniciais são tiradas de "Equipe A (Alpha)" e viram **"E("** em todas as equipes. As cinco ficam com o mesmo avatar, que não serve para diferenciar.
**Heurísticas:** 4, 8 (estética e design minimalista).
**Sugestão:** ignorar a palavra "Equipe" e símbolos ao gerar as iniciais (ex.: "AA" ou "A"), ou usar a cor e o número da equipe.

![Telão desktop](img/05-telao-desktop.png)

### H-05 · Números de missões que não batem (severidade 2) · ✅ corrigido em parte

> **Correção:** com 0 XP, a barra da "Classificação Geral" agora fica vazia.
>
> **Sobre o 326:** não é defeito. O telão do Rali local conta todas as missões da base, inclusive as que ficam fora do catálogo de 281 descrito no README. São 281 do catálogo mais as 45 missões RPG de Banco de Dados ("A Saga do Reino dos Dados"). O README agora explica a diferença.

**Onde:** Telão.
**O que acontece:** o telão mostra **"0 de 326 missões"**, enquanto o README e a página Sobre falam em **281 missões**. Na "Classificação Geral", a barra de progresso aparece **parcialmente preenchida com 0 XP**.
**Heurísticas:** 1, 4.
**Sugestão:** o total deveria ser o número de missões **da sala**, não do catálogo. Com 0 XP, a barra deve ficar vazia.
**A confirmar:** pode ser só um efeito dos dados de demonstração.

### H-06 · Instrução do "Como jogar" não bate com o formulário (severidade 2) · ✅ corrigido

> **Correção:** no CTF e no Quem sou eu?, o passo 1 agora diz "Digite o token da sala que o professor mostrou e toque no seu nome na lista da turma.". As duas formas de entrar do Desvendando continuam como hipótese para o teste com usuários.

**Onde:** CTF Online e Quem sou eu?
**O que acontece:** o passo 1 diz "Entre com o seu curso e nome (pelo HUB) e digite o token". O formulário pede **token** e depois **escolher o nome na lista**, sem falar de curso nem de HUB. No Desvendando aparecem **duas** formas de entrar ("Entrar com meu curso e nome" e o token), e não fica claro qual usar primeiro.
**Heurísticas:** 2 (correspondência com o mundo real), 4.
**Sugestão:** um único texto, na ordem em que o aluno faz as coisas: "1. Digite o token que o professor mostrou. 2. Toque no seu nome."

![Modal Como jogar](img/06-como-jogar-modal.png)

### H-07 · Muitas escolhas antes de começar (severidade 2)

**Onde:** entrada do CTF, Cruzada, Quem sou eu? e Desvendando.
**O que acontece:** antes de jogar, o aluno vê o token, a "Cabine do piloto" e **12 capacetes**. No celular, o botão **Entrar na sala** fica abaixo da dobra. A metáfora de piloto, cabine e capacete é divertida, mas aumenta o que o aluno precisa entender no primeiro uso.
**Heurísticas:** 6 (reconhecer em vez de lembrar), 8.
**Sugestão:** escolher um capacete automaticamente, com um link "trocar capacete". **Verificar no teste com usuários** se os alunos gostam ou se acham que atrapalha.

### H-08 · Termos técnicos na entrada do professor (severidade 2) · ✅ corrigido

> **Correção:** a ajuda agora diz que a chave "apareceu uma única vez quando a planilha da Trilha Rali foi configurada (ela não fica salva na planilha). Sem ela? Fale com quem configurou a planilha.". A mesma ajuda dentro de **Banco de perguntas** continua técnica, de propósito: quem abre essa tela é quem administra a planilha.

**Onde:** Área do professor › chave do banco.
**O que acontece:** a ajuda diz "chave de 20 caracteres gerada pelo **setupBanco** no **Apps Script**". Para um professor de outra área, isso não explica onde achar a chave.
**Heurísticas:** 2, 10 (ajuda e documentação).
**Sugestão:** "A chave está na planilha da Trilha Rali, aba Config, célula X", ou um link "Onde encontro minha chave?".

![Chave do professor](img/07-chave-professor.png)

### H-09 · Dados fictícios no modo local sem aviso (severidade 2) · ✅ corrigido

> **Correção:** enquanto as equipes forem as do exemplo, aparece no topo: "Sala de exemplo: as equipes e os alunos desta tela são fictícios. Para a sua turma, troque as equipes no botão Equipes do telão ou abra uma sala pelo painel do professor.". O aviso some quando o professor troca as equipes.

**Onde:** `#/professor/local`.
**O que acontece:** a tela abre com "Rali Oficial - Turma 2026.1 (Lab 01)", 10 equipes e nomes de alunos (Lucas Silva, Maria Clara…). Nada indica que é uma **demonstração**. Um professor pode achar que são dados reais ou projetar isso para a turma.
**Heurísticas:** 1.
**Sugestão:** faixa fixa "Modo demonstração: dados de exemplo".

### H-10 · ~~Modais sem semântica de diálogo~~ · ❌ não era problema (retificado)

> **Retificação:** o modal "Como jogar" já tem `role="dialog"`, `aria-modal="true"` e `aria-labelledby`, e leva o foco para o botão **Entendi** ao abrir. Meu script tinha feito a verificação **depois** de fechar o modal com Esc, por isso não achou os atributos. O texto original fica abaixo, riscado, só como registro.


**Onde:** "Como jogar" (todos os jogos).
~~**O que acontece:** o modal fecha com Esc, mas não tem `role="dialog"` nem `aria-modal="true"`.~~

### H-11 · ~~Teclado do celular no campo de token~~ · ❌ não era problema (retificado)

> **Retificação:** os três campos de token já tinham `autoCapitalize="characters"`; meu script não conferiu esse atributo. Mesmo assim, aproveitei para desligar o corretor ortográfico nesses campos (`autoCorrect="off"` e `spellCheck={false}`), porque ele pode sublinhar ou "corrigir" o token. O texto original fica abaixo, riscado.


**Onde:** campos "Token da sala".
~~**O que acontece:** o campo não tem `autocapitalize="characters"`.~~

---

## Pontos positivos

- **Alvos de toque adequados:** nenhum botão da tela inicial do celular tem menos de 44 px.
- **Foco visível no teclado**, em ordem lógica: logo › menu › jogos › Estudos › Área do professor › cartões.
- **Rótulos ligados aos campos** (`<label>` envolvendo o `<input>`) e `lang="pt-BR"` na página.
- **Prevenção de erro:** **Entrar na sala** só é liberado com os campos obrigatórios preenchidos.
- **Liberdade do usuário:** o aviso "Voltar depois com o mesmo nome continua de onde você parou" reduz a ansiedade de quem fecha a aba sem querer.
- **Ajuda contextual:** o botão **?** em cada jogo reabre o "Como jogar".
- **Leitura de etiqueta por link** (`#/tag/tag_07`): o aviso "Etiqueta lida. Entre na sala e a missão abre sozinha." é claro.
- A tela inicial segue um padrão visual consistente: uma cor por jogo, o tipo de jogo (individual, dupla, equipe) e o botão **Jogar**.

## Resumo e prioridade

| ID | Problema | Sev. | Heurísticas |
|---|---|:-:|---|
| H-01 | Busca da turma sem prazo nem erro ✅ | 3 | 1, 9 |
| H-02 | Treino livre: espera longa e erro sem saída ✅ | 2 | 1, 9 |
| H-03 | Rali: espera longa e erro fala em "CTF" ✅ | 3 | 1, 4, 9 |
| H-04 | Avatar "E(" no telão ✅ | 2 | 4, 8 |
| H-05 | 326 vs 281 missões; barra cheia com 0 XP ✅ em parte | 2 | 1, 4 |
| H-06 | "Como jogar" diferente do formulário ✅ | 2 | 2, 4 |
| H-07 | Muitas escolhas antes de jogar | 2 | 6, 8 |
| H-08 | Jargão na chave do professor ✅ | 2 | 2, 10 |
| H-09 | Modo local sem aviso de demonstração ✅ | 2 | 1 |
| H-10 | ~~Modal sem `role="dialog"`~~ ❌ não era problema | — | — |
| H-11 | ~~Teclado minúsculo no token~~ ❌ não era problema | — | — |

✅ = corrigido no mesmo branch, depois desta avaliação. ❌ = apontado por engano e retificado.

**Situação:** dos 9 problemas reais, 8 foram corrigidos (o H-05 só em parte). Fica aberto o **H-07** (escolhas antes de jogar), que depende da opinião dos alunos e vai para o teste com usuários.

**Padrão principal:** o app trata bem o caminho feliz, mas **falhas de conexão ficam sem resposta** (H-01 a H-03). Em laboratório com Wi-Fi instável, é o que mais deve gerar chamados de "professor, travou".
