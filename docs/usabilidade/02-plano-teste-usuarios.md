# Plano de teste de usabilidade com usuários · Trilha Rali

## 1. Objetivos

1. Verificar se **alunos** conseguem entrar numa sala e jogar cada modo **sem ajuda do professor**.
2. Verificar se **professores** conseguem preparar, conduzir e encerrar uma aula **sozinhos**.
3. Confirmar se as correções feitas depois da [avaliação heurística](01-avaliacao-heuristica.md) resolvem o problema para usuários reais, principalmente nas falhas de conexão (H-01 a H-03), e investigar a entrada com cabine e capacete (H-07), que ainda está aberta.
4. Medir a satisfação com a escala SUS, para comparar com versões futuras.

## 2. Perguntas de pesquisa (hipóteses)

| # | Hipótese | Vem de |
|---|---|---|
| Q1 | Com os novos avisos ("Está demorando…", "Tentar de novo"), o aluno sabe se deve esperar, tentar de novo ou chamar o professor quando a conexão falha. | H-01, H-02, H-03 (corrigidos) |
| Q2 | Escolher o capacete atrasa a entrada, mas os alunos gostam e consideram parte do jogo. | H-07 |
| Q3 | O "Como jogar" não é lido; o aluno fecha e tenta direto. | H-06 (texto corrigido) |
| Q4 | Com a nova ajuda, o professor entende o que é a chave do banco e o que fazer se não a tiver. | H-08 (corrigido) |
| Q5 | No telão, com as novas iniciais, a turma identifica as equipes pelo avatar. | H-04 (corrigido) |
| Q6 | O seletor em árvore (Disciplina › Assunto › Pergunta) permite montar uma sala em menos de 5 min. | — |

## 3. Participantes

| Perfil | Quantidade | Critérios |
|---|---|---|
| Alunos | **5 a 8** | Turmas que vão usar a plataforma; misturar quem já jogou e quem nunca jogou; pelo menos 2 com celular Android com NFC. |
| Professores | **3 a 5** | Pelo menos 1 **fora da área de informática** e 1 que nunca usou a plataforma. |

Cinco participantes por perfil costumam revelar a maior parte dos problemas graves. Se possível, faça duas rodadas de 5: a segunda depois das correções.

> **Pesquisa com seres humanos:** se os dados forem para artigo ou tese, o estudo precisa passar pelo **Comitê de Ética (CEP)**, com TCLE, e TALE para alunos menores de idade com autorização dos responsáveis. Para uso só interno, ainda assim peça consentimento para gravar a tela e o áudio.

## 4. Ambiente e materiais

- Laboratório real, no horário de aula, para ter a rede e o barulho de verdade.
- Celulares dos próprios alunos (Android com NFC e iPhone) e PCs do laboratório.
- Projetor com o telão.
- Etiquetas NFC e QR codes de uma sala de teste.
- Uma **sala de teste já criada**, com token conhecido, missões das 5 disciplinas e Console SQL e Terminal Linux liberáveis.
- Gravação: espelhar a tela do celular (ou filmar por cima do ombro) e gravar a tela do professor.
- Cronômetro e **ficha de observação** (seção 9).

**Papéis da equipe de teste**

- **Moderador:** lê o roteiro e conduz. Não ajuda o participante.
- **Observador(es):** anotam tempo, erros e falas na ficha.

## 5. Roteiro da sessão (cerca de 40 min)

1. **Boas-vindas (3 min).** "Estamos testando o sistema, não você. Não existe resposta errada."
2. **Consentimento (2 min).**
3. **Perfil (3 min).** Idade, curso e ano, celular usado, se já jogou a Trilha Rali.
4. **Pensar em voz alta (2 min).** Peça para o participante dizer o que está pensando enquanto usa o sistema. Faça uma demonstração rápida com outro site.
5. **Tarefas (20 a 25 min).** Seções 6 e 7. Depois de cada tarefa, aplique a pergunta SEQ.
6. **Questionário SUS (3 min).** Seção 8.
7. **Entrevista final (5 min).**
   - "O que foi mais fácil? E o mais difícil?"
   - "Em algum momento você achou que o sistema travou?"
   - "Se pudesse mudar uma coisa, o que mudaria?"

**Regras do moderador**

- Não ensine o caminho. Se o participante perguntar "onde eu clico?", responda: "Onde você acha que seria?"
- Ajude só depois de **3 min** travado na mesma tarefa, ou se ele desistir. Registre como **falha com ajuda**.

## 6. Tarefas do aluno

Leia o cenário em voz alta, sem usar os nomes dos botões.

| # | Cenário (o que o moderador fala) | Sucesso quando… | Tempo-alvo |
|---|---|---|---|
| A1 | "O professor mostrou este token no quadro. Entre no Rali com a sua equipe." | Está na sala, com o nome da equipe | 1 min |
| A2 | "Tem uma etiqueta na sua mesa. Leia e responda a missão." (NFC; repetir com QR) | Resposta enviada e retorno visto | 2 min |
| A3 | "Leia de novo a mesma etiqueta. O que aconteceu?" | Entende que a etiqueta já foi resolvida | 30 s |
| A4 | "Agora entre no CTF Online com o seu nome." | Entrou com o nome certo da lista | 1 min 30 s |
| A5 | "Resolva esta fase. Ela pede o Console SQL." | Abriu o console, executou a consulta e acertou | 4 min |
| A6 | "Envie esta resposta errada de propósito. O que você entendeu da mensagem?" | Entende o erro e a espera de 3 s | 30 s |
| A7 | **Conexão falha:** ative o modo avião logo antes de "Entrar na sala". "Entre na sala." | Percebe que é a conexão e sabe o que fazer | — (observar) |
| A8 | "Feche o navegador e volte para onde você estava." | Retomou com o mesmo progresso | 1 min |
| A9 | "Treine sozinho uma cruzada de Banco de Dados." | Gerou a grade e preencheu 1 palavra | 2 min |
| A10 | Em dupla: "Desvendem o caso que o professor liberou." | Entraram como piloto e copiloto e fizeram uma acusação | 5 min |
| A11 | "Jogue uma rodada do Quem sou eu?" | Arriscou um palpite e pediu dica | 2 min |
| A12 | "O professor liberou o gabarito. Veja por que você errou a missão X." | Achou a explicação | 1 min |

## 7. Tarefas do professor

| # | Cenário | Sucesso quando… | Tempo-alvo |
|---|---|---|---|
| P1 | "Entre na área do professor." (entregue a chave **impressa** e observe se ele sabe **onde** digitar) | Logado | 1 min |
| P2 | "Monte uma sala de Rali com 10 perguntas de JOINs e 5 de permissões Linux." | Sala criada com as 15 perguntas | 5 min |
| P3 | "Faça os alunos entrarem: mostre o token e o link." | Token ou QR projetado | 1 min |
| P4 | "Comece a aula com 30 minutos e projete o ranking em tela cheia." | Cronômetro rodando, tela cheia | 1 min |
| P5 | "Uma equipe pediu mais tempo. Dê 5 minutos a mais para a turma." | +5 min aplicado | 20 s |
| P6 | "Libere o Console SQL para os alunos." | Liberado | 30 s |
| P7 | "A Equipe B ganhou 10 pontos por bom comportamento. Dê os pontos." | XP ajustado **na equipe certa** | 30 s |
| P8 | "Encerre a aula e libere o gabarito comentado." | Sala encerrada e debriefing liberado | 1 min |
| P9 | "Qual foi a pergunta que a turma mais errou?" | Resposta correta | 2 min |
| P10 | "Cadastre esta pergunta sua no banco." (entregue um CSV pronto) | Pergunta importada e ativa | 4 min |
| P11 | "Encontre a sala da semana passada." | Abriu pelo histórico | 1 min |

Para P7, observe se o professor clica no **+/−** da equipe errada e se existe como desfazer (heurística 5, prevenção de erros).

## 8. Métricas

| Métrica | Como medir | Meta |
|---|---|---|
| **Taxa de sucesso** | Sucesso = 1, sucesso com ajuda = 0,5, falha = 0 | ≥ 80% por tarefa |
| **Tempo na tarefa** | Cronômetro, do fim do cenário até o critério de sucesso | ≤ tempo-alvo |
| **Erros** | Cliques ou caminhos errados, voltas, toques em áreas não clicáveis | Contagem por tarefa |
| **SEQ** (depois de cada tarefa) | "No geral, essa tarefa foi: 1 = muito difícil … 7 = muito fácil" | Média ≥ 5,5 |
| **SUS** (no fim) | 10 itens abaixo | ≥ 68 (média de mercado); ≥ 80 é excelente |

### Questionário SUS (1 = discordo totalmente … 5 = concordo totalmente)

1. Eu acho que gostaria de usar este sistema com frequência.
2. Eu achei o sistema desnecessariamente complexo.
3. Eu achei o sistema fácil de usar.
4. Eu acho que precisaria de ajuda de uma pessoa técnica para usar o sistema.
5. Eu achei que as várias funções do sistema estão bem integradas.
6. Eu achei que o sistema tem muita inconsistência.
7. Eu imagino que a maioria das pessoas aprenderia a usar este sistema rapidamente.
8. Eu achei o sistema muito complicado de usar.
9. Eu me senti confiante usando o sistema.
10. Eu precisei aprender muitas coisas antes de conseguir usar o sistema.

**Cálculo:** nos itens ímpares, use (nota − 1); nos pares, use (5 − nota). Some os 10 valores e multiplique por 2,5. O resultado vai de 0 a 100.

## 9. Ficha de observação (uma por participante)

```text
Participante: ____  Perfil: aluno / professor  Aparelho: ____________  Data: __/__/____

Tarefa | Início | Fim | Resultado (S / S-ajuda / F) | Erros | SEQ | Falas e comportamentos marcantes
-------|--------|-----|----------------------------|-------|-----|---------------------------------
A1     |        |     |                            |       |     |
A2     |        |     |                            |       |     |
...

Problemas observados:
# | Tela | O que aconteceu | Heurística | Severidade (1-4) | Quantos participantes
```

## 10. Análise e relatório

1. Junte as fichas numa planilha com uma linha por participante × tarefa.
2. Calcule, por tarefa, a taxa de sucesso, o tempo médio, o SEQ médio e o SUS geral (aluno e professor separados).
3. Para cada problema, registre **quantos participantes** passaram por ele e a severidade. Prioridade = severidade × frequência.
4. Responda Q1 a Q6 da seção 2 com evidências (trechos de fala e vídeo).
5. Recomendações em ordem de prioridade, cada uma ligada a um problema.
6. **Reteste** as tarefas que ficaram abaixo da meta depois das correções.

## 11. Teste-piloto

Faça **uma sessão piloto** com um colega antes das sessões reais. Ela serve para ajustar o tempo, testar a gravação e verificar se os cenários estão claros.
