/**
 * Campanha 5 do RPGBox: "O Castelo das Janelas" (Sistema Operacional Windows).
 * Área de trabalho e atalhos, arquivos e unidades, contas e segurança, Prompt de Comando e manutenção.
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_WINDOWS: Sala[] = [
  /* ---------------- Andar 1: O Saguão da Área de Trabalho ---------------- */
  S({
    id: 'wn1-explorador', andar: 1, tipo: 'monstro', nome: 'Duende das Pastas', dano: 1,
    porta: 'Pastas amarelas voam pelo corredor como morcegos.',
    intro: 'O Duende das Pastas só deixa passar quem abrir o Explorador de Arquivos sem usar o mouse.',
    vitoria: 'O Explorador se abre e as pastas voltam para os seus lugares.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **atalho de teclado** abre o **Explorador de Arquivos** no Windows?', aceitas: ['Win + E', 'Windows + E', 'tecla windows + e'], placeholder: 'ex.: Ctrl + C',
      comuns: [
        { r: 'win+r', pq: 'Win + R abre a caixa "Executar", onde se digita o nome de um programa.' },
        { r: 'win+d', pq: 'Win + D mostra a área de trabalho (minimiza tudo).' },
        { r: 'ctrl+e', pq: 'Ctrl + E, dentro de várias janelas, leva à caixa de pesquisa. Para abrir o Explorador, use a tecla do Windows.' },
      ],
      dica: 'A tecla do Windows + a letra de "Explorer".',
      explica: 'Win + E abre o Explorador. Outros da família: Win + D (área de trabalho), Win + R (Executar), Win + L (bloquear).',
    }],
  }),
  S({
    id: 'wn1-gerenciador', andar: 1, tipo: 'monstro', nome: 'Ogro Congelado', dano: 1,
    porta: 'Um ogro parado no meio do salão, com uma ampulheta girando sobre a cabeça.',
    intro: 'O Ogro travou e não responde. Só o Gerenciador de Tarefas pode descongelá-lo. Qual é o atalho direto para abri-lo?',
    vitoria: 'O Gerenciador de Tarefas abre, o ogro é finalizado e some num estalo.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual atalho abre o **Gerenciador de Tarefas direto**, sem passar por outra tela?', aceitas: ['Ctrl + Shift + Esc', 'Ctrl + Shift + Escape'], placeholder: 'ex.: Ctrl + C',
      comuns: [
        { r: 'ctrl+alt+del', pq: 'Ctrl + Alt + Del abre a tela de segurança; de lá ainda é preciso clicar em "Gerenciador de Tarefas". O atalho direto é outro.' },
        { r: 'alt+f4', pq: 'Alt + F4 fecha a janela ativa (ou pede para desligar, na área de trabalho).' },
        { r: 'ctrl+esc', pq: 'Ctrl + Esc abre o menu Iniciar. Falta uma tecla no meio.' },
      ],
      dica: 'Ctrl, Shift e a tecla do canto de cima do teclado.',
      explica: 'Ctrl + Shift + Esc abre o Gerenciador de Tarefas direto. Ctrl + Alt + Del abre a tela de segurança, de onde também se chega a ele.',
    }],
  }),
  S({
    id: 'wn1-lixeira', andar: 1, tipo: 'armadilha', nome: 'Lixeira sem Fundo', dano: 1,
    porta: 'Uma lixeira azul gigante range no canto da sala.',
    intro: 'Quem apaga com o atalho errado perde o arquivo para sempre. A Lixeira quer saber o que faz Shift + Delete.',
    vitoria: 'A Lixeira fecha a tampa e deixa a porta destrancada.',
    desafios: [{
      tipo: 'mc', enunciado: 'O que acontece ao apagar um arquivo com **Shift + Delete**?',
      opcoes: [
        { t: 'Ele é excluído direto, sem passar pela Lixeira', ok: true, pq: 'Com Shift, o arquivo não vai para a Lixeira: não dá para restaurar por ela.' },
        { t: 'Ele vai para a Lixeira, como sempre', pq: 'Isso acontece com Delete sozinho. O Shift muda o comportamento.' },
        { t: 'Ele é copiado para a área de transferência', pq: 'Copiar é Ctrl + C. Shift + Delete exclui.' },
        { t: 'Ele fica oculto, mas continua na pasta', pq: 'Ocultar é uma propriedade do arquivo (botão direito > Propriedades). Shift + Delete exclui de fato.' },
      ],
      explica: 'Delete = vai para a Lixeira (dá para restaurar). Shift + Delete = exclusão permanente, sem Lixeira.',
    }],
  }),
  S({
    id: 'wn1-alttab', andar: 1, tipo: 'monstro', nome: 'Espelho das Janelas', dano: 1,
    porta: 'Dezenas de janelas abertas flutuam no ar, uma na frente da outra.',
    intro: 'O Espelho embaralha as janelas abertas. Ele pergunta: "Qual atalho troca de uma janela para outra?"',
    vitoria: 'As janelas se alinham e o espelho se apaga.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para que serve o atalho **Alt + Tab**?',
      opcoes: [
        { t: 'Alternar entre as janelas abertas', ok: true, pq: 'Segurando Alt e apertando Tab, você passa de janela em janela.' },
        { t: 'Fechar a janela ativa', pq: 'Quem fecha a janela é Alt + F4.' },
        { t: 'Abrir uma nova aba no navegador', pq: 'Nova aba é Ctrl + T.' },
        { t: 'Inserir uma tabulação no texto', pq: 'Tab sozinho insere tabulação. Com Alt, ele troca de janela.' },
      ],
      explica: 'Alt + Tab alterna janelas; Win + Tab mostra todas elas e as áreas de trabalho virtuais.',
    }],
  }),
  S({
    id: 'wn1-bau', andar: 1, tipo: 'bau', nome: 'Baú do Cadeado', dano: 0,
    porta: 'Um baú com um cadeado em forma de tecla do Windows.',
    intro: 'O baú só abre para quem sabe proteger o computador antes de sair da sala.',
    vitoria: 'O cadeado gira e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Você vai sair da mesa por cinco minutos. O que faz o atalho **Win + L**?',
      opcoes: [
        { t: 'Bloqueia a tela, e para voltar é preciso a senha', ok: true, pq: 'Os programas continuam abertos, mas ninguém mexe no seu usuário sem a senha.' },
        { t: 'Desliga o computador', pq: 'Desligar fecha tudo. Win + L só bloqueia a sessão.' },
        { t: 'Abre o navegador', pq: 'Nenhum atalho padrão do Windows abre o navegador com Win + L.' },
        { t: 'Troca o idioma do teclado', pq: 'Trocar o idioma do teclado é Win + Espaço.' },
      ],
      explica: 'Win + L bloqueia a sessão na hora. É o hábito mais simples de segurança no laboratório.',
    }],
  }),
  S({
    id: 'wn1-guardiao', andar: 1, tipo: 'guardiao', nome: 'Guardião da Unidade C', dano: 2,
    porta: 'Uma escada guardada por um cavaleiro com uma letra enorme no escudo.',
    intro: 'O cavaleiro protege a unidade onde o Windows mora. "Qual é a letra do meu escudo?"',
    vitoria: 'O cavaleiro abaixa o escudo e libera a escada para o andar 2!',
    desafios: [{
      tipo: 'texto', enunciado: 'Em qual **letra de unidade** o Windows costuma ser instalado?', aceitas: ['C', 'C:', 'C:\\'], placeholder: 'uma letra',
      comuns: [
        { r: 'a', pq: 'A e B eram reservadas às antigas unidades de disquete. Por isso o disco principal ficou com outra letra.' },
        { r: 'd', pq: 'D costuma ser uma segunda partição, outro disco ou o leitor de DVD.' },
        { r: 'e', pq: 'E e as letras seguintes costumam ir para pendrives e discos externos.' },
      ],
      dica: 'A e B eram dos disquetes; o disco rígido ficou com a letra seguinte.',
      explica: 'O Windows fica na unidade C:. A e B eram dos disquetes; D, E, F... vão para outras partições, DVD e pendrives.',
    }],
  }),

  /* ---------------- Andar 2: A Biblioteca dos Arquivos ---------------- */
  S({
    id: 'wn2-ntfs', andar: 2, tipo: 'monstro', nome: 'Escriba do Disco', dano: 1,
    porta: 'Um escriba anota em um livro enorme onde fica cada pedaço de cada arquivo.',
    intro: 'O Escriba organiza o disco com um sistema de arquivos. "Qual é o que o Windows usa hoje no disco principal?"',
    vitoria: 'O Escriba fecha o livro e aponta a saída.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é o **sistema de arquivos** padrão do disco onde o Windows atual é instalado?',
      opcoes: [
        { t: 'NTFS', ok: true, pq: 'O NTFS aceita arquivos enormes, permissões por usuário e registro de alterações (journaling).' },
        { t: 'FAT32', pq: 'O FAT32 ainda aparece em pendrives, mas limita cada arquivo a 4 GB e não tem permissões.' },
        { t: 'ext4', pq: 'O ext4 é o sistema de arquivos mais comum no Linux.' },
        { t: 'APFS', pq: 'O APFS é o sistema de arquivos dos Macs.' },
      ],
      explica: 'Windows = NTFS (exFAT e FAT32 em pendrives). Linux = ext4. macOS = APFS.',
    }],
  }),
  S({
    id: 'wn2-fat32', andar: 2, tipo: 'armadilha', nome: 'Pendrive Teimoso', dano: 1,
    porta: 'Um pendrive se recusa a engolir um arquivo de filme grande.',
    intro: 'O pendrive está em FAT32 e diz "arquivo muito grande", mesmo com espaço livre. Qual é o limite dele por arquivo?',
    vitoria: 'O pendrive é formatado em exFAT e aceita o arquivo. Caminho livre!',
    desafios: [{
      tipo: 'texto', enunciado: 'No sistema **FAT32**, qual é o **tamanho máximo de um único arquivo**, em **GB**?', aceitas: ['4', '4 GB', '4GB', 'quatro'], placeholder: 'GB',
      comuns: [
        { r: '32', pq: '32 é o número de bits do nome FAT32 (o tamanho das entradas da tabela), não o limite do arquivo.' },
        { r: '2', pq: '2 GB era o limite do antigo FAT16.' },
        { r: '16', pq: 'O limite do FAT32 por arquivo é menor: pouco menos de um número que é potência de 2.' },
      ],
      dica: 'Um filme em alta definição costuma passar desse limite.',
      explica: 'FAT32 aceita arquivos de até 4 GB (menos 1 byte). Para arquivos maiores, use exFAT ou NTFS.',
    }],
  }),
  S({
    id: 'wn2-barra', andar: 2, tipo: 'monstro', nome: 'Cobra da Barra', dano: 1,
    porta: 'No chão, um caminho de pastas com buracos: C: _ Usuários _ Ana _ Documentos.',
    intro: 'A Cobra da Barra apagou os separadores do caminho. Que caractere separa as pastas no Windows?',
    vitoria: 'As barras voltam ao caminho e a cobra se enrola num canto.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual caractere separa as pastas num caminho do **Windows** (o que vai no lugar de cada _ em C:_Usuários_Ana_Documentos)?',
      opcoes: [
        { t: 'A barra invertida \\', ok: true, pq: 'O Windows usa a barra invertida: C:\\Usuários\\Ana\\Documentos.' },
        { t: 'A barra normal /', pq: 'A barra normal é usada no Linux, no macOS e nos endereços da web.' },
        { t: 'O ponto .', pq: 'O ponto separa o nome da extensão do arquivo (aula.docx).' },
        { t: 'Os dois-pontos :', pq: 'Os dois-pontos aparecem só depois da letra da unidade (C:).' },
      ],
      explica: 'Windows: C:\\pasta\\arquivo. Linux e web: /pasta/arquivo.',
    }],
  }),
  S({
    id: 'wn2-oculto', andar: 2, tipo: 'monstro', nome: 'Fantasma Oculto', dano: 1,
    porta: 'A sala parece vazia, mas algo sussurra atrás das estantes.',
    intro: 'O Fantasma Oculto se esconde como arquivo oculto. Como fazer o Explorador mostrá-lo?',
    vitoria: 'O fantasma aparece, translúcido, e sai pela janela.',
    desafios: [{
      tipo: 'mc', enunciado: 'Como fazer o **Explorador de Arquivos** mostrar os **arquivos ocultos**?',
      opcoes: [
        { t: 'Menu Exibir > Mostrar > Itens ocultos', ok: true, pq: 'Marcando "Itens ocultos", eles aparecem com o ícone mais claro.' },
        { t: 'Reiniciar o computador', pq: 'Reiniciar não muda o que o Explorador exibe.' },
        { t: 'Apertar F5 várias vezes', pq: 'F5 só atualiza a lista; não mostra o que está oculto.' },
        { t: 'Desinstalar o antivírus', pq: 'O antivírus não tem relação com a exibição de arquivos ocultos.' },
      ],
      explica: 'Exibir > Mostrar > Itens ocultos (e, ali perto, "Extensões de nomes de arquivos", útil para ver o .exe dos golpes).',
    }],
  }),
  S({
    id: 'wn2-bau', andar: 2, tipo: 'bau', nome: 'Baú do Instalador', dano: 0,
    porta: 'Um baú cheio de caixas de programas antigos.',
    intro: 'O baú pede a extensão do arquivo que é um programa executável no Windows.',
    vitoria: 'O baú se abre com um clique duplo!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **extensão** mais comum de um **programa executável** no Windows?', aceitas: ['.exe', 'exe'], placeholder: 'ex.: .txt',
      comuns: [
        { r: '.docx', pq: '.docx é um documento do Word: abre no editor, não é um programa.' },
        { r: '.zip', pq: '.zip é um arquivo compactado. Ele pode conter programas, mas não é executado direto.' },
        { r: '.pdf', pq: '.pdf é um documento para leitura.' },
      ],
      dica: 'Vem de "executable".',
      explica: '.exe é um programa. Cuidado com anexos como foto.jpg.exe: com as extensões escondidas, parecem imagens.',
    }],
  }),
  S({
    id: 'wn2-guardiao', andar: 2, tipo: 'guardiao', nome: 'Bibliotecária das Unidades', dano: 2,
    porta: 'Uma bibliotecária equilibra um pendrive numa mão e uma pasta na outra.',
    intro: 'Ela arrasta uma pasta do disco C: para o pendrive E:. "O que acabou de acontecer com a pasta?"',
    vitoria: 'A Bibliotecária sorri e abre a escada para o andar 3!',
    desafios: [{
      tipo: 'mc', enunciado: 'Ao **arrastar** uma pasta do disco C: para um **pendrive (outra unidade)**, sem segurar nenhuma tecla, o Windows...',
      opcoes: [
        { t: 'Copia a pasta: ela fica nos dois lugares', ok: true, pq: 'Entre unidades diferentes, arrastar copia. Na mesma unidade, arrastar move.' },
        { t: 'Move a pasta: ela some do disco C:', pq: 'Isso acontece ao arrastar dentro da mesma unidade (ou segurando Shift).' },
        { t: 'Cria só um atalho no pendrive', pq: 'Atalho é com Alt ao arrastar (ou botão direito > Criar atalho).' },
        { t: 'Apaga a pasta', pq: 'Arrastar nunca exclui: no máximo, move.' },
      ],
      explica: 'Arrastar entre unidades = copiar; na mesma unidade = mover. Ctrl força copiar, Shift força mover.',
    }],
  }),

  /* ---------------- Andar 3: A Sala do Painel ---------------- */
  S({
    id: 'wn3-uac', andar: 3, tipo: 'monstro', nome: 'Sentinela do Escudo', dano: 1,
    porta: 'A tela escurece e uma janela pergunta: "Deseja permitir que este aplicativo faça alterações?"',
    intro: 'A Sentinela do Escudo aparece sempre que um programa quer mexer no sistema. Por que ela existe?',
    vitoria: 'A Sentinela abaixa o escudo e deixa o grupo passar.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para que serve o aviso do **Controle de Conta de Usuário (UAC)**?',
      opcoes: [
        { t: 'Pedir autorização de administrador antes de mudanças no sistema', ok: true, pq: 'Ele impede que um programa altere o sistema sem você perceber e permitir.' },
        { t: 'Mostrar propaganda da Microsoft', pq: 'O UAC é um recurso de segurança, não de propaganda.' },
        { t: 'Atualizar o Windows', pq: 'Atualizações são do Windows Update.' },
        { t: 'Verificar se a internet está funcionando', pq: 'O UAC não tem relação com a rede.' },
      ],
      explica: 'UAC: só clique em "Sim" se você mesmo mandou instalar ou alterar algo e confia no programa.',
    }],
  }),
  S({
    id: 'wn3-conta', andar: 3, tipo: 'armadilha', nome: 'Trono do Administrador', dano: 1,
    porta: 'Um trono dourado com a placa "Administrador". Sentar nele parece tentador.',
    intro: 'O trono dá todo o poder, mas também todo o risco. Por que não usar a conta de administrador no dia a dia?',
    vitoria: 'O grupo resiste à tentação e uma passagem se abre atrás do trono.',
    desafios: [{
      tipo: 'mc', enunciado: 'Por que é mais seguro usar uma conta **padrão** (e não de administrador) no dia a dia?',
      opcoes: [
        { t: 'Um vírus aberto por engano tem menos poder para mexer no sistema', ok: true, pq: 'O programa roda com as permissões de quem o abriu. Na conta padrão, ele não instala nem altera o sistema sem a senha.' },
        { t: 'A conta padrão deixa o computador mais rápido', pq: 'O tipo de conta não muda a velocidade do computador.' },
        { t: 'A conta padrão não precisa de senha', pq: 'Toda conta deve ter senha, padrão ou administrador.' },
        { t: 'Só a conta padrão acessa a internet', pq: 'As duas acessam a internet normalmente.' },
      ],
      explica: 'Princípio do menor privilégio: use a conta padrão e só digite a senha de administrador quando for realmente preciso.',
    }],
  }),
  S({
    id: 'wn3-defender', andar: 3, tipo: 'monstro', nome: 'Vírus Mascarado', dano: 1,
    porta: 'Uma criatura com máscara de "jogo grátis" tenta entrar escondida.',
    intro: 'O Vírus Mascarado só foge do antivírus que já vem no próprio Windows. Como ele se chama?',
    vitoria: 'O antivírus encontra o vírus e o coloca em quarentena!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é o nome do **antivírus que já vem no Windows**?', aceitas: ['Microsoft Defender', 'Windows Defender', 'Defender', 'Segurança do Windows'], placeholder: 'nome',
      comuns: [
        { r: 'firewall', pq: 'O firewall controla as conexões de rede. Ele faz parte da Segurança do Windows, mas não é o antivírus.' },
        { r: 'avast', pq: 'Avast é um antivírus de outra empresa, instalado à parte.' },
        { r: 'windowsupdate', pq: 'O Windows Update instala atualizações; ele não procura vírus.' },
      ],
      dica: 'Em inglês, "defensor".',
      explica: 'O Microsoft Defender (no app Segurança do Windows) já protege o computador. Mantenha-o ligado e atualizado.',
    }],
  }),
  S({
    id: 'wn3-update', andar: 3, tipo: 'monstro', nome: 'Cavaleiro das Brechas', dano: 1,
    porta: 'Uma armadura cheia de buracos range e avança.',
    intro: 'O Cavaleiro entra pelas brechas que ninguém tapou. O que o Windows Update faz para impedi-lo?',
    vitoria: 'As brechas da armadura se fecham e o cavaleiro tomba.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é o motivo **mais importante** para instalar as atualizações do Windows?',
      opcoes: [
        { t: 'Elas corrigem falhas de segurança que os golpistas já conhecem', ok: true, pq: 'Muitos ataques exploram falhas que já têm correção: quem não atualiza fica exposto.' },
        { t: 'Elas mudam o papel de parede', pq: 'Mudanças visuais podem vir junto, mas não são o motivo principal.' },
        { t: 'Elas aumentam o espaço do disco', pq: 'Atualizações não aumentam o disco; podem até ocupar espaço.' },
        { t: 'Elas são obrigatórias para usar o mouse', pq: 'O mouse funciona sem atualizações.' },
      ],
      explica: 'Atualizar é fechar brechas. Agende as atualizações para fora do horário de aula, mas não as adie para sempre.',
    }],
  }),
  S({
    id: 'wn3-bau', andar: 3, tipo: 'bau', nome: 'Ampulheta do Tempo', dano: 0,
    porta: 'Uma ampulheta gigante gira ao contrário.',
    intro: 'A ampulheta guarda pontos de restauração. Ela só abre para quem souber o que eles desfazem.',
    vitoria: 'A areia volta para cima e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Ao usar um **ponto de restauração** do Windows, o que acontece?',
      opcoes: [
        { t: 'Configurações, drivers e programas voltam ao estado daquele dia; os documentos pessoais ficam', ok: true, pq: 'É útil quando um driver ou programa novo deu problema, sem perder seus arquivos.' },
        { t: 'O computador é formatado', pq: 'Formatar apaga tudo. A restauração só desfaz mudanças no sistema.' },
        { t: 'Os documentos apagados voltam', pq: 'A restauração não é backup de documentos. Para isso, use cópias de segurança.' },
        { t: 'O Windows passa a ser de outra versão', pq: 'A versão do Windows não muda com a restauração.' },
      ],
      explica: 'Ponto de restauração não é backup. Ele desfaz mudanças do sistema; os seus arquivos precisam de backup próprio.',
    }],
  }),
  S({
    id: 'wn3-guardiao', andar: 3, tipo: 'guardiao', nome: 'Zelador dos Programas', dano: 2,
    porta: 'Um zelador olha feio para uma pasta de programa jogada no lixo.',
    intro: 'Alguém apagou a pasta de um programa para "desinstalá-lo". O Zelador quer saber o jeito certo.',
    vitoria: 'O Zelador aprova e libera a escada para o último andar!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é o jeito **certo** de desinstalar um programa no Windows?',
      opcoes: [
        { t: 'Configurações > Aplicativos (ou Painel de Controle > Programas) > Desinstalar', ok: true, pq: 'O desinstalador remove arquivos, atalhos e registros do programa de forma organizada.' },
        { t: 'Apagar a pasta do programa em Arquivos de Programas', pq: 'Sobram registros, atalhos e serviços, e o sistema pode dar erros.' },
        { t: 'Apagar o atalho da área de trabalho', pq: 'O atalho é só um link: o programa continua instalado.' },
        { t: 'Desligar o computador da tomada', pq: 'Isso não desinstala nada e ainda pode corromper arquivos.' },
      ],
      explica: 'Desinstale por Configurações > Aplicativos. Apagar a pasta ou o atalho deixa restos no sistema.',
    }],
  }),

  /* ---------------- Andar 4: A Torre do Prompt ---------------- */
  S({
    id: 'wn4-dir', andar: 4, tipo: 'monstro', nome: 'Cursor Piscante', dano: 1,
    porta: 'Uma tela preta com um cursor que pisca: C:\\Usuários\\Turma>_',
    intro: 'O Cursor Piscante só se cala quando alguém lista os arquivos da pasta. Qual comando faz isso no Prompt de Comando?',
    vitoria: 'A lista de arquivos aparece na tela e o cursor se acalma.',
    desafios: [{
      tipo: 'texto', enunciado: 'No **Prompt de Comando (cmd)**, qual comando **lista os arquivos e pastas** da pasta atual?', aceitas: ['dir'], placeholder: 'comando',
      comuns: [
        { r: 'ls', pq: 'ls é o comando do Linux. O PowerShell aceita ls como apelido, mas no cmd o comando é outro.' },
        { r: 'cd', pq: 'cd troca de pasta; não lista o conteúdo.' },
        { r: 'list', pq: 'Não existe o comando list no cmd. O nome é curtinho, de "directory".' },
      ],
      dica: 'Três letras, de "directory".',
      explica: 'cmd: dir lista, cd troca de pasta, cls limpa a tela. No Linux, o equivalente de dir é ls.',
    }],
  }),
  S({
    id: 'wn4-cd', andar: 4, tipo: 'armadilha', nome: 'Escada dos Dois Pontos', dano: 1,
    porta: 'Uma escada estreita com a inscrição "cd .." no primeiro degrau.',
    intro: 'Quem digita o comando sem saber o que ele faz cai da escada. O que faz "cd .."?',
    vitoria: 'O grupo sobe um degrau de cada vez e a passagem se abre.',
    desafios: [{
      tipo: 'mc', enunciado: 'No Prompt de Comando, estando em C:\\Usuários\\Ana\\Documentos, o que faz **cd ..**?',
      opcoes: [
        { t: 'Volta para a pasta de cima: C:\\Usuários\\Ana', ok: true, pq: 'Os dois pontos representam a pasta-mãe da pasta atual.' },
        { t: 'Vai direto para C:\\', pq: 'Para ir à raiz da unidade, o comando é cd \\.' },
        { t: 'Apaga a pasta Documentos', pq: 'cd só navega. Apagar pasta é rmdir.' },
        { t: 'Cria uma pasta chamada ..', pq: 'Criar pasta é mkdir (ou md).' },
      ],
      explica: '.. = pasta de cima; . = pasta atual; \\ = raiz da unidade. Vale também no Linux, com a barra /.',
    }],
  }),
  S({
    id: 'wn4-ipconfig', andar: 4, tipo: 'monstro', nome: 'Mago do Endereço', dano: 1,
    porta: 'Um mago carrega um cartaz com números separados por pontos.',
    intro: 'O Mago perdeu o endereço IP do computador. Qual comando do Windows o mostra?',
    vitoria: 'Os números aparecem na tela e o Mago agradece com uma reverência.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando do Windows mostra o **endereço IP**, a máscara e o gateway do computador?', aceitas: ['ipconfig', 'ipconfig /all'], placeholder: 'comando',
      comuns: [
        { r: 'ifconfig', pq: 'ifconfig é o comando antigo do Linux (hoje, ip a). No Windows o nome muda uma letra.' },
        { r: 'ping', pq: 'ping testa se outro computador responde; não mostra a sua configuração.' },
        { r: 'netstat', pq: 'netstat mostra as conexões abertas, não a configuração de IP.' },
      ],
      dica: 'IP + configuração.',
      explica: 'ipconfig mostra IP, máscara e gateway; ipconfig /all mostra também DNS e o endereço MAC.',
    }],
  }),
  S({
    id: 'wn4-tasklist', andar: 4, tipo: 'monstro', nome: 'Espectro dos Processos', dano: 1,
    porta: 'Dezenas de nomes terminados em .exe passam correndo pela parede.',
    intro: 'O Espectro dos Processos se esconde entre os programas em execução. Qual comando do cmd os lista?',
    vitoria: 'A lista aparece e o Espectro não tem mais onde se esconder.',
    desafios: [{
      tipo: 'mc', enunciado: 'No Prompt de Comando, qual comando **lista os processos** em execução?',
      opcoes: [
        { t: 'tasklist', ok: true, pq: 'tasklist mostra cada processo com o seu PID e a memória usada.' },
        { t: 'taskkill', pq: 'taskkill encerra um processo (por exemplo, taskkill /IM notepad.exe).' },
        { t: 'dir', pq: 'dir lista arquivos e pastas, não processos.' },
        { t: 'cls', pq: 'cls limpa a tela.' },
      ],
      explica: 'tasklist lista; taskkill encerra. É a versão em texto do Gerenciador de Tarefas.',
    }],
  }),
  S({
    id: 'wn4-bau', andar: 4, tipo: 'bau', nome: 'Baú da Tela Limpa', dano: 0,
    porta: 'Um baú coberto de letras e comandos antigos.',
    intro: 'Para abrir, é preciso limpar a bagunça da tela do Prompt de Comando.',
    vitoria: 'A tela fica preta e limpinha, e o baú se abre!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual comando **limpa a tela** do Prompt de Comando (cmd)?', aceitas: ['cls'], placeholder: 'comando',
      comuns: [
        { r: 'clear', pq: 'clear é o comando do Linux. No cmd do Windows o nome é outro (de "clear screen").' },
        { r: 'del', pq: 'del apaga arquivos! Não use para limpar a tela.' },
        { r: 'exit', pq: 'exit fecha o Prompt de Comando.' },
      ],
      dica: 'Três letras, de "CLear Screen".',
      explica: 'cls limpa a tela no cmd; no Linux é clear.',
    }],
  }),
  S({
    id: 'wn-chefe-travamento', andar: 4, tipo: 'chefe', nome: 'O Rei do Travamento', dano: 2,
    porta: 'No alto da torre, um trono de ampulhetas girando. O laboratório inteiro está lento.',
    intro: 'O Rei do Travamento deixou todos os computadores lentos e travados! Resolvam os três problemas para libertar o laboratório.',
    vitoria: 'As ampulhetas param de girar e os computadores voltam a responder. O Rei do Travamento foi derrotado!',
    desafios: [
      {
        tipo: 'mc', enunciado: '**Problema 1.** O computador demora muito para ligar porque muitos programas abrem sozinhos. Onde desativá-los?',
        opcoes: [
          { t: 'Gerenciador de Tarefas > aba Aplicativos de inicialização', ok: true, pq: 'Ali você desativa o que abre junto com o Windows, sem desinstalar nada.' },
          { t: 'Lixeira > Esvaziar', pq: 'Esvaziar a Lixeira libera espaço, mas não muda o que abre na inicialização.' },
          { t: 'Desfragmentar a área de trabalho', pq: 'Isso não existe. A desfragmentação é do disco e não controla a inicialização.' },
          { t: 'Trocar o papel de parede', pq: 'O papel de parede não interfere no tempo de inicialização.' },
        ],
        explica: 'Gerenciador de Tarefas > Aplicativos de inicialização: desative o que não precisa abrir sozinho.',
      },
      {
        tipo: 'texto', enunciado: '**Problema 2.** O Windows dá erros estranhos e talvez tenha arquivos de sistema corrompidos. Qual comando (com o parâmetro) **verifica e repara os arquivos de sistema**?',
        aceitas: ['sfc /scannow', 'sfc/scannow'], placeholder: 'comando e parâmetro',
        comuns: [
          { r: 'chkdsk', pq: 'chkdsk verifica erros no disco (no sistema de arquivos), não os arquivos do próprio Windows.' },
          { r: 'sfc', pq: 'O comando é esse, mas sozinho ele só mostra a ajuda. Falta o parâmetro que manda verificar agora.' },
          { r: 'defrag', pq: 'defrag reorganiza os dados no disco; não repara arquivos de sistema.' },
        ],
        dica: 'System File Checker + "verificar agora", em inglês.',
        explica: 'sfc /scannow (no Prompt como administrador) verifica e repara os arquivos de sistema. chkdsk cuida do disco.',
      },
      {
        tipo: 'mc', enunciado: '**Problema 3.** Um programa travou e aparece "(Não respondendo)". O que fazer sem reiniciar o computador?',
        opcoes: [
          { t: 'No Gerenciador de Tarefas, selecionar o programa e clicar em Finalizar tarefa', ok: true, pq: 'Só aquele programa é fechado; o resto continua funcionando.' },
          { t: 'Desligar o computador no botão', pq: 'Desligar à força pode corromper arquivos e fecha tudo que estava aberto.' },
          { t: 'Clicar várias vezes na janela travada', pq: 'Cliques extras só acumulam na fila; o programa continua travado.' },
          { t: 'Formatar o computador', pq: 'Formatar apaga tudo: é exagero para um programa travado.' },
        ],
        explica: 'Ctrl + Shift + Esc > selecionar o programa > Finalizar tarefa. Desligar à força é o último recurso.',
      },
    ],
  }),
];

export const ANDARES_WINDOWS: Andar[] = [
  {
    n: 1, nome: 'O Saguão da Área de Trabalho', assunto: 'Área de trabalho, atalhos e Gerenciador de Tarefas',
    intro: 'As janelas do castelo se abrem sozinhas. No Saguão da Área de Trabalho, quem conhece os atalhos anda mais rápido.',
    salas: ['wn1-explorador', 'wn1-gerenciador', 'wn1-lixeira', 'wn1-alttab', 'wn1-bau'], guardiao: 'wn1-guardiao',
  },
  {
    n: 2, nome: 'A Biblioteca dos Arquivos', assunto: 'Sistemas de arquivos, unidades, caminhos e extensões',
    intro: 'Estantes de pastas sobem até o teto. Na Biblioteca dos Arquivos, cada coisa tem caminho, unidade e extensão.',
    salas: ['wn2-ntfs', 'wn2-fat32', 'wn2-barra', 'wn2-oculto', 'wn2-bau'], guardiao: 'wn2-guardiao',
  },
  {
    n: 3, nome: 'A Sala do Painel', assunto: 'Contas, UAC, antivírus, atualizações e programas',
    intro: 'Alavancas e botões cobrem as paredes. Na Sala do Painel, cada ajuste muda a segurança do castelo.',
    salas: ['wn3-uac', 'wn3-conta', 'wn3-defender', 'wn3-update', 'wn3-bau'], guardiao: 'wn3-guardiao',
  },
  {
    n: 4, nome: 'A Torre do Prompt', assunto: 'Prompt de Comando e manutenção',
    intro: 'No topo do castelo, uma tela preta ocupa a parede inteira. Na Torre do Prompt, o Rei do Travamento congelou o laboratório.',
    salas: ['wn4-dir', 'wn4-cd', 'wn4-ipconfig', 'wn4-tasklist', 'wn4-bau'], guardiao: 'wn-chefe-travamento',
  },
];

export const CAMPANHA_WINDOWS: Campanha = {
  id: 'win',
  titulo: 'O Castelo das Janelas',
  disciplina: 'Sistema Operacional Windows',
  resumo: 'Atalhos, arquivos e unidades, contas e segurança, Prompt de Comando e o Rei do Travamento no topo.',
  andares: ANDARES_WINDOWS,
  salas: SALAS_WINDOWS,
  nomesClasses: { guardiao: 'Guardião do Kernel NT', arcanista: 'Arcanista dos Atalhos', batedor: 'Batedor do Explorador', curandeiro: 'Curandeira da Restauração' },
  vitoria: 'Vitória! O laboratório voltou a responder.',
};
