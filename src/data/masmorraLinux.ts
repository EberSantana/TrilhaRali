/**
 * Campanha 6 do RPGBox: "A Cidadela do Pinguim" (Sistema Operacional Linux).
 * Conceitos e terminal, diretórios, comandos de arquivos e redirecionamento, permissões, pacotes e processos.
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_LINUX: Sala[] = [
  /* ---------------- Andar 1: O Portão do Kernel ---------------- */
  S({
    id: 'lx1-kernel', andar: 1, tipo: 'monstro', nome: 'Pinguim Guardião', dano: 1,
    porta: 'Um pinguim de óculos bloqueia a entrada com cara de poucos amigos.',
    intro: 'O Pinguim só deixa entrar quem sabe o que ele realmente é. "Linux é um sistema inteiro ou só uma parte dele?"',
    vitoria: 'O Pinguim bate as asas, satisfeito, e abre caminho.',
    desafios: [{
      tipo: 'mc', enunciado: 'Em sentido estrito, o **Linux** é...',
      opcoes: [
        { t: 'O kernel (núcleo) que conversa com o hardware', ok: true, pq: 'O Linux é o núcleo. As distribuições juntam o kernel com programas, interface e gerenciador de pacotes.' },
        { t: 'Um programa de escritório', pq: 'Programas de escritório, como o LibreOffice, rodam sobre o sistema; não são o Linux.' },
        { t: 'Uma versão gratuita do Windows', pq: 'Linux e Windows são sistemas diferentes, de origens diferentes.' },
        { t: 'Um navegador de internet', pq: 'Navegadores como o Firefox rodam no Linux, mas não são o Linux.' },
      ],
      explica: 'Linux = kernel. Ubuntu, Debian, Fedora e Mint são distribuições: kernel + programas + jeito de instalar pacotes.',
    }],
  }),
  S({
    id: 'lx1-distro', andar: 1, tipo: 'monstro', nome: 'Camaleão das Distribuições', dano: 1,
    porta: 'Um camaleão muda de cor a cada segundo: laranja, azul, verde.',
    intro: 'O Camaleão se disfarça de vários sistemas. Só um dos disfarces é uma distribuição Linux de verdade.',
    vitoria: 'O Camaleão fica laranja, a cor do Ubuntu, e sai andando.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destes é uma **distribuição Linux**?',
      opcoes: [
        { t: 'Ubuntu', ok: true, pq: 'O Ubuntu é uma das distribuições mais usadas em escolas e servidores, baseada no Debian.' },
        { t: 'Windows 11', pq: 'O Windows é da Microsoft e tem outro núcleo (NT).' },
        { t: 'macOS', pq: 'O macOS é da Apple, com núcleo próprio (XNU), de família Unix, mas não é Linux.' },
        { t: 'MS-DOS', pq: 'O MS-DOS é o antigo sistema em texto da Microsoft.' },
      ],
      explica: 'Distribuições: Ubuntu, Debian, Mint, Fedora, Arch... Todas usam o kernel Linux.',
    }],
  }),
  S({
    id: 'lx1-root', andar: 1, tipo: 'monstro', nome: 'Gigante Todo-Poderoso', dano: 1,
    porta: 'Uma sombra enorme ocupa o fundo da sala. Ela pode tudo no sistema.',
    intro: 'O Gigante é o superusuário, que pode tudo. "Qual é o meu nome no Linux?"',
    vitoria: 'O Gigante ouve o próprio nome, sorri e encolhe até caber na porta.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é o **nome do superusuário** (administrador) no Linux?', aceitas: ['root'], placeholder: 'nome do usuário',
      comuns: [
        { r: 'sudo', pq: 'sudo é o comando para agir com os poderes do superusuário. O nome do usuário é outro.' },
        { r: 'admin', pq: 'admin é comum em outros sistemas e roteadores. No Linux o superusuário tem nome próprio.' },
        { r: 'administrador', pq: 'Administrador é o nome no Windows. No Linux o nome é curto, em inglês: "raiz".' },
      ],
      dica: 'Em inglês, "raiz".',
      explica: 'root é o superusuário. No dia a dia, usa-se uma conta comum e o sudo só quando necessário.',
    }],
  }),
  S({
    id: 'lx1-livre', andar: 1, tipo: 'armadilha', nome: 'Portal das Quatro Liberdades', dano: 1,
    porta: 'Quatro chaves de bronze estão penduradas na porta.',
    intro: 'Cada chave é uma liberdade do software livre. A porta só abre para quem souber o que elas permitem.',
    vitoria: 'As quatro chaves giram juntas e o portal se abre.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um programa ser **software livre** (como o Linux, licença GPL) significa poder...',
      opcoes: [
        { t: 'Usar, estudar o código, modificar e redistribuir o programa', ok: true, pq: 'São as quatro liberdades do software livre. "Livre" é de liberdade, não necessariamente de preço.' },
        { t: 'Usar só por 30 dias, sem pagar', pq: 'Isso é um programa de avaliação (trial), não software livre.' },
        { t: 'Usar sem ver nem alterar o código', pq: 'Sem acesso ao código, não é software livre.' },
        { t: 'Vender, mas proibir que outros mudem o código', pq: 'A GPL garante que quem recebe o programa também possa modificá-lo.' },
      ],
      explica: 'Software livre = 4 liberdades: usar, estudar, modificar e redistribuir. O Linux usa a licença GPL.',
    }],
  }),
  S({
    id: 'lx1-bau', andar: 1, tipo: 'bau', nome: 'Baú do Prompt', dano: 0,
    porta: 'Um baú com dois símbolos gravados: $ e #.',
    intro: 'O baú só abre se vocês souberem o que significa o # no fim do prompt.',
    vitoria: 'O símbolo brilha e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'No terminal, o prompt termina em **#** em vez de **$**. O que isso indica?',
      opcoes: [
        { t: 'Que você está como root (superusuário)', ok: true, pq: 'O # avisa que cada comando tem poder total: cuidado redobrado.' },
        { t: 'Que o terminal está sem internet', pq: 'O símbolo do prompt não tem relação com a rede.' },
        { t: 'Que é um comentário', pq: 'Em scripts, # começa um comentário, mas no fim do prompt ele indica o usuário root.' },
        { t: 'Que o teclado está em outro idioma', pq: 'O idioma do teclado não muda o prompt.' },
      ],
      explica: '$ = usuário comum; # = root. Ao ver o #, confira duas vezes cada comando.',
    }],
  }),
  S({
    id: 'lx1-guardiao', andar: 1, tipo: 'guardiao', nome: 'Bússola Perdida', dano: 2,
    porta: 'Uma bússola gigante gira sem parar na frente da escada.',
    intro: 'A Bússola perdeu o norte. "Em que pasta eu estou?", ela pergunta. Qual comando responde?',
    vitoria: 'A agulha para no lugar certo e a escada para o andar 2 se ilumina!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando mostra **em qual diretório (pasta) você está** no terminal?', aceitas: ['pwd'], placeholder: 'comando',
      comuns: [
        { r: 'cd', pq: 'cd troca de pasta. Sem argumentos, ele leva para a pasta pessoal, mas não mostra onde você está.' },
        { r: 'ls', pq: 'ls lista o conteúdo da pasta, não o caminho dela.' },
        { r: 'whoami', pq: 'whoami mostra qual usuário você é, não a pasta.' },
      ],
      dica: 'Print Working Directory.',
      explica: 'pwd mostra o caminho completo da pasta atual, por exemplo /home/ana/projetos.',
    }],
  }),

  /* ---------------- Andar 2: O Labirinto dos Diretórios ---------------- */
  S({
    id: 'lx2-ls', andar: 2, tipo: 'monstro', nome: 'Aranha dos Ocultos', dano: 1,
    porta: 'Teias finas cobrem arquivos que quase não se veem.',
    intro: 'A Aranha esconde os arquivos que começam com ponto. Qual comando lista tudo, inclusive os ocultos, com detalhes?',
    vitoria: 'Os arquivos ocultos aparecem, com dono e permissões, e a aranha foge.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando lista **todos** os arquivos (inclusive os **ocultos**) em **formato longo** (com permissões, dono e tamanho)?',
      aceitas: ['ls -la', 'ls -al', 'ls -l -a', 'ls -a -l'], placeholder: 'comando com opções',
      comuns: [
        { r: 'ls', pq: 'ls sozinho não mostra os ocultos nem os detalhes. Faltam as duas opções.' },
        { r: 'ls -l', pq: 'ls -l mostra os detalhes, mas ainda esconde os arquivos ocultos. Falta uma opção.' },
        { r: 'ls -a', pq: 'ls -a mostra os ocultos, mas sem permissões nem tamanho. Falta uma opção.' },
        { r: 'dir', pq: 'dir é do Windows. No Linux, o comando de listar é outro.' },
      ],
      dica: '-l = long (formato longo); -a = all (todos).',
      explica: 'ls -la = l (formato longo) + a (todos, inclusive ocultos). A ordem das opções não importa.',
    }],
  }),
  S({
    id: 'lx2-raiz', andar: 2, tipo: 'armadilha', nome: 'Árvore Invertida', dano: 1,
    porta: 'Uma árvore cresce de cabeça para baixo: a raiz fica no teto.',
    intro: 'No topo da árvore está a pasta de onde todas as outras saem. O que representa a barra / sozinha?',
    vitoria: 'A árvore se endireita e libera a passagem.',
    desafios: [{
      tipo: 'mc', enunciado: 'No Linux, o que é o diretório **/** (uma barra sozinha)?',
      opcoes: [
        { t: 'O diretório raiz, de onde saem todas as outras pastas', ok: true, pq: 'Tudo fica dentro dele: /home, /etc, /bin, /usr... Inclusive pendrives, montados em subpastas.' },
        { t: 'A pasta pessoal do usuário', pq: 'A pasta pessoal fica em /home/usuario e tem o atalho ~.' },
        { t: 'A lixeira', pq: 'O terminal não tem lixeira: o / é a raiz do sistema.' },
        { t: 'O disco C:', pq: 'O Linux não usa letras de unidade: tudo fica numa árvore única que começa em /.' },
      ],
      explica: '/ = raiz. /home = pastas dos usuários. /etc = configurações. /bin e /usr/bin = programas.',
    }],
  }),
  S({
    id: 'lx2-home', andar: 2, tipo: 'monstro', nome: 'Til Saudoso', dano: 1,
    porta: 'Um sinal ondulado ~ flutua no ar, procurando a sua casa.',
    intro: 'O Til Saudoso é um atalho: ele sempre volta para a pasta pessoal. Que símbolo ele é?',
    vitoria: 'O Til encontra a própria casa e se acalma.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **símbolo** representa, no terminal, a **pasta pessoal** do usuário (ex.: /home/ana)?', aceitas: ['~'], placeholder: 'um símbolo',
      comuns: [
        { r: '/', pq: '/ sozinho é a raiz do sistema, não a pasta pessoal.' },
        { r: '../', pq: '../ (ou ..) é a pasta de cima da pasta atual.' },
        { r: '/home', pq: '/home é a pasta que guarda as pastas de todos os usuários. O atalho da sua pasta é um único símbolo.' },
        { r: './', pq: './ (ou .) é a pasta atual, onde você está agora.' },
      ],
      dica: 'É o "til", o mesmo de "não".',
      explica: '~ = /home/seu_usuario. cd ~ (ou só cd) leva você de volta para casa.',
    }],
  }),
  S({
    id: 'lx2-mkdir', andar: 2, tipo: 'monstro', nome: 'Construtor de Pastas', dano: 1,
    porta: 'Um anão segura tijolos com o formato de pastas.',
    intro: 'O Construtor quer uma pasta nova chamada projetos. Qual comando a cria?',
    vitoria: 'A pasta aparece e o Construtor guarda os tijolos.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando **cria uma pasta** chamada **projetos**?', aceitas: ['mkdir projetos'], placeholder: 'comando completo',
      comuns: [
        { r: 'touch projetos', pq: 'touch cria um arquivo vazio, não uma pasta.' },
        { r: 'cd projetos', pq: 'cd entra numa pasta que já existe; não cria.' },
        { r: 'mkdir', pq: 'O comando é esse, mas falta o nome da pasta.' },
      ],
      dica: 'Make directory.',
      explica: 'mkdir projetos cria a pasta; mkdir -p a/b/c cria as pastas intermediárias também.',
    }],
  }),
  S({
    id: 'lx2-bau', andar: 2, tipo: 'bau', nome: 'Baú do Ponto', dano: 0,
    porta: 'Um baú pequeno, quase invisível, com um ponto pintado na tampa.',
    intro: 'O baú pergunta: o que torna um arquivo oculto no Linux?',
    vitoria: 'O ponto brilha e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'O que faz um arquivo ficar **oculto** no Linux, como o **.bashrc**?',
      opcoes: [
        { t: 'O nome começar com ponto', ok: true, pq: 'Basta o ponto no início do nome: o ls comum não o mostra; o ls -a mostra.' },
        { t: 'Uma opção nas propriedades do arquivo', pq: 'Isso é no Windows. No Linux, quem decide é o nome.' },
        { t: 'Estar dentro da pasta /oculto', pq: 'Não existe essa pasta especial: o que conta é o ponto no começo do nome.' },
        { t: 'Ter a extensão .hide', pq: 'Extensão não oculta arquivo no Linux.' },
      ],
      explica: 'Arquivos que começam com . ficam ocultos (configurações como .bashrc e .gitignore). Veja-os com ls -a.',
    }],
  }),
  S({
    id: 'lx2-guardiao', andar: 2, tipo: 'guardiao', nome: 'Cartógrafo dos Caminhos', dano: 2,
    porta: 'Um cartógrafo segura quatro mapas e só um começa na raiz.',
    intro: 'O Cartógrafo quer saber qual dos caminhos é absoluto: aquele que funciona de qualquer pasta.',
    vitoria: 'O Cartógrafo dobra os mapas e abre a escada para o andar 3!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destes é um **caminho absoluto**?',
      opcoes: [
        { t: '/etc/hosts', ok: true, pq: 'Começa na raiz /: funciona igual, esteja você em qualquer pasta.' },
        { t: 'documentos/aula.txt', pq: 'É relativo: depende da pasta em que você está.' },
        { t: '../fotos', pq: 'É relativo: sobe uma pasta a partir de onde você está.' },
        { t: './script.sh', pq: 'É relativo à pasta atual (o ponto).' },
      ],
      explica: 'Absoluto começa com / (ou ~). Relativo parte da pasta atual: nome, ./ ou ../.',
    }],
  }),

  /* ---------------- Andar 3: A Forja dos Comandos ---------------- */
  S({
    id: 'lx3-cp', andar: 3, tipo: 'monstro', nome: 'Gêmeo do Arquivo', dano: 1,
    porta: 'Dois arquivos idênticos se olham, desconfiados.',
    intro: 'O Gêmeo quer uma cópia de notas.txt chamada backup.txt, sem perder o original. Qual comando?',
    vitoria: 'A cópia aparece ao lado do original e os gêmeos se abraçam.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando **copia** notas.txt para um novo arquivo **backup.txt**, mantendo o original?', aceitas: ['cp notas.txt backup.txt'], placeholder: 'comando completo',
      comuns: [
        { r: 'mv notas.txt backup.txt', pq: 'mv move (ou renomeia): o notas.txt deixaria de existir.' },
        { r: 'copy notas.txt backup.txt', pq: 'copy é do Windows. No Linux o comando é mais curto.' },
        { r: 'cp backup.txt notas.txt', pq: 'A ordem é origem e depois destino. Assim você copiaria o backup por cima das notas.' },
      ],
      dica: 'cp origem destino.',
      explica: 'cp origem destino copia; mv origem destino move ou renomeia; cp -r copia pastas.',
    }],
  }),
  S({
    id: 'lx3-rm', andar: 3, tipo: 'armadilha', nome: 'Abismo do rm', dano: 1,
    porta: 'Um buraco sem fundo com a placa: "rm -r: não há volta".',
    intro: 'O Abismo engole quem não conhece o rm. O que acontece com "rm -r provas"?',
    vitoria: 'O grupo contorna o abismo com cuidado e chega ao outro lado.',
    desafios: [{
      tipo: 'mc', enunciado: 'O que faz o comando **rm -r provas**?',
      opcoes: [
        { t: 'Apaga a pasta provas e tudo dentro dela, sem passar por lixeira', ok: true, pq: 'O -r (recursivo) entra nas subpastas. No terminal não há lixeira: confira antes de apertar Enter.' },
        { t: 'Renomeia a pasta provas', pq: 'Renomear é com mv.' },
        { t: 'Move a pasta para a lixeira', pq: 'O rm não usa lixeira: apaga direto.' },
        { t: 'Mostra o conteúdo da pasta provas', pq: 'Para listar, o comando é ls provas.' },
      ],
      explica: 'rm apaga arquivo; rm -r apaga pasta com conteúdo; rm -i pergunta antes de cada um. Não há lixeira.',
    }],
  }),
  S({
    id: 'lx3-cat', andar: 3, tipo: 'monstro', nome: 'Gato Leitor', dano: 1,
    porta: 'Um gato preto lê um pergaminho em voz alta.',
    intro: 'O Gato Leitor tem o mesmo nome de um comando. O que faz "cat notas.txt"?',
    vitoria: 'O gato termina a leitura, se espreguiça e dorme.',
    desafios: [{
      tipo: 'mc', enunciado: 'O que faz o comando **cat notas.txt**?',
      opcoes: [
        { t: 'Mostra o conteúdo do arquivo no terminal', ok: true, pq: 'cat (de "concatenar") imprime o arquivo. Para arquivos longos, less permite rolar.' },
        { t: 'Apaga o arquivo', pq: 'Apagar é com rm.' },
        { t: 'Abre o arquivo para edição', pq: 'Para editar no terminal, use nano notas.txt.' },
        { t: 'Mostra o tamanho do arquivo', pq: 'Tamanho é com ls -l ou du -h.' },
      ],
      explica: 'cat mostra; less mostra com rolagem; nano edita; head e tail mostram o começo e o fim.',
    }],
  }),
  S({
    id: 'lx3-grep', andar: 3, tipo: 'monstro', nome: 'Caçador de Palavras', dano: 1,
    porta: 'Um caçador com uma lupa enorme procura uma palavra num livro de mil páginas.',
    intro: 'O Caçador quer achar todas as linhas com a palavra "erro" num arquivo de log. Qual comando faz isso?',
    vitoria: 'As linhas com "erro" acendem em vermelho e o Caçador agradece.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando **procura as linhas que contêm uma palavra** dentro de um arquivo (ex.: _____ erro sistema.log)?', aceitas: ['grep'], placeholder: 'comando',
      comuns: [
        { r: 'find', pq: 'find procura arquivos pelo nome (ou outras características), não palavras dentro deles.' },
        { r: 'cat', pq: 'cat mostra o arquivo inteiro; não filtra as linhas.' },
        { r: 'search', pq: 'Não existe o comando search no terminal. O nome tem quatro letras.' },
      ],
      dica: 'Quatro letras, começa com g.',
      explica: 'grep palavra arquivo mostra só as linhas com a palavra; grep -i ignora maiúsculas; grep -r procura em pastas.',
    }],
  }),
  S({
    id: 'lx3-bau', andar: 3, tipo: 'bau', nome: 'Baú do Cano', dano: 0,
    porta: 'Um cano de metal sai de um baú e entra em outro.',
    intro: 'O cano liga dois comandos. O baú abre para quem souber o que faz a barra vertical |.',
    vitoria: 'Algo desce pelo cano e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Em **ls -l | grep txt**, o que faz o símbolo **|** (pipe)?',
      opcoes: [
        { t: 'Envia a saída do primeiro comando como entrada do segundo', ok: true, pq: 'A lista do ls vai direto para o grep, que filtra só as linhas com "txt".' },
        { t: 'Roda os dois comandos ao mesmo tempo, sem ligação', pq: 'Isso seria com & (segundo plano). O pipe liga a saída de um à entrada do outro.' },
        { t: 'Grava o resultado num arquivo', pq: 'Gravar em arquivo é com > ou >>.' },
        { t: 'Separa comentários', pq: 'Comentários começam com #.' },
      ],
      explica: 'Pipe | = encadear comandos. Exemplo: cat log | grep erro | wc -l conta as linhas com erro.',
    }],
  }),
  S({
    id: 'lx3-guardiao', andar: 3, tipo: 'guardiao', nome: 'Escriba das Setas', dano: 2,
    porta: 'Um escriba segura duas setas: uma simples e uma dupla.',
    intro: 'O Escriba guarda o diário da cidadela. Ele quer acrescentar uma linha no fim sem apagar o que já está escrito.',
    vitoria: 'A linha nova entra no fim do diário e a escada do último andar aparece!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **símbolo** de redirecionamento **acrescenta** a saída no **fim** de um arquivo, sem apagar o conteúdo (ex.: echo "oi" ___ diario.txt)?', aceitas: ['>>'], placeholder: 'símbolo',
      comuns: [
        { r: '>', pq: 'Um > só sobrescreve: o arquivo perde tudo o que tinha antes.' },
        { r: '|', pq: 'O pipe manda a saída para outro comando, não para um arquivo.' },
        { r: '<', pq: '< faz o contrário: usa o arquivo como entrada do comando.' },
      ],
      dica: 'É a seta simples, dobrada.',
      explica: '> sobrescreve; >> acrescenta no fim; < lê de um arquivo; | passa para outro comando.',
    }],
  }),

  /* ---------------- Andar 4: O Trono das Permissões ---------------- */
  S({
    id: 'lx4-rwx', andar: 4, tipo: 'monstro', nome: 'Esfinge das Letras', dano: 1,
    porta: 'Na parede, gravado em pedra: -rwxr-xr--',
    intro: 'A Esfinge mostra as permissões de um arquivo e pergunta quem pode fazer o quê.',
    vitoria: 'A Esfinge acena com a cabeça e libera o corredor.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um arquivo tem as permissões **-rwxr-xr--**. O que isso significa?',
      opcoes: [
        { t: 'Dono: ler, escrever e executar; grupo: ler e executar; outros: só ler', ok: true, pq: 'Os 9 caracteres vêm em trios: dono (rwx), grupo (r-x), outros (r--).' },
        { t: 'Todos podem ler, escrever e executar', pq: 'Isso seria rwxrwxrwx. Aqui o grupo e os outros têm menos permissões.' },
        { t: 'Só o grupo pode executar', pq: 'O dono também pode: o primeiro trio é rwx.' },
        { t: 'O arquivo é uma pasta', pq: 'Pasta começa com d (drwx...). Aqui o primeiro caractere é -, de arquivo comum.' },
      ],
      explica: 'Primeiro caractere: - arquivo, d pasta. Depois três trios: dono, grupo e outros, com r (ler), w (escrever) e x (executar).',
    }],
  }),
  S({
    id: 'lx4-chmod', andar: 4, tipo: 'armadilha', nome: 'Cofre dos Números', dano: 1,
    porta: 'Um cofre com três rodas numeradas de 0 a 7.',
    intro: 'No chmod, cada permissão vale um número: r = 4, w = 2, x = 1. Qual número dá as três ao mesmo tempo?',
    vitoria: 'As rodas giram, o cofre faz clique e a passagem se abre.',
    desafios: [{
      tipo: 'texto', enunciado: 'No modo numérico do **chmod** (r = 4, w = 2, x = 1), qual número representa **rwx** (ler, escrever e executar)?', aceitas: ['7', 'sete'], placeholder: 'um número',
      comuns: [
        { r: '3', pq: '3 é a quantidade de permissões. O valor é a soma: 4 + 2 + 1.' },
        { r: '6', pq: '6 = 4 + 2 = rw-: falta o x (executar).' },
        { r: '421', pq: 'Os valores são somados num único dígito por trio, não escritos lado a lado.' },
        { r: '5', pq: '5 = 4 + 1 = r-x: falta o w (escrever).' },
      ],
      dica: 'Some os três valores.',
      explica: 'rwx = 4 + 2 + 1 = 7. Assim, chmod 754 = dono rwx (7), grupo r-x (5), outros r-- (4).',
    }],
  }),
  S({
    id: 'lx4-sudo', andar: 4, tipo: 'monstro', nome: 'Porteiro do Sudo', dano: 1,
    porta: 'Um porteiro de terno pede a senha a quem quer passar.',
    intro: 'O Porteiro do Sudo empresta poderes por um instante. Para que serve o comando sudo?',
    vitoria: 'O Porteiro confere a senha e abre a porta com uma reverência.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para que serve colocar **sudo** antes de um comando (ex.: sudo apt update)?',
      opcoes: [
        { t: 'Executar aquele comando com privilégios de administrador (root)', ok: true, pq: 'O sudo pede a sua senha e roda só aquele comando como root.' },
        { t: 'Executar o comando mais rápido', pq: 'O sudo não muda a velocidade; muda as permissões.' },
        { t: 'Desfazer o último comando', pq: 'O terminal não tem "desfazer". O sudo dá permissão de root a um comando.' },
        { t: 'Executar o comando em outro computador', pq: 'Para outro computador, usa-se ssh.' },
      ],
      explica: 'sudo = "superuser do". Use só quando o comando realmente precisa mexer no sistema.',
    }],
  }),
  S({
    id: 'lx4-apt', andar: 4, tipo: 'monstro', nome: 'Mercador dos Pacotes', dano: 1,
    porta: 'Um mercador com uma carroça cheia de caixas etiquetadas: htop, git, nano...',
    intro: 'O Mercador entrega qualquer pacote para quem pedir do jeito certo. Como instalar o htop no Ubuntu?',
    vitoria: 'O pacote é baixado e instalado. O Mercador acena e segue viagem.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando **instala** o pacote **htop** no Ubuntu?', aceitas: ['sudo apt install htop', 'sudo apt-get install htop'], placeholder: 'comando completo',
      comuns: [
        { r: 'apt install htop', pq: 'Quase: instalar pacotes mexe no sistema e precisa de permissão de administrador. Falta a palavra antes do apt.' },
        { r: 'sudo apt update', pq: 'apt update só atualiza a lista de pacotes disponíveis; não instala nenhum.' },
        { r: 'install htop', pq: 'Não existe o comando install sozinho. Falta o gerenciador de pacotes (e a permissão).' },
      ],
      dica: 'sudo + gerenciador de pacotes + ação + nome do pacote.',
      explica: 'sudo apt update (atualiza a lista) e depois sudo apt install htop. Remover: sudo apt remove htop.',
    }],
  }),
  S({
    id: 'lx4-bau', andar: 4, tipo: 'bau', nome: 'Baú do Monitor', dano: 0,
    porta: 'Um baú com uma tela que mostra barras de CPU subindo e descendo.',
    intro: 'O baú abre para quem souber qual comando mostra os processos ao vivo, como um Gerenciador de Tarefas no terminal.',
    vitoria: 'As barras se acalmam e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual comando mostra os **processos em tempo real**, com uso de CPU e memória?',
      opcoes: [
        { t: 'top', ok: true, pq: 'top (ou o htop, mais colorido) atualiza a lista de processos a cada segundo. Saia com q.' },
        { t: 'pwd', pq: 'pwd mostra a pasta atual.' },
        { t: 'cat', pq: 'cat mostra o conteúdo de arquivos.' },
        { t: 'ls', pq: 'ls lista arquivos, não processos.' },
      ],
      explica: 'top/htop = processos ao vivo; ps aux = foto dos processos; kill PID encerra um processo.',
    }],
  }),
  S({
    id: 'lx-chefe-kraken', andar: 4, tipo: 'chefe', nome: 'O Kraken do Servidor', dano: 2,
    porta: 'No alto do trono, um servidor ruge. Tentáculos saem de todos os cabos.',
    intro: 'O Kraken do Servidor tomou conta da máquina da escola! Resolvam os três problemas para retomar o servidor.',
    vitoria: 'Os tentáculos recuam e o servidor volta a responder. O Kraken foi derrotado!',
    desafios: [
      {
        tipo: 'texto', enunciado: '**Tentáculo 1.** Ao rodar ./backup.sh aparece "Permissão negada". Qual comando dá ao arquivo **permissão de execução**?',
        aceitas: ['chmod +x backup.sh', 'chmod u+x backup.sh', 'chmod a+x backup.sh', 'chmod 755 backup.sh'], placeholder: 'comando completo',
        comuns: [
          { r: 'sudo ./backup.sh', pq: 'O sudo dá poderes de root, mas o arquivo continua sem a permissão de execução (x). Mude a permissão do arquivo.' },
          { r: 'chmod -x backup.sh', pq: 'O sinal de menos tira a permissão. Para dar, o sinal é o outro.' },
          { r: 'chmod backup.sh', pq: 'Falta dizer qual permissão dar (o x de executar).' },
        ],
        dica: 'chmod + "acrescentar execução" + nome do arquivo.',
        explica: 'chmod +x backup.sh acrescenta o x (executar). Depois, ./backup.sh funciona.',
      },
      {
        tipo: 'mc', enunciado: '**Tentáculo 2.** O top mostra um processo travado usando 100% da CPU, com **PID 4321**. Como encerrá-lo?',
        opcoes: [
          { t: 'kill 4321', ok: true, pq: 'kill envia o sinal para o processo encerrar. Se ele resistir, kill -9 4321 força.' },
          { t: 'rm 4321', pq: 'rm apaga arquivos; um processo não é um arquivo.' },
          { t: 'exit 4321', pq: 'exit fecha o seu próprio terminal, não outro processo.' },
          { t: 'cd 4321', pq: 'cd troca de pasta.' },
        ],
        explica: 'ps aux ou top mostram o PID; kill PID encerra; kill -9 PID força o encerramento.',
      },
      {
        tipo: 'texto', enunciado: '**Tentáculo 3.** O servidor parou de salvar arquivos: talvez o disco esteja cheio. Qual comando mostra o **espaço livre dos discos** em formato fácil de ler (GB, MB)?',
        aceitas: ['df -h'], placeholder: 'comando com opção',
        comuns: [
          { r: 'du -h', pq: 'du mostra quanto cada pasta ocupa; o espaço livre do disco inteiro é com outro comando.' },
          { r: 'free -h', pq: 'free mostra a memória RAM, não o disco.' },
          { r: 'df', pq: 'O comando é esse, mas os números saem em blocos de 1 KB. Falta a opção do formato fácil de ler.' },
        ],
        dica: 'Disk free + human readable.',
        explica: 'df -h = espaço dos discos; du -h pasta = quanto a pasta ocupa; free -h = memória RAM.',
      },
    ],
  }),
];

export const ANDARES_LINUX: Andar[] = [
  {
    n: 1, nome: 'O Portão do Kernel', assunto: 'Kernel, distribuições, software livre e root',
    intro: 'O portão de gelo da Cidadela do Pinguim se abre. Aqui começa tudo: o kernel, as distribuições e o terminal.',
    salas: ['lx1-kernel', 'lx1-distro', 'lx1-root', 'lx1-livre', 'lx1-bau'], guardiao: 'lx1-guardiao',
  },
  {
    n: 2, nome: 'O Labirinto dos Diretórios', assunto: 'ls, cd, mkdir, raiz, pasta pessoal e caminhos',
    intro: 'Corredores com nomes como /etc, /home e /usr se cruzam. No Labirinto dos Diretórios, quem conhece os caminhos não se perde.',
    salas: ['lx2-ls', 'lx2-raiz', 'lx2-home', 'lx2-mkdir', 'lx2-bau'], guardiao: 'lx2-guardiao',
  },
  {
    n: 3, nome: 'A Forja dos Comandos', assunto: 'cp, rm, cat, grep, pipe e redirecionamento',
    intro: 'Martelos batem em comandos incandescentes. Na Forja, cada comando é uma ferramenta, e algumas cortam dos dois lados.',
    salas: ['lx3-cp', 'lx3-rm', 'lx3-cat', 'lx3-grep', 'lx3-bau'], guardiao: 'lx3-guardiao',
  },
  {
    n: 4, nome: 'O Trono das Permissões', assunto: 'Permissões, chmod, sudo, apt e processos',
    intro: 'No alto da cidadela, cada porta tem dono, grupo e permissões. No trono, o Kraken do Servidor tomou a máquina.',
    salas: ['lx4-rwx', 'lx4-chmod', 'lx4-sudo', 'lx4-apt', 'lx4-bau'], guardiao: 'lx-chefe-kraken',
  },
];

export const CAMPANHA_LINUX: Campanha = {
  id: 'linux',
  titulo: 'A Cidadela do Pinguim',
  disciplina: 'Sistema Operacional Linux',
  resumo: 'Do kernel ao chmod: terminal, diretórios, comandos de arquivos, pipes, permissões, pacotes e o Kraken do Servidor.',
  andares: ANDARES_LINUX,
  salas: SALAS_LINUX,
  nomesClasses: { guardiao: 'Guardião do Root', arcanista: 'Arcanista do Terminal', batedor: 'Batedor dos Diretórios', curandeiro: 'Curandeira dos Pacotes' },
  vitoria: 'Vitória! O servidor voltou para a escola.',
};
