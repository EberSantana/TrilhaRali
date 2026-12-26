/**
 * Masmorra dos Dados: campanha de RPG cooperativo de Banco de Dados (SQL).
 * A equipe desce 4 andares; em cada andar escolhe 2 portas e enfrenta o guardião. Monstros são consultas SQL
 * executadas de verdade (sql.js) sobre o banco BANCO_MASMORRA_SQL; armadilhas e baús são perguntas de conceito.
 * Jogo de treino: as consultas-modelo ficam no próprio código. masmorra.test.ts roda cada uma no SQLite real.
 * História e personagens próprios do Prof. Eber Santana (não reproduzem nenhum jogo comercial).
 */

export const BANCO_MASMORRA_SQL = `
CREATE TABLE guildas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cidade TEXT NOT NULL);
INSERT INTO guildas VALUES
 (1,'Guarda de Pedra','Rochedo'),(2,'Círculo Arcano','Lumen'),(3,'Sombras do Vale','Vale Escuro'),(4,'Ordem da Aurora','Lumen');

CREATE TABLE herois (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, classe TEXT NOT NULL, nivel INTEGER NOT NULL, ouro INTEGER NOT NULL,
  guilda_id INTEGER REFERENCES guildas(id));
INSERT INTO herois VALUES
 (1,'Aria','Guerreiro',7,120,1),(2,'Bento','Mago',5,340,2),(3,'Cora','Ladino',9,75,3),(4,'Davi','Clérigo',3,60,4),
 (5,'Elis','Mago',8,510,2),(6,'Fábio','Guerreiro',2,15,1),(7,'Gaia','Ladino',6,230,3),(8,'Heitor','Clérigo',10,90,4),
 (9,'Íris','Arqueiro',4,180,NULL),(10,'Juno','Guerreiro',7,0,1);

CREATE TABLE monstros (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, tipo TEXT NOT NULL, nivel INTEGER NOT NULL, vida INTEGER NOT NULL, andar INTEGER NOT NULL);
INSERT INTO monstros VALUES
 (1,'Rato Gigante','Fera',1,8,1),(2,'Esqueleto Guardião','Morto-vivo',3,20,1),(3,'Limo Ácido','Gosma',2,15,1),
 (4,'Goblin Ladrão','Humanoide',3,18,2),(5,'Aranha das Sombras','Fera',5,30,2),(6,'Zumbi Escriba','Morto-vivo',4,35,2),
 (7,'Golem de Ferro','Construto',8,90,3),(8,'Ogro Ferreiro','Humanoide',7,80,3),(9,'Fantasma do Índice','Morto-vivo',6,40,3),
 (10,'Basilisco','Fera',9,110,4),(11,'Lich das Junções','Morto-vivo',12,150,4),(12,'Dragão do Esquema','Dragão',15,300,4);

CREATE TABLE itens (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, tipo TEXT NOT NULL, preco INTEGER NOT NULL, raridade TEXT NOT NULL,
  dono_id INTEGER REFERENCES herois(id));
INSERT INTO itens VALUES
 (1,'Espada Curta','Arma',50,'Comum',6),(2,'Cajado de Carvalho','Arma',80,'Comum',2),(3,'Adaga Silenciosa','Arma',120,'Rara',3),
 (4,'Poção de Vida','Poção',25,'Comum',NULL),(5,'Escudo de Torre','Armadura',150,'Rara',1),(6,'Anel da Consulta','Joia',400,'Lendária',5),
 (7,'Arco Élfico','Arma',220,'Rara',9),(8,'Elmo de Bronze','Armadura',60,'Comum',10),(9,'Poção de Mana','Poção',30,'Comum',2),
 (10,'Amuleto da Aurora','Joia',300,'Épica',8),(11,'Manto das Sombras','Armadura',180,'Épica',7),(12,'Martelo Sagrado','Arma',260,'Épica',4),
 (13,'Pergaminho do JOIN','Pergaminho',90,'Rara',NULL),(14,'Corda Élfica','Ferramenta',15,'Comum',NULL),(15,'Lanterna Eterna','Ferramenta',45,'Comum',7);

CREATE TABLE missoes (id INTEGER PRIMARY KEY, heroi_id INTEGER NOT NULL REFERENCES herois(id), monstro_id INTEGER NOT NULL REFERENCES monstros(id),
  recompensa INTEGER NOT NULL, concluida INTEGER NOT NULL);
INSERT INTO missoes VALUES
 (1,1,2,40,1),(2,1,7,200,0),(3,2,3,30,1),(4,3,5,120,1),(5,3,4,60,1),(6,5,9,150,1),(7,5,11,500,0),(8,6,1,10,1),
 (9,7,5,110,1),(10,8,6,80,1),(11,8,10,300,1),(12,9,4,60,0),(13,10,2,40,1),(14,2,9,140,0),(15,3,8,180,1),(16,4,1,10,1);
`;

/** Tabelas e colunas, para a "ficha do banco" que o aluno consulta durante o jogo. */
export const TABELAS_MASMORRA: { nome: string; colunas: string; sobre: string }[] = [
  { nome: 'herois', colunas: 'id, nome, classe, nivel, ouro, guilda_id', sobre: 'os aventureiros do reino' },
  { nome: 'guildas', colunas: 'id, nome, cidade', sobre: 'as guildas a que os heróis pertencem' },
  { nome: 'monstros', colunas: 'id, nome, tipo, nivel, vida, andar', sobre: 'as criaturas de cada andar da masmorra' },
  { nome: 'itens', colunas: 'id, nome, tipo, preco, raridade, dono_id', sobre: 'o tesouro; dono_id aponta para herois.id (NULL = sem dono)' },
  { nome: 'missoes', colunas: 'id, heroi_id, monstro_id, recompensa, concluida', sobre: 'quem enfrentou qual monstro; concluida = 1 (sim) ou 0 (não)' },
];

export interface Opcao {
  t: string;
  ok?: boolean;
  /** por que esta opção está certa ou errada (aparece depois da resposta) */
  pq: string;
}
/** Erro comum numa resposta curta e a explicação de por que está errado. */
export interface ErroComum {
  r: string;
  pq: string;
}
export type Desafio =
  | { tipo: 'sql'; enunciado: string; ref: string; ordem?: boolean; dica: string; explica: string }
  | { tipo: 'mc'; enunciado: string; opcoes: Opcao[]; dica?: string; explica: string }
  /** resposta curta digitada (número, atalho, fórmula, comando); `aceitas[0]` é a forma mostrada na revisão */
  | { tipo: 'texto'; enunciado: string; aceitas: string[]; comuns?: ErroComum[]; dica: string; explica: string; placeholder?: string };

export type TipoSala = 'monstro' | 'armadilha' | 'bau' | 'guardiao' | 'chefe';
export interface Sala {
  id: string;
  andar: number;
  tipo: TipoSala;
  nome: string;
  /** o que a equipe percebe diante da porta, antes de entrar */
  porta: string;
  intro: string;
  vitoria: string;
  /** corações perdidos a cada ataque errado */
  dano: number;
  desafios: Desafio[];
}
export interface Andar {
  n: number;
  nome: string;
  assunto: string;
  intro: string;
  salas: string[];
  guardiao: string;
}

export interface Classe {
  id: 'guardiao' | 'arcanista' | 'batedor' | 'curandeiro';
  nome: string;
  poder: string;
  cor: string;
}
export const CLASSES: Classe[] = [
  { id: 'guardiao', nome: 'Guardião do Esquema', poder: 'Começa com 13 corações em vez de 10.', cor: '#E11D48' },
  { id: 'arcanista', nome: 'Arcanista das Consultas', poder: 'Começa com 5 dicas em vez de 3.', cor: '#7C3AED' },
  { id: 'batedor', nome: 'Batedor dos Índices', poder: 'Vê o que há atrás de cada porta antes de escolher.', cor: '#0E9F45' },
  { id: 'curandeiro', nome: 'Curandeiro da Integridade', poder: 'Recupera 2 corações ao vencer cada guardião.', cor: '#1D6FE0' },
];

const S = (s: Sala) => s;

export const SALAS: Sala[] = [
  /* ---------------- Andar 1: Os Salões do SELECT ---------------- */
  S({
    id: 'a1-rato', andar: 1, tipo: 'monstro', nome: 'Rato Gigante', dano: 1,
    porta: 'Uma porta roída na base. Algo guincha lá dentro.',
    intro: 'Um rato do tamanho de um cão bloqueia o corredor. Ele só foge se vocês provarem que conhecem os habitantes deste andar.',
    vitoria: 'O rato reconhece o próprio nome na lista e foge por um buraco na parede.',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste o **nome** e o **nivel** de todos os monstros do **andar 1**.',
      ref: 'SELECT nome, nivel FROM monstros WHERE andar = 1;',
      dica: 'Use SELECT com as duas colunas e um WHERE na coluna andar.',
      explica: 'SELECT escolhe as colunas (nome, nivel) e WHERE andar = 1 guarda só as linhas do primeiro andar.',
    }],
  }),
  S({
    id: 'a1-limo', andar: 1, tipo: 'monstro', nome: 'Limo Ácido', dano: 1,
    porta: 'Um cheiro azedo escorre por baixo desta porta.',
    intro: 'Uma gosma verde engole moedas. Ela só devolve o caminho a quem souber quem são os heróis mais ricos do reino.',
    vitoria: 'O limo cospe as moedas na ordem certa e se encolhe num canto.',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste o **nome** e o **ouro** de todos os heróis, **do mais rico para o mais pobre**.',
      ref: 'SELECT nome, ouro FROM herois ORDER BY ouro DESC;', ordem: true,
      dica: 'ORDER BY ouro organiza pelo ouro. Para começar pelo maior, acrescente DESC.',
      explica: 'ORDER BY ouro DESC ordena do maior para o menor. Sem DESC, a ordem padrão (ASC) começa pelo menor.',
    }],
  }),
  S({
    id: 'a1-mimico', andar: 1, tipo: 'monstro', nome: 'Baú Mímico', dano: 1,
    porta: 'Atrás desta porta, um brilho dourado... talvez brilhante demais.',
    intro: 'O baú abre a boca cheia de dentes! Ele só se acalma se vocês disserem quais são os 3 tesouros mais caros do reino.',
    vitoria: 'O mímico fecha a boca satisfeito e vira um baú comum.',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre o **nome** e o **preco** dos **3 itens mais caros**, do mais caro para o mais barato.',
      ref: 'SELECT nome, preco FROM itens ORDER BY preco DESC LIMIT 3;', ordem: true,
      dica: 'Ordene pelo preço do maior para o menor e use LIMIT para ficar só com as primeiras linhas.',
      explica: 'ORDER BY preco DESC coloca os mais caros primeiro, e LIMIT 3 corta o resultado nas 3 primeiras linhas.',
    }],
  }),
  S({
    id: 'a1-armadilha', andar: 1, tipo: 'armadilha', nome: 'Piso das Lajotas', dano: 1,
    porta: 'O chão desta sala é feito de lajotas numeradas.',
    intro: 'Cada lajota tem uma palavra. Pisar na errada abre um buraco. A inscrição diz: "Numa tabela, cada LINHA é um...".',
    vitoria: 'Vocês atravessam pisando só nas lajotas certas.',
    desafios: [{
      tipo: 'mc', enunciado: 'Numa tabela de banco de dados, cada **linha** representa um...',
      opcoes: [
        { t: 'Registro (uma ocorrência, como um herói)', ok: true, pq: 'Cada linha guarda um registro: na tabela herois, uma linha é um herói.' },
        { t: 'Campo (atributo)', pq: 'Campo é a coluna: nome, nivel e ouro são campos.' },
        { t: 'Banco de dados inteiro', pq: 'O banco reúne várias tabelas; uma linha é bem menor que isso.' },
        { t: 'Tipo de dado', pq: 'Tipo de dado (INTEGER, TEXT) descreve o que cabe numa coluna, não uma linha.' },
      ],
      explica: 'Linha = registro; coluna = campo (atributo).',
    }],
  }),
  S({
    id: 'a1-bau', andar: 1, tipo: 'bau', nome: 'Baú do Escriba', dano: 0,
    porta: 'Uma sala silenciosa com um baú velho e uma inscrição na tampa.',
    intro: 'A tampa pergunta: "Qual comando escolhe as COLUNAS que aparecem no resultado?". Acertar abre o baú.',
    vitoria: 'O baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual parte da consulta escolhe as **colunas** que aparecem no resultado?',
      opcoes: [
        { t: 'SELECT', ok: true, pq: 'É no SELECT que você lista as colunas: SELECT nome, ouro ...' },
        { t: 'WHERE', pq: 'WHERE filtra LINHAS, não escolhe colunas.' },
        { t: 'FROM', pq: 'FROM diz de qual tabela os dados vêm.' },
        { t: 'ORDER BY', pq: 'ORDER BY só muda a ordem das linhas.' },
      ],
      explica: 'SELECT = colunas; FROM = tabela; WHERE = linhas; ORDER BY = ordem.',
    }],
  }),
  S({
    id: 'g1-esqueleto', andar: 1, tipo: 'guardiao', nome: 'Esqueleto Guardião', dano: 2,
    porta: 'A escada para o andar 2 é vigiada por ossos que se mexem.',
    intro: 'O Esqueleto Guardião ergue a lança: "Só passam os que conhecem os magos do reino!".',
    vitoria: 'O esqueleto se desmancha num monte de ossos. A escada para o andar 2 está livre!',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste o **nome** dos heróis da classe **Mago**.',
      ref: "SELECT nome FROM herois WHERE classe = 'Mago';",
      dica: "Texto vai entre aspas simples: WHERE classe = 'Mago'.",
      explica: "WHERE classe = 'Mago' compara a coluna com um texto, que precisa ficar entre aspas simples.",
    }],
  }),

  /* ---------------- Andar 2: As Catacumbas do Filtro ---------------- */
  S({
    id: 'b1-goblin', andar: 2, tipo: 'monstro', nome: 'Goblin Ladrão', dano: 1,
    porta: 'Risadinhas e tilintar de moedas atrás desta porta.',
    intro: 'O goblin só rouba itens baratos e comuns. Mostre a lista dele antes que ele mostre a sua!',
    vitoria: 'O goblin vê que vocês conhecem os alvos dele e foge pela janela.',
    desafios: [{
      tipo: 'sql', enunciado: "Liste **nome** e **preco** dos itens de raridade **'Comum'** que custam **até 50** (50 incluído).",
      ref: "SELECT nome, preco FROM itens WHERE raridade = 'Comum' AND preco <= 50;",
      dica: 'As duas condições precisam ser verdadeiras ao mesmo tempo: junte-as com AND. "Até 50" é <= 50.',
      explica: 'AND exige as duas condições ao mesmo tempo. "Até 50" inclui o 50, por isso <= e não <.',
    }],
  }),
  S({
    id: 'b2-aranha', andar: 2, tipo: 'monstro', nome: 'Aranha das Sombras', dano: 1,
    porta: 'Teias grossas cobrem esta passagem.',
    intro: 'A aranha teceu letras na teia: "C" e "E". Ela solta quem disser quais heróis têm o nome começando por essas letras.',
    vitoria: 'A teia se rasga e a aranha sobe para o teto.',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste o **nome** dos heróis cujo nome começa com a letra **C** ou com a letra **E**.',
      ref: "SELECT nome FROM herois WHERE nome LIKE 'C%' OR nome LIKE 'E%';",
      dica: "LIKE 'C%' significa: começa com C e depois qualquer coisa. Junte as duas condições com OR.",
      explica: "LIKE com % procura padrões ('C%' = começa com C). OR aceita a linha se qualquer uma das condições for verdadeira.",
    }],
  }),
  S({
    id: 'b3-zumbi', andar: 2, tipo: 'monstro', nome: 'Zumbi Escriba', dano: 1,
    porta: 'Um zumbi arrasta um livro de registros pelo chão.',
    intro: 'O zumbi procura itens perdidos, que não têm dono. Ajude-o e ele deixa vocês em paz.',
    vitoria: 'O zumbi anota os itens no livro e volta a dormir.',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste o **nome** dos itens que **não têm dono** (dono_id vazio).',
      ref: 'SELECT nome FROM itens WHERE dono_id IS NULL;',
      dica: 'Valor vazio no banco é NULL, e NULL não se compara com =. Use IS NULL.',
      explica: 'NULL significa "sem valor". dono_id = NULL nunca é verdadeiro; o certo é dono_id IS NULL.',
    }],
  }),
  S({
    id: 'b4-armadilha', andar: 2, tipo: 'armadilha', nome: 'Corredor das Lâminas', dano: 1,
    porta: 'Lâminas pendulares cortam o ar neste corredor.',
    intro: 'Uma placa avisa: "Só atravessa quem souber se BETWEEN 3 AND 6 inclui o 3 e o 6".',
    vitoria: 'As lâminas param no ritmo certo e vocês passam.',
    desafios: [{
      tipo: 'mc', enunciado: 'A condição **nivel BETWEEN 3 AND 6** inclui os heróis de nível 3 e de nível 6?',
      opcoes: [
        { t: 'Sim, inclui os dois extremos (3 e 6)', ok: true, pq: 'BETWEEN é inclusivo: equivale a nivel >= 3 AND nivel <= 6.' },
        { t: 'Não, só de 4 a 5', pq: 'Isso seria nivel > 3 AND nivel < 6. BETWEEN inclui as pontas.' },
        { t: 'Inclui o 3, mas não o 6', pq: 'BETWEEN trata as duas pontas do mesmo jeito: inclui ambas.' },
        { t: 'Depende da ordem das linhas', pq: 'A ordem das linhas não muda o resultado de um filtro.' },
      ],
      explica: 'BETWEEN a AND b é o mesmo que >= a AND <= b.',
    }],
  }),
  S({
    id: 'b5-bau', andar: 2, tipo: 'bau', nome: 'Baú das Feras', dano: 0,
    porta: 'Garras arranharam a madeira desta porta... mas há um baú lá dentro.',
    intro: 'O baú só abre para quem listar as criaturas de dois tipos: Fera e Gosma.',
    vitoria: 'O cadeado cai e o baú se abre!',
    desafios: [{
      tipo: 'sql', enunciado: "Liste o **nome** dos monstros do tipo **'Fera'** ou **'Gosma'**, usando **IN**.",
      ref: "SELECT nome FROM monstros WHERE tipo IN ('Fera', 'Gosma');",
      dica: "IN aceita uma lista: WHERE tipo IN ('Fera', 'Gosma').",
      explica: "tipo IN ('Fera','Gosma') é um jeito curto de escrever tipo = 'Fera' OR tipo = 'Gosma'.",
    }],
  }),
  S({
    id: 'g2-sentinela', andar: 2, tipo: 'guardiao', nome: 'Sentinela de Bronze', dano: 2,
    porta: 'Uma estátua de bronze guarda a escada para o andar 3.',
    intro: 'A Sentinela recruta heróis de nível médio e com algum ouro no bolso. "Quem são eles?", ressoa a voz metálica.',
    vitoria: 'A Sentinela abaixa o escudo e abre caminho para o andar 3!',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste o **nome** dos heróis com **nível entre 4 e 7** (incluídos) **e** com **mais de 100** de ouro.',
      ref: 'SELECT nome FROM herois WHERE nivel BETWEEN 4 AND 7 AND ouro > 100;',
      dica: 'Combine BETWEEN 4 AND 7 com ouro > 100 usando AND.',
      explica: 'nivel BETWEEN 4 AND 7 pega os níveis 4, 5, 6 e 7; AND ouro > 100 descarta quem tem 100 ou menos.',
    }],
  }),

  /* ---------------- Andar 3: A Forja das Agregações ---------------- */
  S({
    id: 'c1-golem', andar: 3, tipo: 'monstro', nome: 'Golem de Ferro', dano: 1,
    porta: 'O chão treme a cada passo de algo enorme lá dentro.',
    intro: 'O Golem é o inventariante da forja: quer saber quantos itens existem de cada raridade.',
    vitoria: 'O Golem confere a contagem e volta a ser uma pilha de metal.',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre cada **raridade** e **quantos itens** existem dela.',
      ref: 'SELECT raridade, COUNT(*) FROM itens GROUP BY raridade;',
      dica: 'COUNT(*) conta linhas. Para contar por raridade, agrupe com GROUP BY raridade.',
      explica: 'GROUP BY raridade junta as linhas de mesma raridade, e COUNT(*) conta quantas há em cada grupo.',
    }],
  }),
  S({
    id: 'c2-ogro', andar: 3, tipo: 'monstro', nome: 'Ogro Ferreiro', dano: 1,
    porta: 'Marteladas ecoam desta sala quente.',
    intro: 'O Ogro cobra pedágio: quer saber quanto ouro todos os heróis do reino somam juntos.',
    vitoria: 'O Ogro faz as contas nos dedos, concorda e volta para a bigorna.',
    desafios: [{
      tipo: 'sql', enunciado: 'Qual é a **soma do ouro** de todos os heróis?',
      ref: 'SELECT SUM(ouro) FROM herois;',
      dica: 'SUM(coluna) soma os valores de todas as linhas.',
      explica: 'SUM(ouro) soma a coluna ouro de todas as linhas e devolve um único valor.',
    }],
  }),
  S({
    id: 'c3-fantasma', andar: 3, tipo: 'monstro', nome: 'Fantasma do Índice', dano: 1,
    porta: 'Um frio estranho sai pela fechadura.',
    intro: 'O fantasma quer saber quão perigosos são os andares: a média de nível dos monstros de cada um.',
    vitoria: 'O fantasma anota as médias e atravessa a parede.',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre cada **andar** e a **média de nível** dos monstros daquele andar.',
      ref: 'SELECT andar, AVG(nivel) FROM monstros GROUP BY andar;',
      dica: 'AVG(nivel) calcula a média; agrupe por andar.',
      explica: 'GROUP BY andar forma um grupo por andar, e AVG(nivel) tira a média dos níveis de cada grupo.',
    }],
  }),
  S({
    id: 'c4-armadilha', andar: 3, tipo: 'armadilha', nome: 'Fornalha das Perguntas', dano: 1,
    porta: 'Chamas saem das frestas desta porta.',
    intro: 'A fornalha só apaga para quem souber a diferença entre WHERE e HAVING.',
    vitoria: 'O fogo baixa e vocês atravessam a fornalha.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para mostrar só os **grupos** com **COUNT(*) > 2**, depois do GROUP BY, usamos...',
      opcoes: [
        { t: 'HAVING COUNT(*) > 2', ok: true, pq: 'HAVING filtra os grupos depois de agrupar, então pode usar COUNT, SUM, AVG.' },
        { t: 'WHERE COUNT(*) > 2', pq: 'WHERE filtra linhas ANTES do agrupamento; nesse momento ainda não existe COUNT dos grupos.' },
        { t: 'ORDER BY COUNT(*) > 2', pq: 'ORDER BY só ordena; não tira nenhum grupo do resultado.' },
        { t: 'LIMIT 2', pq: 'LIMIT corta pelo número de linhas, não pela contagem de cada grupo.' },
      ],
      explica: 'WHERE filtra linhas antes do GROUP BY; HAVING filtra grupos depois dele.',
    }],
  }),
  S({
    id: 'c5-bau', andar: 3, tipo: 'bau', nome: 'Arsenal da Guarda', dano: 0,
    porta: 'Uma porta com o brasão de várias classes de heróis.',
    intro: 'O arsenal só abre para quem disser qual classe tem mais de 2 heróis.',
    vitoria: 'O arsenal se abre!',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre a **classe** e a **quantidade** de heróis, só das classes com **mais de 2** heróis.',
      ref: 'SELECT classe, COUNT(*) FROM herois GROUP BY classe HAVING COUNT(*) > 2;',
      dica: 'Agrupe por classe, conte com COUNT(*) e filtre os grupos com HAVING.',
      explica: 'GROUP BY classe conta os heróis de cada classe; HAVING COUNT(*) > 2 deixa só as classes com 3 ou mais.',
    }],
  }),
  S({
    id: 'g3-tesoureiro', andar: 3, tipo: 'guardiao', nome: 'Tesoureiro de Obsidiana', dano: 2,
    porta: 'Uma balança gigante guarda a descida para o último andar.',
    intro: 'O Tesoureiro só deixa passar quem souber quais heróis já ganharam mais de 100 em missões concluídas.',
    vitoria: 'A balança se equilibra. O caminho para o Labirinto das Junções se abre!',
    desafios: [{
      tipo: 'sql',
      enunciado: 'Na tabela **missoes**, some a **recompensa** das missões **concluídas** (concluida = 1) de cada **heroi_id** e mostre só quem somou **mais de 100**.',
      ref: 'SELECT heroi_id, SUM(recompensa) FROM missoes WHERE concluida = 1 GROUP BY heroi_id HAVING SUM(recompensa) > 100;',
      dica: 'Primeiro WHERE concluida = 1 (filtra linhas), depois GROUP BY heroi_id com SUM, e por fim HAVING SUM(...) > 100.',
      explica: 'WHERE tira as missões não concluídas antes de agrupar; GROUP BY soma por herói; HAVING mantém só os totais acima de 100.',
    }],
  }),

  /* ---------------- Andar 4: O Labirinto das Junções ---------------- */
  S({
    id: 'd1-basilisco', andar: 4, tipo: 'monstro', nome: 'Basilisco', dano: 1,
    porta: 'Estátuas de pedra com rostos assustados enfeitam esta entrada.',
    intro: 'O olhar do Basilisco petrifica quem não sabe de onde cada herói vem. Liguem cada herói à sua guilda!',
    vitoria: 'O Basilisco se vê refletido na lista e vira pedra.',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre o **nome do herói** e o **nome da guilda** dele (só heróis que têm guilda).',
      ref: 'SELECT h.nome, g.nome FROM herois h JOIN guildas g ON h.guilda_id = g.id;',
      dica: 'JOIN guildas ON herois.guilda_id = guildas.id liga as duas tabelas. Use apelidos (h e g) para escrever menos.',
      explica: 'O JOIN casa cada herói com a guilda cujo id é igual ao guilda_id dele. Quem não tem guilda (NULL) fica de fora no JOIN comum.',
    }],
  }),
  S({
    id: 'd2-armadilha', andar: 4, tipo: 'armadilha', nome: 'Ponte da Junção', dano: 1,
    porta: 'Uma ponte estreita sobre um abismo. Faltam algumas tábuas.',
    intro: 'Íris não tem guilda. A ponte só aguenta quem souber qual junção mostra todos os heróis, inclusive ela.',
    vitoria: 'As tábuas que faltavam aparecem e vocês cruzam a ponte.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual junção mostra **todos os heróis**, inclusive quem não tem guilda (com a guilda em branco)?',
      opcoes: [
        { t: 'herois LEFT JOIN guildas', ok: true, pq: 'LEFT JOIN mantém todas as linhas da tabela da esquerda (herois), mesmo sem par; a guilda vem NULL.' },
        { t: 'herois INNER JOIN guildas', pq: 'INNER JOIN só mostra quem tem par nas duas tabelas: Íris ficaria de fora.' },
        { t: 'herois CROSS JOIN guildas', pq: 'CROSS JOIN combina cada herói com TODAS as guildas, sem usar a ligação.' },
        { t: 'Não dá: é preciso um UPDATE', pq: 'Não é preciso mudar dados; basta escolher a junção certa na consulta.' },
      ],
      explica: 'INNER JOIN = só quem tem par; LEFT JOIN = todos da esquerda, com NULL quando não há par.',
    }],
  }),
  S({
    id: 'd3-lich', andar: 4, tipo: 'monstro', nome: 'Lich das Junções', dano: 2,
    porta: 'Uma luz roxa e fria pulsa atrás desta porta.',
    intro: 'O Lich exige a lista completa de heróis, com e sem guilda. Quem esquecer alguém vira esqueleto.',
    vitoria: 'O Lich não encontra nenhum herói esquecido e se desfaz em pó roxo.',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre o **nome de todos os heróis** e o **nome da guilda** de cada um, **incluindo** quem não tem guilda.',
      ref: 'SELECT h.nome, g.nome FROM herois h LEFT JOIN guildas g ON h.guilda_id = g.id;',
      dica: 'Troque o JOIN por LEFT JOIN, deixando herois à esquerda.',
      explica: 'LEFT JOIN mantém todos os heróis; quem não tem guilda aparece com NULL na coluna da guilda.',
    }],
  }),
  S({
    id: 'd4-bau', andar: 4, tipo: 'bau', nome: 'Cofre dos Donos', dano: 0,
    porta: 'Um cofre com etiquetas de nome penduradas em cada gaveta.',
    intro: 'Cada gaveta tem um item e uma etiqueta. O cofre abre quando vocês ligarem cada item ao seu dono.',
    vitoria: 'As gavetas se abrem uma a uma!',
    desafios: [{
      tipo: 'sql', enunciado: 'Mostre o **nome de cada item** e o **nome do herói dono** dele (só itens que têm dono).',
      ref: 'SELECT i.nome, h.nome FROM itens i JOIN herois h ON i.dono_id = h.id;',
      dica: 'A ligação é itens.dono_id = herois.id.',
      explica: 'dono_id é uma chave estrangeira que aponta para herois.id. O JOIN usa essa ligação para trazer o nome do dono.',
    }],
  }),
  S({
    id: 'chefe-dragao', andar: 4, tipo: 'chefe', nome: 'Dragão do Esquema', dano: 2,
    porta: 'O calor é insuportável. No fim do labirinto, algo enorme respira.',
    intro: 'O Dragão do Esquema desperta! Ele é o único monstro que nenhum herói jamais enfrentou. Vençam suas três provas.',
    vitoria: 'O Dragão do Esquema cai! A masmorra inteira se ilumina e o reino volta a confiar nos seus dados.',
    desafios: [
      {
        tipo: 'sql', enunciado: '**Prova 1 — O nome proibido.** Qual monstro **nenhum herói enfrentou** (não aparece em nenhuma missão)? Mostre o **nome**.',
        ref: 'SELECT m.nome FROM monstros m LEFT JOIN missoes ms ON ms.monstro_id = m.id WHERE ms.id IS NULL;',
        dica: 'Faça monstros LEFT JOIN missoes e fique só com as linhas em que a missão é NULL. Ou use NOT IN (SELECT monstro_id FROM missoes).',
        explica: 'O LEFT JOIN mantém todos os monstros; os que nunca apareceram em missoes ficam com as colunas da missão NULL. WHERE ... IS NULL pega só esses.',
      },
      {
        tipo: 'sql', enunciado: '**Prova 2 — O tesouro das guildas.** Mostre o **nome de cada guilda** e o **total de ouro** dos seus heróis, **do maior total para o menor**.',
        ref: 'SELECT g.nome, SUM(h.ouro) FROM guildas g JOIN herois h ON h.guilda_id = g.id GROUP BY g.id, g.nome ORDER BY SUM(h.ouro) DESC;', ordem: true,
        dica: 'JOIN de guildas com herois, GROUP BY a guilda, SUM(h.ouro) e ORDER BY o total DESC.',
        explica: 'Junte guildas e herois, agrupe por guilda, some o ouro de cada grupo e ordene pelo total do maior para o menor.',
      },
      {
        tipo: 'mc', enunciado: '**Prova 3 — O coração do esquema.** Em herois, a coluna **guilda_id** guarda o id de uma linha de guildas. Ela é uma...',
        opcoes: [
          { t: 'Chave estrangeira (FOREIGN KEY)', ok: true, pq: 'Chave estrangeira aponta para a chave primária de outra tabela e mantém a ligação íntegra.' },
          { t: 'Chave primária de herois', pq: 'A chave primária de herois é id: identifica cada herói. guilda_id pode repetir.' },
          { t: 'Índice único', pq: 'Vários heróis têm a mesma guilda; um índice único não deixaria repetir.' },
          { t: 'Coluna calculada', pq: 'O valor é guardado na tabela, não calculado a partir de outras colunas.' },
        ],
        explica: 'guilda_id é chave estrangeira: aponta para guildas.id e é a ligação usada no JOIN.',
      },
    ],
  }),
];

export const ANDARES: Andar[] = [
  {
    n: 1, nome: 'Os Salões do SELECT', assunto: 'SELECT, WHERE, ORDER BY e LIMIT',
    intro: 'A porta da Masmorra dos Dados range atrás de vocês. Tochas se acendem sozinhas: é o primeiro andar, os Salões do SELECT. Aqui tudo começa escolhendo colunas e linhas.',
    salas: ['a1-rato', 'a1-limo', 'a1-mimico', 'a1-armadilha', 'a1-bau'], guardiao: 'g1-esqueleto',
  },
  {
    n: 2, nome: 'As Catacumbas do Filtro', assunto: 'AND, OR, LIKE, IN, BETWEEN e IS NULL',
    intro: 'O ar fica úmido. Nas Catacumbas do Filtro, só sobrevive quem sabe separar exatamente as linhas certas.',
    salas: ['b1-goblin', 'b2-aranha', 'b3-zumbi', 'b4-armadilha', 'b5-bau'], guardiao: 'g2-sentinela',
  },
  {
    n: 3, nome: 'A Forja das Agregações', assunto: 'COUNT, SUM, AVG, GROUP BY e HAVING',
    intro: 'O calor da Forja das Agregações bate no rosto. Aqui as linhas são derretidas e viram totais, médias e contagens.',
    salas: ['c1-golem', 'c2-ogro', 'c3-fantasma', 'c4-armadilha', 'c5-bau'], guardiao: 'g3-tesoureiro',
  },
  {
    n: 4, nome: 'O Labirinto das Junções', assunto: 'JOIN, LEFT JOIN e chaves estrangeiras',
    intro: 'Corredores se cruzam em todas as direções: é o Labirinto das Junções. No fundo dele dorme o Dragão do Esquema.',
    salas: ['d1-basilisco', 'd2-armadilha', 'd3-lich', 'd4-bau'], guardiao: 'chefe-dragao',
  },
];

/** Uma campanha: disciplina, andares e salas. As salas de todas as campanhas têm ids únicos. */
export interface Campanha {
  id: 'sql' | 'info' | 'redes' | 'seg' | 'win' | 'linux' | 'sites' | 'bd2';
  titulo: string;
  disciplina: string;
  resumo: string;
  andares: Andar[];
  salas: Sala[];
  /** nomes das classes nesta campanha (os poderes são os mesmos) */
  nomesClasses: Record<Classe['id'], string>;
  vitoria: string;
  /** só nas campanhas de banco de dados */
  tabelas?: typeof TABELAS_MASMORRA;
}

export const CAMPANHA_SQL: Campanha = {
  id: 'sql',
  titulo: 'A Masmorra dos Dados',
  disciplina: 'Banco de Dados (SQL)',
  resumo: 'Quatro andares, monstros que só caem com a consulta SQL certa e um Dragão no fundo.',
  andares: ANDARES,
  salas: SALAS,
  nomesClasses: { guardiao: 'Guardião do Esquema', arcanista: 'Arcanista das Consultas', batedor: 'Batedor dos Índices', curandeiro: 'Curandeiro da Integridade' },
  vitoria: 'Vitória! O Dragão caiu.',
  tabelas: TABELAS_MASMORRA,
};

/** O que o baú dá, sorteado pelo dado: poção (cura 3), dica extra ou ouro. */
export const RECOMPENSAS_BAU = [
  { min: 1, t: 'um saco de moedas', efeito: 'xp' as const, v: 15 },
  { min: 8, t: 'uma Poção de Vida (cura 3 corações)', efeito: 'pocao' as const, v: 1 },
  { min: 15, t: 'um Pergaminho de Dica (+1 dica)', efeito: 'dica' as const, v: 1 },
  { min: 20, t: 'o Anel da Consulta (+1 poção e +1 dica)', efeito: 'lendario' as const, v: 1 },
];

/* As demais campanhas ficam em arquivos próprios e entram aqui. */
import { CAMPANHA_INFO } from './masmorraInformatica';
import { CAMPANHA_REDES } from './masmorraRedes';
import { CAMPANHA_SEG } from './masmorraSeguranca';
import { CAMPANHA_WINDOWS } from './masmorraWindows';
import { CAMPANHA_LINUX } from './masmorraLinux';
import { CAMPANHA_SITES } from './masmorraSites';
import { CAMPANHA_BD2 } from './masmorraBd2';
export const CAMPANHAS: Campanha[] = [
  CAMPANHA_SQL, { ...CAMPANHA_BD2, tabelas: TABELAS_MASMORRA }, CAMPANHA_INFO, CAMPANHA_WINDOWS, CAMPANHA_LINUX,
  CAMPANHA_REDES, CAMPANHA_SEG, CAMPANHA_SITES,
];
export const campanhaPorId = (id: string | undefined) => CAMPANHAS.find((c) => c.id === id) ?? CAMPANHA_SQL;
export const salaPorId = (id: string) => CAMPANHAS.flatMap((c) => c.salas).find((s) => s.id === id);
