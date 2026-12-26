/**
 * Campanha 8 do RPGBox: "O Arquivo do Arquiteto" (Banco de Dados: modelagem e comandos).
 * Complementa "A Masmorra dos Dados" (SELECT, filtros, agregações, JOIN): modelo entidade-relacionamento,
 * normalização, DDL (CREATE, ALTER, restrições), DML (INSERT, UPDATE, DELETE) e subconsultas no mesmo banco do reino.
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_BD2: Sala[] = [
  /* ---------------- Andar 1: O Ateliê da Modelagem ---------------- */
  S({
    id: 'bd1-entidade', andar: 1, tipo: 'monstro', nome: 'Golem do Rascunho', dano: 1,
    porta: 'Um golem de papel rabisca retângulos, losangos e elipses nas paredes.',
    intro: 'O Golem desenha o modelo de uma escola. Ele aponta para o retângulo "Aluno" e pergunta: "O que eu sou?"',
    vitoria: 'O Golem dobra o rascunho em forma de avião e o lança pela janela.',
    desafios: [{
      tipo: 'mc', enunciado: 'No modelo entidade-relacionamento de uma escola, **Aluno** é...',
      opcoes: [
        { t: 'Uma entidade: algo sobre o qual guardamos dados', ok: true, pq: 'Entidades (retângulos) viram tabelas: alunos, disciplinas, professores.' },
        { t: 'Um atributo', pq: 'Atributos são as características de uma entidade, como nome ou matrícula do aluno.' },
        { t: 'Um relacionamento', pq: 'Relacionamento (losango) é a ligação entre entidades, como "Aluno cursa Disciplina".' },
        { t: 'Uma chave primária', pq: 'A chave primária é um atributo que identifica cada aluno, como a matrícula.' },
      ],
      explica: 'MER: entidade (retângulo) = coisa; atributo (elipse) = característica; relacionamento (losango) = ligação.',
    }],
  }),
  S({
    id: 'bd1-atributo', andar: 1, tipo: 'monstro', nome: 'Elipse Tagarela', dano: 1,
    porta: 'Uma elipse flutuante repete sem parar: "data de nascimento, data de nascimento".',
    intro: 'A Elipse quer saber o que ela representa no diagrama, ligada ao retângulo Aluno.',
    vitoria: 'A Elipse se encaixa no diagrama e se cala.',
    desafios: [{
      tipo: 'mc', enunciado: 'No diagrama, a elipse **data_nascimento**, ligada à entidade Aluno, é...',
      opcoes: [
        { t: 'Um atributo do aluno', ok: true, pq: 'É uma característica de cada aluno: vira uma coluna da tabela alunos.' },
        { t: 'Uma entidade', pq: 'Uma data não é uma "coisa" com dados próprios: é uma característica do aluno.' },
        { t: 'Um relacionamento', pq: 'Relacionamentos ligam duas entidades. Aqui há só uma.' },
        { t: 'Uma tabela', pq: 'Atributos viram colunas, não tabelas.' },
      ],
      explica: 'Entidade vira tabela; atributo vira coluna; cada aluno vira uma linha.',
    }],
  }),
  S({
    id: 'bd1-pk', andar: 1, tipo: 'monstro', nome: 'Sósia Sem Nome', dano: 1,
    porta: 'Três alunos idênticos, todos chamados João Silva, olham para vocês.',
    intro: 'Como o banco diferencia os três João Silva? O Sósia quer o nome da coluna que identifica cada linha.',
    vitoria: 'Cada João recebe uma matrícula diferente e os sósias se separam.',
    desafios: [{
      tipo: 'texto', enunciado: 'Como se chama a coluna (ou conjunto de colunas) que **identifica cada linha de forma única** numa tabela?', aceitas: ['chave primária', 'primary key', 'PK'], placeholder: 'nome',
      comuns: [
        { r: 'chave estrangeira', pq: 'A chave estrangeira aponta para a chave de outra tabela; quem identifica a própria linha é outra chave.' },
        { r: 'fk', pq: 'FK é a chave estrangeira (foreign key). A que identifica a linha é a outra.' },
        { r: 'indice', pq: 'Índice acelera buscas, mas não é o conceito de identificar cada linha (embora a chave tenha um índice).' },
      ],
      dica: 'Primary...',
      explica: 'Chave primária (PK): única e nunca nula. Ex.: matrícula. Nome não serve: pode repetir.',
    }],
  }),
  S({
    id: 'bd1-cardinalidade', andar: 1, tipo: 'armadilha', nome: 'Ponte dos Muitos', dano: 1,
    porta: 'Uma ponte liga a ilha dos Alunos à ilha das Disciplinas. Muitas cordas cruzam de um lado ao outro.',
    intro: 'Um aluno cursa várias disciplinas, e cada disciplina tem vários alunos. Qual é a cardinalidade dessa ponte?',
    vitoria: 'A ponte se firma e o grupo atravessa.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um **aluno cursa várias disciplinas** e uma **disciplina tem vários alunos**. Qual é a cardinalidade?',
      opcoes: [
        { t: 'N:N (muitos-para-muitos)', ok: true, pq: 'Muitos dos dois lados. No banco, isso vira uma tabela associativa (matrículas).' },
        { t: '1:1 (um-para-um)', pq: '1:1 seria um aluno com uma disciplina só, e vice-versa.' },
        { t: '1:N (um-para-muitos)', pq: '1:N seria uma disciplina com vários alunos, mas cada aluno em uma só disciplina.' },
        { t: 'Não existe relacionamento', pq: 'Existe: "Aluno cursa Disciplina".' },
      ],
      explica: '1:1, 1:N e N:N. N:N exige uma tabela no meio, com as chaves dos dois lados.',
    }],
  }),
  S({
    id: 'bd1-bau', andar: 1, tipo: 'bau', nome: 'Baú do Calendário', dano: 0,
    porta: 'Um baú com um calendário pregado na tampa.',
    intro: 'O baú pergunta: vale guardar a idade do aluno numa coluna, se já guardamos a data de nascimento?',
    vitoria: 'O calendário vira uma página e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'A **idade** do aluno pode ser calculada a partir da **data de nascimento**. Que tipo de atributo ela é?',
      opcoes: [
        { t: 'Derivado: é melhor calcular do que guardar, porque a idade muda todo ano', ok: true, pq: 'Guardada numa coluna, a idade fica errada no próximo aniversário. Calcule na consulta.' },
        { t: 'Chave primária', pq: 'Muitos alunos têm a mesma idade: ela não identifica ninguém.' },
        { t: 'Multivalorado', pq: 'Multivalorado é quando há vários valores, como vários telefones. A idade é um só.' },
        { t: 'Chave estrangeira', pq: 'A idade não aponta para nenhuma outra tabela.' },
      ],
      explica: 'Atributo derivado (idade) se calcula; o banco guarda o dado de origem (data de nascimento).',
    }],
  }),
  S({
    id: 'bd1-guardiao', andar: 1, tipo: 'guardiao', nome: 'Tecelã das Tabelas', dano: 2,
    porta: 'Uma tecelã tece três tapetes: Alunos, Disciplinas e um terceiro, no meio, ainda sem nome.',
    intro: 'A Tecelã quer transformar o N:N "Aluno cursa Disciplina" em tabelas. Quantas tabelas são necessárias?',
    vitoria: 'O terceiro tapete ganha o nome "matrículas" e a escada para o andar 2 aparece!',
    desafios: [{
      tipo: 'texto', enunciado: 'O relacionamento **N:N** entre Aluno e Disciplina vira **quantas tabelas** no modelo relacional, no total?', aceitas: ['3', 'três'], placeholder: 'um número',
      comuns: [
        { r: '2', pq: 'Com só alunos e disciplinas, não há onde guardar quem cursa o quê. Falta a tabela associativa.' },
        { r: '1', pq: 'Tudo numa tabela só repetiria os dados do aluno e da disciplina em cada linha.' },
        { r: '4', pq: 'Uma tabela para cada entidade e uma para o relacionamento já resolvem.' },
      ],
      dica: 'Uma para cada entidade e uma no meio.',
      explica: 'alunos, disciplinas e matriculas (aluno_id, disciplina_id). A do meio guarda os pares e pode ter a nota.',
    }],
  }),

  /* ---------------- Andar 2: A Cripta da Normalização ---------------- */
  S({
    id: 'bd2-1fn', andar: 2, tipo: 'monstro', nome: 'Célula Entupida', dano: 1,
    porta: 'Uma célula de planilha incha até explodir: "(79) 9999-1111, (79) 9888-2222, (75) 9777-3333".',
    intro: 'A Célula Entupida guarda vários telefones num campo só. Que regra ela quebra?',
    vitoria: 'Os telefones vão cada um para a sua linha e a célula desincha.',
    desafios: [{
      tipo: 'mc', enunciado: 'Guardar **vários telefones numa mesma célula** ("1111, 2222, 3333") quebra qual regra?',
      opcoes: [
        { t: 'A 1ª Forma Normal: cada campo deve ter um valor atômico', ok: true, pq: 'Com uma lista na célula, não dá para buscar nem validar cada telefone. Crie a tabela telefones.' },
        { t: 'A 3ª Forma Normal', pq: 'A 3FN trata de colunas que dependem de outras colunas não-chave. Aqui o problema vem antes.' },
        { t: 'Nenhuma: é o jeito certo de guardar', pq: 'Listas dentro de um campo dificultam buscas, alterações e contagens.' },
        { t: 'A regra da chave estrangeira', pq: 'A chave estrangeira entra depois, na tabela telefones, apontando para o aluno.' },
      ],
      explica: '1FN: um valor por campo e sem grupos repetidos. Vários telefones viram a tabela telefones (aluno_id, numero).',
    }],
  }),
  S({
    id: 'bd2-integridade', andar: 2, tipo: 'monstro', nome: 'Guardião das Ligações', dano: 1,
    porta: 'Correntes ligam cada herói à sua guilda. Alguém tenta cortar uma delas.',
    intro: 'Com a chave estrangeira ativa, alguém tenta apagar a guilda Guarda de Pedra, que ainda tem heróis. O que acontece?',
    vitoria: 'As correntes resistem e o Guardião deixa o grupo passar.',
    desafios: [{
      tipo: 'mc', enunciado: 'herois.guilda_id é chave estrangeira para guildas.id. Ao tentar **apagar uma guilda que ainda tem heróis**, o banco (com a restrição ativa)...',
      opcoes: [
        { t: 'Impede a exclusão, para não deixar heróis apontando para uma guilda que não existe', ok: true, pq: 'É a integridade referencial: nenhuma chave estrangeira pode apontar para o vazio.' },
        { t: 'Apaga a guilda e deixa os heróis apontando para ela', pq: 'Isso criaria referências quebradas, exatamente o que a chave estrangeira evita.' },
        { t: 'Apaga a tabela de heróis inteira', pq: 'Nenhum banco apaga outra tabela por isso. No máximo, com ON DELETE CASCADE, apagaria os heróis daquela guilda.' },
        { t: 'Troca o nome da guilda', pq: 'DELETE não renomeia nada.' },
      ],
      explica: 'Integridade referencial: a FK impede órfãos. ON DELETE CASCADE ou SET NULL mudam esse comportamento, se configurados.',
    }],
  }),
  S({
    id: 'bd2-redundancia', andar: 2, tipo: 'armadilha', nome: 'Eco dos Pedidos', dano: 1,
    porta: 'Uma voz repete o mesmo endereço de cliente a cada pedido: "Rua A, 10... Rua A, 10... Rua A, 10...".',
    intro: 'A tabela pedidos repete o nome e o endereço do cliente em todos os pedidos. Qual é o problema, e a solução?',
    vitoria: 'O eco se cala quando os clientes ganham a sua própria tabela.',
    desafios: [{
      tipo: 'mc', enunciado: 'A tabela **pedidos** repete o **nome e o endereço do cliente** em cada pedido. Qual é o problema?',
      opcoes: [
        { t: 'Redundância: ao mudar o endereço, é preciso alterar todas as linhas. Solução: tabela clientes e cliente_id em pedidos', ok: true, pq: 'Dados repetidos ficam inconsistentes (anomalia de atualização). Cada fato deve ficar num lugar só.' },
        { t: 'Nenhum: repetir deixa as consultas mais seguras', pq: 'Repetir gera versões diferentes do mesmo dado quando alguém esquece de atualizar uma delas.' },
        { t: 'O problema é só o espaço em disco', pq: 'O espaço é o menor dos problemas. O maior é a inconsistência dos dados.' },
        { t: 'A solução é apagar o endereço', pq: 'O endereço é necessário. Ele deve ficar na tabela clientes.' },
      ],
      explica: 'Normalizar = separar cada assunto na sua tabela e ligar por chaves. Menos repetição, menos inconsistência.',
    }],
  }),
  S({
    id: 'bd2-2fn', andar: 2, tipo: 'monstro', nome: 'Hidra da Chave Dupla', dano: 1,
    porta: 'Uma hidra de duas cabeças: uma se chama aluno_id, a outra disciplina_id.',
    intro: 'Em matriculas (chave: aluno_id + disciplina_id), alguém colocou a coluna nome_disciplina. O que a Hidra reclama?',
    vitoria: 'nome_disciplina volta para a tabela disciplinas e a Hidra adormece.',
    desafios: [{
      tipo: 'mc', enunciado: 'Na tabela **matriculas**, de chave (aluno_id, disciplina_id), a coluna **nome_disciplina** quebra a 2ª Forma Normal. Por quê?',
      opcoes: [
        { t: 'Ela depende só de disciplina_id, uma parte da chave, e não da chave inteira', ok: true, pq: 'Na 2FN, toda coluna não-chave depende da chave completa. O nome da disciplina deve ficar em disciplinas.' },
        { t: 'Ela tem valores repetidos e isso é proibido em qualquer coluna', pq: 'Valores repetidos são normais (a nota 8 aparece muitas vezes). O problema é a dependência parcial.' },
        { t: 'Ela é do tipo texto', pq: 'O tipo da coluna não tem relação com as formas normais.' },
        { t: 'Ela deveria ser a chave primária', pq: 'O nome da disciplina não identifica uma matrícula.' },
      ],
      explica: '2FN: nada de dependência parcial da chave composta. 3FN: nada de dependência entre colunas não-chave.',
    }],
  }),
  S({
    id: 'bd2-bau', andar: 2, tipo: 'bau', nome: 'Baú da Cidade', dano: 0,
    porta: 'Um baú com um mapa: alunos(id, nome, cep, cidade).',
    intro: 'Em alunos, a cidade depende do CEP, que não é a chave. O baú quer o nome da forma normal que resolve isso.',
    vitoria: 'O CEP ganha a sua tabela e o baú se abre!',
    desafios: [{
      tipo: 'texto', enunciado: 'Em alunos(id, nome, cep, cidade), **cidade depende de cep**, que não é a chave. Qual forma normal elimina essa **dependência transitiva**?', aceitas: ['3FN', 'terceira forma normal', '3ª forma normal', 'terceira'], placeholder: 'ex.: 1FN',
      comuns: [
        { r: '2fn', pq: 'A 2FN trata de dependência de parte de uma chave composta. Aqui a dependência é entre colunas que não são chave.' },
        { r: '1fn', pq: 'A 1FN trata de valores atômicos. Cada campo aqui já tem um valor só.' },
        { r: 'fnbc', pq: 'A FNBC é uma versão mais forte, para casos com várias chaves candidatas. A forma clássica para esse caso é a anterior.' },
      ],
      dica: 'É a terceira.',
      explica: '3FN: nenhuma coluna depende de outra coluna não-chave. Solução: tabela ceps(cep, cidade).',
    }],
  }),
  S({
    id: 'bd2-guardiao', andar: 2, tipo: 'guardiao', nome: 'Avaliador dos Centavos', dano: 2,
    porta: 'Um avaliador conta moedas com uma lupa: 0,10 + 0,20 nunca dá 0,30 na balança dele.',
    intro: 'O Avaliador quer saber qual tipo de dado guardar o preço sem perder centavos.',
    vitoria: 'A balança fecha certinho e a escada para o andar 3 se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é o **melhor tipo de dado** para guardar o **preço** de um produto (ex.: 19,90)?',
      opcoes: [
        { t: 'DECIMAL(10,2)', ok: true, pq: 'DECIMAL guarda o valor exato, com 2 casas decimais: nada de centavos perdidos em contas.' },
        { t: 'FLOAT', pq: 'FLOAT é aproximado: 0.1 + 0.2 pode dar 0.30000000000000004. Ruim para dinheiro.' },
        { t: 'VARCHAR(10)', pq: 'Como texto, o preço não soma nem ordena direito ("100" vem antes de "20").' },
        { t: 'BOOLEAN', pq: 'BOOLEAN guarda só verdadeiro ou falso.' },
      ],
      explica: 'Dinheiro = DECIMAL/NUMERIC. Datas = DATE. Contagens = INTEGER. Textos curtos = VARCHAR(n).',
    }],
  }),

  /* ---------------- Andar 3: A Forja do DDL ---------------- */
  S({
    id: 'bd3-create', andar: 3, tipo: 'monstro', nome: 'Ferreiro das Tabelas', dano: 1,
    porta: 'Um ferreiro martela uma bigorna. De cada golpe sai uma tabela nova.',
    intro: 'O Ferreiro quer forjar a tabela alunos. Quais são as duas palavras que começam o comando?',
    vitoria: 'A tabela sai da forja, ainda quente, e o Ferreiro sorri.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quais **duas palavras** do SQL começam o comando que **cria uma tabela**?', aceitas: ['CREATE TABLE'], placeholder: 'duas palavras',
      comuns: [
        { r: 'insert into', pq: 'INSERT INTO coloca linhas numa tabela que já existe.' },
        { r: 'alter table', pq: 'ALTER TABLE muda uma tabela que já existe.' },
        { r: 'new table', pq: 'NEW não é palavra do SQL para criar tabelas.' },
      ],
      dica: 'Criar + tabela, em inglês.',
      explica: 'CREATE TABLE alunos (id INTEGER PRIMARY KEY, nome VARCHAR(100) NOT NULL); DDL = definição da estrutura.',
    }],
  }),
  S({
    id: 'bd3-notnull', andar: 3, tipo: 'armadilha', nome: 'Formulário Vazio', dano: 1,
    porta: 'Uma pilha de cadastros sem nome cai do teto.',
    intro: 'Alguém cadastrou alunos sem nome! Qual restrição impede que a coluna fique vazia?',
    vitoria: 'Os cadastros vazios são recusados e a pilha some.',
    desafios: [{
      tipo: 'mc', enunciado: 'Em CREATE TABLE alunos (nome VARCHAR(100) **NOT NULL**), o que NOT NULL garante?',
      opcoes: [
        { t: 'Que não dá para gravar um aluno sem nome', ok: true, pq: 'O banco recusa o INSERT ou UPDATE que deixaria a coluna vazia (NULL).' },
        { t: 'Que dois alunos não podem ter o mesmo nome', pq: 'Isso é a restrição UNIQUE.' },
        { t: 'Que o nome tem no máximo 100 letras', pq: 'Quem limita o tamanho é o VARCHAR(100).' },
        { t: 'Que o nome é a chave primária', pq: 'A chave primária é declarada com PRIMARY KEY.' },
      ],
      explica: 'NOT NULL = obrigatório. UNIQUE = sem repetição. PRIMARY KEY = NOT NULL + UNIQUE. CHECK = regra própria.',
    }],
  }),
  S({
    id: 'bd3-alter', andar: 3, tipo: 'monstro', nome: 'Escultor da Estrutura', dano: 1,
    porta: 'Um escultor tenta colar uma coluna nova numa tabela que já tem dados.',
    intro: 'A tabela alunos precisa de uma coluna email, sem perder os dados. Que comando muda a estrutura de uma tabela existente?',
    vitoria: 'A coluna email aparece e os dados continuam lá.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quais **duas palavras** começam o comando que **altera a estrutura de uma tabela que já existe** (por exemplo, para acrescentar a coluna email)?', aceitas: ['ALTER TABLE'], placeholder: 'duas palavras',
      comuns: [
        { r: 'update', pq: 'UPDATE muda os dados das linhas, não a estrutura (as colunas).' },
        { r: 'create table', pq: 'CREATE TABLE cria uma tabela nova; não mexe na existente.' },
        { r: 'insert into', pq: 'INSERT INTO acrescenta linhas, não colunas.' },
      ],
      dica: 'Alterar + tabela.',
      explica: 'ALTER TABLE alunos ADD COLUMN email VARCHAR(120); ALTER muda a estrutura; UPDATE muda os dados.',
    }],
  }),
  S({
    id: 'bd3-drop', andar: 3, tipo: 'monstro', nome: 'Três Irmãos da Destruição', dano: 1,
    porta: 'Três irmãos com marretas: DELETE, TRUNCATE e DROP.',
    intro: 'Cada irmão destrói de um jeito. Qual deles apaga a tabela inteira, com estrutura e tudo?',
    vitoria: 'Os irmãos guardam as marretas e deixam o grupo seguir.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual comando **apaga a tabela inteira**, incluindo a **estrutura** (as colunas)?',
      opcoes: [
        { t: 'DROP TABLE', ok: true, pq: 'Depois do DROP, a tabela não existe mais: nem dados, nem colunas.' },
        { t: 'DELETE FROM', pq: 'DELETE apaga linhas (todas, sem WHERE), mas a tabela continua existindo.' },
        { t: 'TRUNCATE TABLE', pq: 'TRUNCATE esvazia a tabela rapidamente, mas a estrutura fica.' },
        { t: 'UPDATE', pq: 'UPDATE altera valores; não apaga nada.' },
      ],
      explica: 'DELETE = linhas (com WHERE, algumas); TRUNCATE = esvazia; DROP = some com a tabela.',
    }],
  }),
  S({
    id: 'bd3-bau', andar: 3, tipo: 'bau', nome: 'Baú do E-mail Único', dano: 0,
    porta: 'Um baú com duas cartas idênticas, endereçadas ao mesmo e-mail.',
    intro: 'O baú abre para quem souber qual restrição impede dois cadastros com o mesmo e-mail.',
    vitoria: 'Uma das cartas desaparece e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual restrição impede que **dois alunos tenham o mesmo e-mail**, sem que o e-mail seja a chave primária?',
      opcoes: [
        { t: 'UNIQUE', ok: true, pq: 'UNIQUE proíbe valores repetidos na coluna; a tabela continua com a sua chave primária própria.' },
        { t: 'NOT NULL', pq: 'NOT NULL só proíbe o vazio; e-mails repetidos continuariam passando.' },
        { t: 'DEFAULT', pq: 'DEFAULT define um valor padrão quando nada é informado.' },
        { t: 'FOREIGN KEY', pq: 'A chave estrangeira aponta para outra tabela; não impede repetições.' },
      ],
      explica: 'email VARCHAR(120) UNIQUE NOT NULL: obrigatório e sem repetição.',
    }],
  }),
  S({
    id: 'bd3-guardiao', andar: 3, tipo: 'guardiao', nome: 'Mestre da Forja', dano: 2,
    porta: 'O Mestre da Forja aponta para quatro moldes de tabela. Só um está certo.',
    intro: 'O Mestre quer a tabela matriculas, ligando alunos e disciplinas, com uma chave que impeça matrícula repetida.',
    vitoria: 'O molde certo brilha e a escada para o último andar aparece!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual comando cria corretamente a tabela associativa **matriculas**?',
      opcoes: [
        { t: 'CREATE TABLE matriculas (aluno_id INTEGER REFERENCES alunos(id), disciplina_id INTEGER REFERENCES disciplinas(id), PRIMARY KEY (aluno_id, disciplina_id));', ok: true, pq: 'Duas chaves estrangeiras e uma chave primária composta: o mesmo aluno não se matricula duas vezes na mesma disciplina.' },
        { t: 'CREATE TABLE matriculas (aluno VARCHAR(100), disciplina VARCHAR(100));', pq: 'Guarda nomes repetidos e não tem chaves: nada impede matrículas duplicadas ou nomes errados.' },
        { t: 'INSERT INTO matriculas (aluno_id, disciplina_id);', pq: 'INSERT acrescenta linhas; não cria a tabela.' },
        { t: 'CREATE TABLE matriculas (id INTEGER PRIMARY KEY);', pq: 'Falta onde guardar o aluno e a disciplina.' },
      ],
      explica: 'Tabela associativa = FKs para os dois lados + PK composta (ou uma PK própria com UNIQUE no par).',
    }],
  }),

  /* ---------------- Andar 4: O Cofre do DML ---------------- */
  S({
    id: 'bd4-insert', andar: 4, tipo: 'monstro', nome: 'Recrutador do Reino', dano: 1,
    porta: 'Um recrutador segura uma ficha em branco: um herói novo quer entrar no banco.',
    intro: 'O Recrutador quer acrescentar uma linha à tabela herois. Quais palavras começam esse comando?',
    vitoria: 'O herói novo entra no banco e o Recrutador carimba a ficha.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quais **duas palavras** começam o comando que **acrescenta uma linha** numa tabela?', aceitas: ['INSERT INTO'], placeholder: 'duas palavras',
      comuns: [
        { r: 'update', pq: 'UPDATE muda linhas que já existem; não cria uma nova.' },
        { r: 'insert', pq: 'Quase: depois de INSERT vem a palavra que indica a tabela de destino.' },
        { r: 'add into', pq: 'ADD não é usado para inserir linhas no SQL.' },
      ],
      dica: 'Inserir + "em".',
      explica: "INSERT INTO herois (nome, classe, nivel, ouro) VALUES ('Lia', 'Maga', 1, 0); DML = manipulação dos dados.",
    }],
  }),
  S({
    id: 'bd4-update', andar: 4, tipo: 'armadilha', nome: 'Feitiço Sem Alvo', dano: 1,
    porta: 'Uma varinha mágica aponta para o teto e solta faíscas em todas as direções.',
    intro: 'Um aprendiz rodou UPDATE herois SET ouro = 0; para zerar o ouro do Fábio. O que aconteceu?',
    vitoria: 'O grupo desfaz o feitiço a tempo e a passagem se abre.',
    desafios: [{
      tipo: 'mc', enunciado: 'O comando **UPDATE herois SET ouro = 0;** (sem WHERE) faz o quê?',
      opcoes: [
        { t: 'Zera o ouro de todos os heróis da tabela', ok: true, pq: 'Sem WHERE, o UPDATE vale para todas as linhas. Era preciso WHERE id = 6 (o Fábio).' },
        { t: 'Zera o ouro só do primeiro herói', pq: 'O SQL não escolhe o primeiro: sem WHERE, altera todos.' },
        { t: 'Dá erro, porque o WHERE é obrigatório', pq: 'O WHERE é opcional, e é por isso que esquecê-lo é tão perigoso.' },
        { t: 'Apaga a coluna ouro', pq: 'UPDATE muda valores; apagar coluna é ALTER TABLE ... DROP COLUMN.' },
      ],
      explica: 'Antes de UPDATE ou DELETE, rode um SELECT com o mesmo WHERE para ver quais linhas serão afetadas.',
    }],
  }),
  S({
    id: 'bd4-delete', andar: 4, tipo: 'monstro', nome: 'Faxineiro do Tesouro', dano: 1,
    porta: 'Um faxineiro com vassoura olha para os itens comuns do baú do reino.',
    intro: "O Faxineiro vai rodar DELETE FROM itens WHERE raridade = 'Comum';. O que vai sobrar?",
    vitoria: 'Os itens comuns são varridos e os raros continuam brilhando no cofre.',
    desafios: [{
      tipo: 'mc', enunciado: "O que faz **DELETE FROM itens WHERE raridade = 'Comum';**?",
      opcoes: [
        { t: 'Apaga só as linhas de itens comuns; a tabela e os outros itens continuam', ok: true, pq: 'O WHERE limita a exclusão às linhas que atendem à condição.' },
        { t: 'Apaga a tabela itens', pq: 'Apagar a tabela é DROP TABLE.' },
        { t: 'Apaga a coluna raridade', pq: 'DELETE trabalha com linhas, não colunas.' },
        { t: 'Troca a raridade para vazio', pq: 'Trocar valores é UPDATE.' },
      ],
      explica: 'DELETE FROM tabela WHERE condição apaga linhas. Sem WHERE, apaga todas (a tabela fica vazia).',
    }],
  }),
  S({
    id: 'bd4-distinct', andar: 4, tipo: 'monstro', nome: 'Espelho das Repetições', dano: 1,
    porta: 'Um espelho reflete cada classe de herói várias vezes: Guerreiro, Guerreiro, Mago, Guerreiro...',
    intro: 'O Espelho quer ver cada classe uma vez só. Escrevam a consulta.',
    vitoria: 'O espelho mostra cada classe uma única vez e se apaga.',
    desafios: [{
      tipo: 'sql', enunciado: 'Liste as **classes** dos heróis **sem repetição** (cada classe aparece uma vez).',
      ref: 'SELECT DISTINCT classe FROM herois;',
      dica: 'Uma palavra logo depois do SELECT elimina as linhas repetidas.',
      explica: 'SELECT DISTINCT classe FROM herois; DISTINCT remove as repetições (GROUP BY classe também funciona).',
    }],
  }),
  S({
    id: 'bd4-bau', andar: 4, tipo: 'bau', nome: 'Baú do Índice', dano: 0,
    porta: 'Um baú com um fichário em ordem alfabética, de A a Z.',
    intro: 'O baú abre para quem souber o que um índice faz pelo banco.',
    vitoria: 'O fichário se abre na letra certa, e o baú também!',
    desafios: [{
      tipo: 'mc', enunciado: 'O que faz **CREATE INDEX idx_nome ON herois(nome);**?',
      opcoes: [
        { t: 'Acelera buscas e ordenações pelo nome, ocupando um pouco mais de espaço', ok: true, pq: 'Como o índice de um livro: o banco acha o nome sem ler a tabela toda. Em troca, cada INSERT/UPDATE também atualiza o índice.' },
        { t: 'Impede nomes repetidos', pq: 'Isso só com UNIQUE (ou CREATE UNIQUE INDEX).' },
        { t: 'Cria uma coluna nova chamada idx_nome', pq: 'O índice é uma estrutura à parte; não vira coluna.' },
        { t: 'Ordena a tabela para sempre', pq: 'A tabela não muda de ordem; a ordem do resultado vem do ORDER BY.' },
      ],
      explica: 'Índices aceleram WHERE, JOIN e ORDER BY nas colunas indexadas. A chave primária já tem um.',
    }],
  }),
  S({
    id: 'bd-chefe-quimera', andar: 4, tipo: 'chefe', nome: 'A Quimera da Inconsistência', dano: 2,
    porta: 'No fundo do cofre, uma criatura feita de dados misturados: cabeça de tabela, corpo de planilha, cauda de log.',
    intro: 'A Quimera da Inconsistência embaralhou o banco do reino! Vençam as três provas para pôr tudo em ordem.',
    vitoria: 'Os dados voltam para as suas tabelas, consistentes. A Quimera da Inconsistência foi derrotada!',
    desafios: [
      {
        tipo: 'sql', enunciado: '**Prova 1 — Os mais ricos.** Liste o **nome** dos heróis cujo **ouro é maior que a média** de ouro de todos os heróis.',
        ref: 'SELECT nome FROM herois WHERE ouro > (SELECT AVG(ouro) FROM herois);',
        dica: 'Use uma subconsulta: WHERE ouro > (SELECT AVG(ouro) FROM herois).',
        explica: 'A subconsulta calcula a média (162) e o WHERE compara cada herói com ela.',
      },
      {
        tipo: 'sql', enunciado: '**Prova 2 — O herói sem vitória.** Qual herói **nunca concluiu nenhuma missão** (nenhuma missão dele tem concluida = 1)? Mostre o **nome**.',
        ref: 'SELECT nome FROM herois WHERE id NOT IN (SELECT heroi_id FROM missoes WHERE concluida = 1);',
        dica: 'NOT IN com uma subconsulta dos heroi_id de missões concluídas.',
        explica: 'A subconsulta lista quem concluiu missões; o NOT IN fica com quem não está nessa lista.',
      },
      {
        tipo: 'mc', enunciado: '**Prova 3 — O ouro que sumiu.** Para transferir 50 de ouro, o sistema faz dois UPDATE: tira de um herói e põe no outro. A luz cai entre os dois. Como evitar que o ouro suma?',
        opcoes: [
          { t: 'Pôr os dois UPDATE numa transação: BEGIN ... COMMIT. Se algo falhar no meio, o ROLLBACK desfaz tudo', ok: true, pq: 'A transação é atômica: ou os dois UPDATE acontecem, ou nenhum.' },
          { t: 'Rodar os dois UPDATE mais rápido', pq: 'Por mais rápido que seja, uma falha entre os dois ainda deixaria o ouro pela metade.' },
          { t: 'Apagar a coluna ouro', pq: 'Isso acaba com o problema e com os dados ao mesmo tempo.' },
          { t: 'Usar SELECT em vez de UPDATE', pq: 'SELECT só lê: nada seria transferido.' },
        ],
        explica: 'Transação (ACID): BEGIN; UPDATE...; UPDATE...; COMMIT; Se der erro, ROLLBACK volta ao estado anterior.',
      },
    ],
  }),
];

export const ANDARES_BD2: Andar[] = [
  {
    n: 1, nome: 'O Ateliê da Modelagem', assunto: 'Modelo entidade-relacionamento, chaves e cardinalidade',
    intro: 'Pranchetas e réguas cobrem as mesas. No Ateliê da Modelagem, todo banco começa como desenho.',
    salas: ['bd1-entidade', 'bd1-atributo', 'bd1-pk', 'bd1-cardinalidade', 'bd1-bau'], guardiao: 'bd1-guardiao',
  },
  {
    n: 2, nome: 'A Cripta da Normalização', assunto: '1FN, 2FN, 3FN, integridade e tipos de dados',
    intro: 'Dados repetidos ecoam pelas paredes. Na Cripta da Normalização, cada fato precisa encontrar o seu lugar.',
    salas: ['bd2-1fn', 'bd2-integridade', 'bd2-redundancia', 'bd2-2fn', 'bd2-bau'], guardiao: 'bd2-guardiao',
  },
  {
    n: 3, nome: 'A Forja do DDL', assunto: 'CREATE TABLE, ALTER TABLE, DROP e restrições',
    intro: 'Martelos batem em moldes de tabela. Na Forja do DDL, a estrutura do banco ganha forma.',
    salas: ['bd3-create', 'bd3-notnull', 'bd3-alter', 'bd3-drop', 'bd3-bau'], guardiao: 'bd3-guardiao',
  },
  {
    n: 4, nome: 'O Cofre do DML', assunto: 'INSERT, UPDATE, DELETE, DISTINCT, índices, subconsultas e transações',
    intro: 'No fundo do arquivo fica o cofre com os dados do reino. Lá dentro, a Quimera da Inconsistência embaralhou tudo.',
    salas: ['bd4-insert', 'bd4-update', 'bd4-delete', 'bd4-distinct', 'bd4-bau'], guardiao: 'bd-chefe-quimera',
  },
];

export const CAMPANHA_BD2: Campanha = {
  id: 'bd2',
  titulo: 'O Arquivo do Arquiteto',
  disciplina: 'Banco de Dados (modelagem e comandos)',
  resumo: 'A continuação da Masmorra: modelo ER, normalização, CREATE e ALTER, INSERT, UPDATE e DELETE, subconsultas e a Quimera no cofre.',
  andares: ANDARES_BD2,
  salas: SALAS_BD2,
  nomesClasses: { guardiao: 'Guardiã da Integridade', arcanista: 'Arcanista da Modelagem', batedor: 'Batedor das Chaves', curandeiro: 'Curandeiro das Transações' },
  vitoria: 'Vitória! O banco do reino está consistente.',
  // as tabelas do reino (ficha do banco) entram em masmorra.ts, para não criar import circular
};
