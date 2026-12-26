/**
 * Campanha 7 do RPGBox: "A Vila do HTML" (Construção de Sites 1).
 * Estrutura HTML, links e imagens, CSS (seletores, cores, box model), layout com flexbox e responsividade.
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_SITES: Sala[] = [
  /* ---------------- Andar 1: A Praça das Tags ---------------- */
  S({
    id: 'st1-doctype', andar: 1, tipo: 'monstro', nome: 'Pergaminho da Primeira Linha', dano: 1,
    porta: 'Um pergaminho em branco flutua na entrada da vila. Falta a primeira linha.',
    intro: 'O Pergaminho só se acalma quando recebe a declaração que diz ao navegador "isto é HTML5".',
    vitoria: 'A primeira linha aparece no pergaminho e ele se enrola, satisfeito.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **primeira linha** de um documento **HTML5**?', aceitas: ['<!DOCTYPE html>'], placeholder: '<...>',
      comuns: [
        { r: '<html>', pq: 'A tag <html> vem logo depois. Antes dela vai a declaração do tipo de documento.' },
        { r: '<!doctype html5>', pq: 'No HTML5 a declaração não leva número de versão: é só o tipo, html.' },
        { r: '<head>', pq: 'O <head> fica dentro do <html>, depois da declaração.' },
      ],
      dica: 'Começa com <!DOCTYPE.',
      explica: '<!DOCTYPE html> avisa ao navegador que a página usa HTML5 (o modo padrão, sem "modo de compatibilidade").',
    }],
  }),
  S({
    id: 'st1-head', andar: 1, tipo: 'monstro', nome: 'Cabeçudo do Título', dano: 1,
    porta: 'Uma criatura de cabeça enorme carrega uma plaquinha: "título da aba".',
    intro: 'O Cabeçudo quer guardar o <title> da página. Em qual parte do documento ele fica?',
    vitoria: 'O título aparece na aba do navegador e o Cabeçudo sai dançando.',
    desafios: [{
      tipo: 'mc', enunciado: 'Onde fica a tag **<title>** (o texto que aparece na aba do navegador)?',
      opcoes: [
        { t: 'Dentro do <head>', ok: true, pq: 'O <head> guarda informações sobre a página: título, charset, viewport e links para o CSS.' },
        { t: 'Dentro do <body>', pq: 'O <body> é o conteúdo visível da página. O título da aba vai em outra parte.' },
        { t: 'Depois do </html>', pq: 'Nada deve ficar depois do fechamento do </html>.' },
        { t: 'Dentro de um <h1>', pq: 'O <h1> é o título visível no conteúdo; o <title> é o da aba e fica no cabeçalho do documento.' },
      ],
      explica: '<head> = informações da página (title, meta, link). <body> = o que aparece na tela.',
    }],
  }),
  S({
    id: 'st1-h1', andar: 1, tipo: 'monstro', nome: 'Gigante dos Títulos', dano: 1,
    porta: 'Seis gigantes em fila, do maior para o menor, numerados de 1 a 6.',
    intro: 'Os Gigantes dos Títulos querem saber qual deles é o título principal da página.',
    vitoria: 'O maior gigante dá um passo à frente e os outros abrem caminho.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **tag** marca o **título principal** do conteúdo da página?', aceitas: ['<h1>', 'h1'], placeholder: '<...>',
      comuns: [
        { r: '<title>', pq: '<title> é o texto da aba do navegador, não o título que aparece no conteúdo.' },
        { r: '<h6>', pq: '<h6> é o título de nível mais baixo. O principal tem o menor número.' },
        { r: '<head>', pq: '<head> é o cabeçalho invisível do documento, não um título.' },
      ],
      dica: 'Heading de nível 1.',
      explica: '<h1> é o título principal (um por página); <h2> a <h6> são subtítulos, em ordem de importância.',
    }],
  }),
  S({
    id: 'st1-p', andar: 1, tipo: 'armadilha', nome: 'Muralha de Texto', dano: 1,
    porta: 'Um muro feito de letras, sem nenhum espaço entre os blocos.',
    intro: 'A Muralha de Texto só se divide em blocos se vocês usarem a tag certa para cada parágrafo.',
    vitoria: 'O muro se divide em parágrafos e se abre uma passagem no meio.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual tag marca um **parágrafo** de texto?',
      opcoes: [
        { t: '<p>', ok: true, pq: 'Cada parágrafo vai entre <p> e </p>; o navegador coloca espaço entre eles.' },
        { t: '<br>', pq: '<br> só quebra a linha dentro de um bloco. Para parágrafos, há uma tag própria.' },
        { t: '<text>', pq: 'Não existe a tag <text> no HTML.' },
        { t: '<span>', pq: '<span> marca um trecho dentro de uma linha, sem criar bloco.' },
      ],
      explica: '<p> para parágrafos; <br> só para quebras de linha (endereço, poema); <span> para destacar trechos.',
    }],
  }),
  S({
    id: 'st1-bau', andar: 1, tipo: 'bau', nome: 'Baú Sem Tampa', dano: 0,
    porta: 'Um baú que nunca foi fechado. Na tampa, uma inscrição: "eu não preciso de fim".',
    intro: 'O baú pergunta qual destas tags não tem fechamento.',
    vitoria: 'O baú, que já estava aberto, revela o seu tesouro!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destas tags **não tem tag de fechamento**?',
      opcoes: [
        { t: '<img>', ok: true, pq: '<img>, <br>, <hr>, <meta> e <link> são vazias: não envolvem conteúdo e não têm fechamento.' },
        { t: '<p>', pq: '<p> envolve o texto do parágrafo e fecha com </p>.' },
        { t: '<div>', pq: '<div> envolve outros elementos e fecha com </div>.' },
        { t: '<a>', pq: '<a> envolve o texto do link e fecha com </a>.' },
      ],
      explica: 'Tags vazias (img, br, hr, meta, link, input) não têm fechamento. As outras abrem e fecham.',
    }],
  }),
  S({
    id: 'st1-guardiao', andar: 1, tipo: 'guardiao', nome: 'Arquiteta da Vila', dano: 2,
    porta: 'Uma arquiteta segura quatro plantas de casa. Só uma está montada direito.',
    intro: 'A Arquiteta quer ver a estrutura básica de uma página. Qual planta está certa?',
    vitoria: 'A Arquiteta aprova a planta e libera a escada para o andar 2!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é a **estrutura básica correta** de uma página HTML?',
      opcoes: [
        { t: '<!DOCTYPE html> <html> <head>…</head> <body>…</body> </html>', ok: true, pq: 'Declaração, depois <html> com <head> (informações) e <body> (conteúdo), nessa ordem.' },
        { t: '<html> <body>…</body> <head>…</head> </html>', pq: 'O <head> vem antes do <body>.' },
        { t: '<head> <html>…</html> </head> <body>…</body>', pq: 'O <html> envolve tudo: o <head> e o <body> ficam dentro dele.' },
        { t: '<body> <head>…</head> </body>', pq: 'O <head> não fica dentro do <body>, e falta o <html>.' },
      ],
      explica: 'Esqueleto: <!DOCTYPE html>, <html lang="pt-BR">, <head> (meta charset, viewport, title, link do CSS) e <body>.',
    }],
  }),

  /* ---------------- Andar 2: O Bosque dos Links e Imagens ---------------- */
  S({
    id: 'st2-href', andar: 2, tipo: 'monstro', nome: 'Elo Perdido', dano: 1,
    porta: 'Uma corrente partida, com um elo solto no chão, escrito <a>.',
    intro: 'O Elo Perdido sabe para onde quer ir, mas esqueceu o nome do atributo que guarda o endereço.',
    vitoria: 'O elo se reconecta à corrente e o link funciona!',
    desafios: [{
      tipo: 'texto', enunciado: 'Na tag **<a>**, qual **atributo** guarda o endereço de destino do link?', aceitas: ['href'], placeholder: 'atributo',
      comuns: [
        { r: 'src', pq: 'src é o atributo da imagem (e de scripts e vídeos). No link, o atributo é outro.' },
        { r: 'link', pq: 'link é o nome de uma tag (usada para ligar o CSS), não do atributo do <a>.' },
        { r: 'url', pq: 'Não existe atributo url no <a>. O nome vem de "hypertext reference".' },
      ],
      dica: 'Hypertext REFerence.',
      explica: '<a href="https://ifs.edu.br">IFS</a>. href = destino do link; o texto entre as tags é o que aparece.',
    }],
  }),
  S({
    id: 'st2-alt', andar: 2, tipo: 'monstro', nome: 'Coruja Cega', dano: 1,
    porta: 'Uma coruja de olhos fechados está pousada sobre uma moldura vazia.',
    intro: 'A Coruja Cega não vê imagens, mas ouve o leitor de tela. O que o atributo alt faz por ela?',
    vitoria: 'A Coruja ouve a descrição da imagem, sorri e voa para longe.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para que serve o atributo **alt** em <img src="logo.png" alt="Logo do IFS">?',
      opcoes: [
        { t: 'Descrever a imagem para leitores de tela e quando ela não carrega', ok: true, pq: 'É essencial para acessibilidade: pessoas cegas ouvem o texto do alt.' },
        { t: 'Definir a altura da imagem', pq: 'Altura é height (ou CSS). alt vem de "alternativo".' },
        { t: 'Mudar a imagem ao passar o mouse', pq: 'Efeitos ao passar o mouse se fazem com CSS (:hover).' },
        { t: 'Indicar o autor da imagem', pq: 'Crédito de autoria vai no texto da página ou em <figcaption>.' },
      ],
      explica: 'Toda imagem com significado precisa de alt descritivo. Imagens só decorativas levam alt="".',
    }],
  }),
  S({
    id: 'st2-src', andar: 2, tipo: 'monstro', nome: 'Moldura Vazia', dano: 1,
    porta: 'Uma moldura dourada gigante, sem nada dentro.',
    intro: 'A Moldura quer mostrar a foto foto.jpg, mas não sabe em qual atributo da <img> colocar o arquivo.',
    vitoria: 'A foto aparece na moldura e o corredor se ilumina.',
    desafios: [{
      tipo: 'texto', enunciado: 'Na tag **<img>**, qual **atributo** indica o caminho do arquivo da imagem?', aceitas: ['src'], placeholder: 'atributo',
      comuns: [
        { r: 'href', pq: 'href é o destino de um link (<a>). Na imagem, o atributo é outro.' },
        { r: 'alt', pq: 'alt é a descrição da imagem, não o arquivo.' },
        { r: 'img', pq: 'img é o nome da tag. Falta o atributo que diz qual arquivo carregar.' },
      ],
      dica: 'De "source" (fonte).',
      explica: '<img src="img/foto.jpg" alt="descrição">. src = arquivo; alt = descrição.',
    }],
  }),
  S({
    id: 'st2-blank', andar: 2, tipo: 'armadilha', nome: 'Portal da Nova Aba', dano: 1,
    porta: 'Dois portais lado a lado: um leva para outro mundo, o outro troca o mundo atual.',
    intro: 'O link deve abrir o site do IFS numa nova aba, sem fechar a página atual. Qual valor vai no target?',
    vitoria: 'Uma nova aba se abre e a página da vila continua no lugar.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual valor do atributo **target** faz o link abrir numa **nova aba**?', aceitas: ['_blank'], placeholder: 'valor',
      comuns: [
        { r: 'blank', pq: 'Quase: o valor começa com um sublinhado. Sem ele, o navegador trata "blank" como o nome de uma janela.' },
        { r: '_self', pq: '_self é o padrão: abre na mesma aba.' },
        { r: '_new', pq: '_new não é um valor padrão. O certo começa com sublinhado e significa "em branco".' },
      ],
      dica: 'Sublinhado + "em branco", em inglês.',
      explica: 'target="_blank" abre em nova aba; _self (padrão) abre na mesma.',
    }],
  }),
  S({
    id: 'st2-bau', andar: 2, tipo: 'bau', nome: 'Baú do Caminho', dano: 0,
    porta: 'Um baú com um mapa: index.html ao lado de uma pasta img.',
    intro: 'O baú só abre para quem entende o caminho relativo img/logo.png.',
    vitoria: 'O mapa se acende e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Na página index.html, o caminho **img/logo.png** aponta para...',
      opcoes: [
        { t: 'O arquivo logo.png dentro da pasta img, que fica na mesma pasta da página', ok: true, pq: 'É um caminho relativo: parte da pasta onde está o index.html.' },
        { t: 'Um site chamado img', pq: 'Para outro site, o endereço começa com https://.' },
        { t: 'A pasta img na raiz do disco C:', pq: 'Caminhos de sites não usam letras de unidade.' },
        { t: 'Qualquer imagem chamada logo no computador', pq: 'O navegador procura exatamente naquele caminho.' },
      ],
      explica: 'Relativo: img/logo.png (desce para img), ../logo.png (sobe uma pasta). Absoluto: https://site.com/img/logo.png.',
    }],
  }),
  S({
    id: 'st2-guardiao', andar: 2, tipo: 'guardiao', nome: 'Guardiã das Listas', dano: 2,
    porta: 'Uma guardiã segura duas listas de compras: uma com bolinhas e outra com números.',
    intro: 'A Guardiã quer uma lista de ingredientes com bolinhas, sem números. Qual é a estrutura certa?',
    vitoria: 'As bolinhas aparecem e a Guardiã libera a escada para o andar 3!',
    desafios: [{
      tipo: 'mc', enunciado: 'Como fazer uma **lista com marcadores** (bolinhas, sem números)?',
      opcoes: [
        { t: '<ul> com cada item em <li>', ok: true, pq: 'ul = unordered list (não ordenada). Cada item vai num <li>.' },
        { t: '<ol> com cada item em <li>', pq: '<ol> é a lista ordenada: numera os itens.' },
        { t: '<list> com cada item em <item>', pq: 'Essas tags não existem no HTML.' },
        { t: 'Vários <p> começando com •', pq: 'Fica parecido, mas não é uma lista para o navegador nem para o leitor de tela.' },
      ],
      explica: '<ul><li>…</li></ul> = marcadores; <ol><li>…</li></ol> = numerada. Menus de navegação costumam ser <ul>.',
    }],
  }),

  /* ---------------- Andar 3: A Oficina do CSS ---------------- */
  S({
    id: 'st3-link', andar: 3, tipo: 'monstro', nome: 'Alfaiate Desligado', dano: 1,
    porta: 'Um alfaiate com tesoura e fita métrica, parado diante de uma página sem cor.',
    intro: 'O Alfaiate costurou um style.css lindo, mas a página não o usa. Como ligar o arquivo à página?',
    vitoria: 'A página ganha cores e fontes. O Alfaiate aplaude!',
    desafios: [{
      tipo: 'mc', enunciado: 'Como ligar o arquivo **style.css** à página HTML?',
      opcoes: [
        { t: '<link rel="stylesheet" href="style.css"> dentro do <head>', ok: true, pq: 'A tag <link> no <head> carrega a folha de estilos para a página toda.' },
        { t: '<style src="style.css"> no fim do <body>', pq: '<style> serve para CSS escrito dentro da página e não tem src.' },
        { t: '<css>style.css</css>', pq: 'Não existe a tag <css>.' },
        { t: '<a href="style.css">', pq: '<a> cria um link clicável para o arquivo; não aplica os estilos.' },
      ],
      explica: '<link rel="stylesheet" href="style.css"> no <head>. É o jeito recomendado: um CSS para várias páginas.',
    }],
  }),
  S({
    id: 'st3-classe', andar: 3, tipo: 'monstro', nome: 'Duende das Classes', dano: 1,
    porta: 'Vários duendes usam o mesmo crachá: class="destaque".',
    intro: 'O Duende quer pintar todos os elementos com a classe destaque. Qual seletor do CSS os encontra?',
    vitoria: 'Todos os crachás "destaque" ficam amarelos e os duendes comemoram.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **seletor CSS** seleciona os elementos com **class="destaque"**?', aceitas: ['.destaque'], placeholder: 'seletor',
      comuns: [
        { r: '#destaque', pq: '# seleciona pelo id (id="destaque"). Para classe, o símbolo é outro.' },
        { r: 'destaque', pq: 'Sem símbolo, o CSS procura uma tag chamada <destaque>, que não existe.' },
        { r: 'class=destaque', pq: 'Essa é a forma do HTML. No CSS, a classe é indicada com um símbolo antes do nome.' },
      ],
      dica: 'Um ponto antes do nome.',
      explica: '.classe seleciona por classe; #id por id; p, h1, div... selecionam pela tag.',
    }],
  }),
  S({
    id: 'st3-id', andar: 3, tipo: 'armadilha', nome: 'Espelho dos Crachás', dano: 1,
    porta: 'Um espelho mostra dois crachás: um diz id, o outro diz class.',
    intro: 'O Espelho só deixa passar quem souber a diferença entre id e class.',
    vitoria: 'O espelho se parte em duas portas e uma delas se abre.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é a diferença entre **id** e **class**?',
      opcoes: [
        { t: 'O id deve ser único na página; a mesma class pode ser usada em vários elementos', ok: true, pq: 'Use id para um elemento só (ex.: âncora #contato) e class para estilos repetidos.' },
        { t: 'Não há diferença: são sinônimos', pq: 'Há diferença: o id é único e tem prioridade maior no CSS.' },
        { t: 'class só vale para imagens', pq: 'class pode ser usada em qualquer elemento.' },
        { t: 'id só pode ser usado no <body>', pq: 'id pode ser usado em qualquer elemento, mas um mesmo valor só uma vez na página.' },
      ],
      explica: 'id: único, seletor #. class: reutilizável, seletor ponto. Prefira classes para estilizar.',
    }],
  }),
  S({
    id: 'st3-color', andar: 3, tipo: 'monstro', nome: 'Pintor Daltônico', dano: 1,
    porta: 'Um pintor com balde de tinta azul olha para um texto preto.',
    intro: 'O Pintor quer deixar o texto azul, mas só sabe pintar o fundo. Qual propriedade muda a cor do texto?',
    vitoria: 'O texto fica azul e o Pintor guarda o pincel.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **propriedade CSS** muda a **cor do texto**?', aceitas: ['color'], placeholder: 'propriedade',
      comuns: [
        { r: 'background-color', pq: 'background-color muda a cor do fundo, não a das letras.' },
        { r: 'font-color', pq: 'font-color não existe no CSS (é um erro muito comum).' },
        { r: 'cor', pq: 'As propriedades do CSS são em inglês.' },
      ],
      dica: 'Uma palavra, "cor" em inglês.',
      explica: 'color: azul do texto; background-color: cor do fundo. Ex.: h1 { color: #1D6FE0; }',
    }],
  }),
  S({
    id: 'st3-bau', andar: 3, tipo: 'bau', nome: 'Baú Hexadecimal', dano: 0,
    porta: 'Um baú com o código #FF0000 pintado na tampa.',
    intro: 'O baú abre para quem souber qual cor é essa.',
    vitoria: 'O código brilha na cor certa e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'No CSS, qual cor é **#FF0000**?',
      opcoes: [
        { t: 'Vermelho', ok: true, pq: 'Os pares são vermelho, verde e azul (RGB): FF = máximo de vermelho, 00 de verde, 00 de azul.' },
        { t: 'Verde', pq: 'Verde puro seria #00FF00: o máximo fica no segundo par.' },
        { t: 'Azul', pq: 'Azul puro seria #0000FF: o máximo fica no último par.' },
        { t: 'Branco', pq: 'Branco é #FFFFFF: todos no máximo.' },
      ],
      explica: '#RRGGBB: dois dígitos hexadecimais para vermelho, verde e azul. #000000 = preto; #FFFFFF = branco.',
    }],
  }),
  S({
    id: 'st3-guardiao', andar: 3, tipo: 'guardiao', nome: 'Caixeiro das Camadas', dano: 2,
    porta: 'Um caixeiro empilha caixas, uma dentro da outra.',
    intro: 'O Caixeiro guarda o modelo de caixa do CSS (box model). Qual é a ordem das camadas, de dentro para fora?',
    vitoria: 'As caixas se encaixam perfeitamente e a escada para o último andar aparece!',
    desafios: [{
      tipo: 'mc', enunciado: 'No **box model** do CSS, qual é a ordem das camadas **de dentro para fora**?',
      opcoes: [
        { t: 'Conteúdo, padding, border, margin', ok: true, pq: 'O padding é o espaço interno; a border é a borda; a margin é o espaço externo, até os vizinhos.' },
        { t: 'Conteúdo, margin, border, padding', pq: 'A margin é a camada mais de fora, não a segunda.' },
        { t: 'Border, conteúdo, padding, margin', pq: 'A borda envolve o conteúdo e o padding; não fica dentro deles.' },
        { t: 'Padding, conteúdo, margin, border', pq: 'O conteúdo é o centro da caixa.' },
      ],
      explica: 'Conteúdo → padding (dentro da borda) → border → margin (fora da borda). box-sizing: border-box facilita as contas.',
    }],
  }),

  /* ---------------- Andar 4: O Castelo do Layout ---------------- */
  S({
    id: 'st4-flex', andar: 4, tipo: 'monstro', nome: 'Serpente Flexível', dano: 1,
    porta: 'Uma serpente se dobra em qualquer formato, alinhando caixas em fila.',
    intro: 'A Serpente alinha os itens lado a lado. Qual valor de display transforma um elemento num container flexível?',
    vitoria: 'As caixas se alinham em fila e a serpente se estica para o lado.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **valor** da propriedade **display** ativa o **Flexbox** num container?', aceitas: ['flex', 'display: flex', 'display:flex'], placeholder: 'valor',
      comuns: [
        { r: 'flexbox', pq: 'Flexbox é o nome do recurso. O valor escrito no CSS é mais curto.' },
        { r: 'block', pq: 'block empilha os elementos um embaixo do outro, sem os recursos do Flexbox.' },
        { r: 'grid', pq: 'grid ativa o CSS Grid, outro sistema de layout (em linhas e colunas).' },
      ],
      dica: 'O começo de "flexbox".',
      explica: '.menu { display: flex; } coloca os filhos lado a lado. Depois, justify-content e align-items os alinham.',
    }],
  }),
  S({
    id: 'st4-justify', andar: 4, tipo: 'monstro', nome: 'Rainha do Centro', dano: 1,
    porta: 'Uma rainha exige que os botões fiquem bem no meio da faixa.',
    intro: 'Num container com display: flex (em linha), qual propriedade centraliza os itens na horizontal?',
    vitoria: 'Os botões vão para o centro e a Rainha sorri.',
    desafios: [{
      tipo: 'mc', enunciado: 'Num container **display: flex** (direção em linha), qual declaração **centraliza os itens na horizontal**?',
      opcoes: [
        { t: 'justify-content: center;', ok: true, pq: 'justify-content alinha no eixo principal, que em linha é o horizontal.' },
        { t: 'align-items: center;', pq: 'align-items alinha no outro eixo: em linha, ele centraliza na vertical.' },
        { t: 'text-align: middle;', pq: 'text-align alinha texto, e o valor certo seria center, não middle.' },
        { t: 'float: center;', pq: 'float não tem o valor center.' },
      ],
      explica: 'Flex em linha: justify-content = horizontal; align-items = vertical. Os dois em center centralizam tudo.',
    }],
  }),
  S({
    id: 'st4-viewport', andar: 4, tipo: 'armadilha', nome: 'Lente Encolhedora', dano: 1,
    porta: 'Uma lente gigante encolhe a página até as letras ficarem minúsculas no celular.',
    intro: 'Sem a meta tag certa, o celular mostra a página de computador em miniatura. Para que serve a meta viewport?',
    vitoria: 'A lente se ajusta e a página cabe direitinho na tela do celular.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para que serve <meta name="viewport" content="width=device-width, initial-scale=1">?',
      opcoes: [
        { t: 'Fazer a página usar a largura real da tela do celular, sem aparecer em miniatura', ok: true, pq: 'Sem ela, o celular simula uma tela larga e encolhe tudo; as media queries também não funcionam direito.' },
        { t: 'Esconder a página dos buscadores', pq: 'Isso seria com meta robots.' },
        { t: 'Definir o título da aba', pq: 'O título da aba é o <title>.' },
        { t: 'Mudar a cor da barra do navegador', pq: 'Isso é a meta theme-color.' },
      ],
      explica: 'A meta viewport é obrigatória em site responsivo: sem ela, o celular mostra a versão de computador em miniatura.',
    }],
  }),
  S({
    id: 'st4-media', andar: 4, tipo: 'monstro', nome: 'Metamorfo das Telas', dano: 1,
    porta: 'Uma criatura muda de forma conforme a largura da sala.',
    intro: 'O Metamorfo quer estilos diferentes só para telas pequenas. Qual regra do CSS faz isso?',
    vitoria: 'A página se adapta ao celular e o Metamorfo aplaude a mudança.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **regra do CSS** aplica estilos **só em certas larguras de tela** (ex.: ____ (max-width: 600px) { … })?', aceitas: ['@media'], placeholder: '@...',
      comuns: [
        { r: 'media', pq: 'Quase: as regras especiais do CSS começam com @.' },
        { r: '@import', pq: '@import traz outro arquivo CSS; não depende da largura da tela.' },
        { r: '@screen', pq: 'Não existe @screen no CSS padrão. A regra é @media (que pode usar "screen" dentro).' },
      ],
      dica: '@ + "mídia" em inglês.',
      explica: '@media (max-width: 600px) { … } vale só em telas de até 600 px. É a base do site responsivo.',
    }],
  }),
  S({
    id: 'st4-bau', andar: 4, tipo: 'bau', nome: 'Baú Semântico', dano: 0,
    porta: 'Um baú dividido em partes com etiquetas: header, nav, main e footer.',
    intro: 'O baú pergunta por que usar essas tags em vez de só <div>.',
    vitoria: 'As etiquetas se acendem e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Por que usar tags **semânticas** como **<header>, <nav>, <main> e <footer>** em vez de só <div>?',
      opcoes: [
        { t: 'Elas dizem o papel de cada parte, o que ajuda leitores de tela e buscadores', ok: true, pq: 'Um leitor de tela pode pular direto para o <main> ou para o <nav>, e o Google entende melhor a página.' },
        { t: 'Elas deixam a página mais colorida', pq: 'A aparência vem do CSS. As tags semânticas dizem o significado.' },
        { t: 'Elas fazem a página carregar sem internet', pq: 'Funcionar sem internet não depende das tags usadas.' },
        { t: 'Elas são obrigatórias para o CSS funcionar', pq: 'O CSS funciona com qualquer tag, inclusive <div>.' },
      ],
      explica: 'HTML semântico: header (topo), nav (menu), main (conteúdo principal), section/article, footer (rodapé).',
    }],
  }),
  S({
    id: 'st-chefe-dragao', andar: 4, tipo: 'chefe', nome: 'O Dragão da Página Quebrada', dano: 2,
    porta: 'No alto do castelo, uma página publicada está em ruínas: sem imagem, sem estilo e com link quebrado.',
    intro: 'O Dragão da Página Quebrada destruiu o site da turma! Consertem os três defeitos antes da apresentação.',
    vitoria: 'A imagem aparece, as cores voltam e o link funciona. O Dragão da Página Quebrada foi derrotado!',
    desafios: [
      {
        tipo: 'mc', enunciado: '**Defeito 1.** No computador a imagem aparece, mas no site publicado (GitHub Pages) não. O código é <img src="Img/Logo.PNG"> e o arquivo está em **img/logo.png**. O que falhou?',
        opcoes: [
          { t: 'Maiúsculas e minúsculas: o servidor diferencia Img/Logo.PNG de img/logo.png', ok: true, pq: 'O Windows não liga para maiúsculas, mas o servidor da web liga. Escreva o caminho exatamente igual.' },
          { t: 'O GitHub Pages não aceita imagens PNG', pq: 'Ele aceita PNG, JPG, SVG, WebP e outros.' },
          { t: 'Falta o atributo alt', pq: 'O alt é importante para acessibilidade, mas a falta dele não impede a imagem de carregar.' },
          { t: 'A imagem precisa estar dentro do <head>', pq: 'Imagens visíveis ficam no <body>.' },
        ],
        explica: 'Na web, Logo.PNG e logo.png são arquivos diferentes. Use nomes minúsculos, sem espaços nem acentos.',
      },
      {
        tipo: 'texto', enunciado: '**Defeito 2.** O CSS não carrega. O <head> tem <link rel="stylesheet" href="estilo.css">, mas o arquivo na mesma pasta se chama **style.css**. Qual valor deve ficar no **href**?',
        aceitas: ['style.css', 'href="style.css"', './style.css'], placeholder: 'arquivo',
        comuns: [
          { r: 'estilo.css', pq: 'É o valor que está lá agora, e não existe arquivo com esse nome. O href deve ser igual ao nome do arquivo.' },
          { r: 'stylesheet', pq: 'stylesheet é o valor do rel. O href recebe o nome do arquivo.' },
          { r: 'style', pq: 'Falta a extensão .css: o nome precisa ser exatamente igual ao do arquivo.' },
        ],
        dica: 'O href precisa ser exatamente o nome do arquivo que existe.',
        explica: 'O href deve bater com o nome real do arquivo: href="style.css". Confira no console do navegador (F12) os erros 404.',
      },
      {
        tipo: 'mc', enunciado: '**Defeito 3.** O link <a href="www.ifs.edu.br">IFS</a> leva a uma página de erro dentro do próprio site da turma. Por quê?',
        opcoes: [
          { t: 'Falta o https://: sem ele, o navegador procura uma pasta chamada www.ifs.edu.br no próprio site', ok: true, pq: 'Sem o protocolo, o endereço é tratado como caminho relativo. O certo é href="https://www.ifs.edu.br".' },
          { t: 'O texto do link precisa estar em maiúsculas', pq: 'O texto do link não muda o destino.' },
          { t: 'Links para outros sites são proibidos no HTML', pq: 'Links para outros sites são a base da web.' },
          { t: 'Falta o atributo alt no link', pq: 'alt é da imagem. O problema está no endereço do href.' },
        ],
        explica: 'Link externo = endereço completo com https://. Sem o protocolo, vira caminho relativo dentro do próprio site.',
      },
    ],
  }),
];

export const ANDARES_SITES: Andar[] = [
  {
    n: 1, nome: 'A Praça das Tags', assunto: 'Estrutura do HTML: doctype, head, body, títulos e parágrafos',
    intro: 'A Vila do HTML acorda. Na Praça das Tags, cada construção começa com a estrutura certa.',
    salas: ['st1-doctype', 'st1-head', 'st1-h1', 'st1-p', 'st1-bau'], guardiao: 'st1-guardiao',
  },
  {
    n: 2, nome: 'O Bosque dos Links e Imagens', assunto: 'Links, imagens, caminhos e listas',
    intro: 'Trilhas se ligam umas às outras como links, e as árvores exibem molduras. No Bosque, tudo tem endereço.',
    salas: ['st2-href', 'st2-alt', 'st2-src', 'st2-blank', 'st2-bau'], guardiao: 'st2-guardiao',
  },
  {
    n: 3, nome: 'A Oficina do CSS', assunto: 'Ligar o CSS, seletores, cores e box model',
    intro: 'Tecidos, tintas e réguas por todo lado. Na Oficina do CSS, a página ganha roupa nova.',
    salas: ['st3-link', 'st3-classe', 'st3-id', 'st3-color', 'st3-bau'], guardiao: 'st3-guardiao',
  },
  {
    n: 4, nome: 'O Castelo do Layout', assunto: 'Flexbox, responsividade e HTML semântico',
    intro: 'No alto da vila, o castelo muda de forma em cada tela. Lá dentro, o Dragão da Página Quebrada destruiu o site da turma.',
    salas: ['st4-flex', 'st4-justify', 'st4-viewport', 'st4-media', 'st4-bau'], guardiao: 'st-chefe-dragao',
  },
];

export const CAMPANHA_SITES: Campanha = {
  id: 'sites',
  titulo: 'A Vila do HTML',
  disciplina: 'Construção de Sites 1',
  resumo: 'Do <!DOCTYPE> ao Flexbox: estrutura, links, imagens, CSS, box model, responsividade e o Dragão da Página Quebrada.',
  andares: ANDARES_SITES,
  salas: SALAS_SITES,
  nomesClasses: { guardiao: 'Guardião do Doctype', arcanista: 'Arcanista do CSS', batedor: 'Batedor dos Links', curandeiro: 'Curandeira da Acessibilidade' },
  vitoria: 'Vitória! O site da turma está no ar.',
};
