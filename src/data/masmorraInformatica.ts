/**
 * Campanha 2 da Masmorra: "A Torre do Computador" (Informática Básica).
 * Segue os 9 módulos da disciplina no portal do Prof. Eber: bits e hardware (M1-M2), software, licenças, sistema e arquivos
 * (M3-M4), atalhos, editor de texto e planilhas (M5, M7, M8), internet, e-mail, segurança e slides (M6, M9).
 * Aqui não há SQL: os desafios são de múltipla escolha ou de resposta curta (número, atalho, fórmula, comando).
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_INFO: Sala[] = [
  /* ---------------- Andar 1: O Porão dos Bits (M1, M2) ---------------- */
  S({
    id: 'ib1-gremlin', andar: 1, tipo: 'monstro', nome: 'Gremlin dos Bits', dano: 1,
    porta: 'Algo pisca 0 e 1 por baixo desta porta.',
    intro: 'Um gremlin come bits e cospe bytes. Ele só para de roer os cabos se vocês souberem a conta que ele faz.',
    vitoria: 'O gremlin conta nos dedos, confere e foge para dentro de um pen drive.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quantos **bits** formam **1 byte**?', aceitas: ['8', 'oito'], placeholder: 'um número',
      comuns: [
        { r: '1024', pq: '1024 é quantos bytes formam 1 KB na contagem binária. Aqui a pergunta é bits dentro de um único byte.' },
        { r: '2', pq: '2 é a quantidade de valores que um único bit pode ter (0 ou 1), não o tamanho do byte.' },
        { r: '1', pq: 'Um bit é a menor unidade. O byte é um grupo de vários bits.' },
      ],
      dica: 'Pense no grupo de bits que forma um caractere na tabela ASCII estendida: de 00000000 a 11111111.',
      explica: '1 byte = 8 bits. Com 8 bits dá para representar 256 valores diferentes (de 0 a 255).',
    }],
  }),
  S({
    id: 'ib1-coruja', andar: 1, tipo: 'monstro', nome: 'Coruja Binária', dano: 1,
    porta: 'Dois olhos brilham no escuro: um aceso, um apagado, um aceso.',
    intro: 'A Coruja Binária pisca os olhos: aceso, apagado, aceso. "Quanto vale 101?", ela pergunta.',
    vitoria: 'A coruja pisca satisfeita e abre as asas para vocês passarem.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quanto vale o número binário **101** em **decimal**?', aceitas: ['5', 'cinco'], placeholder: 'um número decimal',
      comuns: [
        { r: '101', pq: 'Esse é o próprio número em binário. Converta: cada posição vale o dobro da anterior (4, 2, 1).' },
        { r: '2', pq: 'Você somou os dígitos 1 + 0 + 1. Mas cada posição tem um peso diferente: 4, 2 e 1.' },
        { r: '3', pq: 'Quase: o primeiro 1 (da esquerda) vale 4, não 2. As posições valem 4, 2 e 1.' },
      ],
      dica: 'Da direita para a esquerda, as posições valem 1, 2, 4. Some só onde há 1.',
      explica: '101 em binário = 1×4 + 0×2 + 1×1 = 5.',
    }],
  }),
  S({
    id: 'ib1-armadilha', andar: 1, tipo: 'armadilha', nome: 'Sala das Três Engrenagens', dano: 1,
    porta: 'Três engrenagens gigantes giram nesta sala: metal, código e gente.',
    intro: 'Cada engrenagem tem um nome: hardware, software e peopleware. A porta só abre se vocês acharem o peopleware.',
    vitoria: 'As engrenagens se encaixam e a porta range ao abrir.',
    desafios: [{
      tipo: 'mc', enunciado: 'Num laboratório de informática, quem ou o que é o **peopleware**?',
      opcoes: [
        { t: 'As pessoas que usam, mantêm e desenvolvem os sistemas', ok: true, pq: 'Peopleware é a parte humana: usuários, técnicos, programadores.' },
        { t: 'O sistema operacional', pq: 'O sistema operacional é software: um programa.' },
        { t: 'O teclado e o mouse', pq: 'Teclado e mouse são hardware: a parte física que se toca.' },
        { t: 'A conexão com a internet', pq: 'A conexão depende de hardware (cabos, roteador) e software (protocolos), não é o peopleware.' },
      ],
      explica: 'Hardware = parte física; software = programas; peopleware = pessoas.',
    }],
  }),
  S({
    id: 'ib1-fantasma', andar: 1, tipo: 'monstro', nome: 'Fantasma da RAM', dano: 1,
    porta: 'Um vulto some e reaparece. Parece não lembrar de nada.',
    intro: 'O Fantasma da RAM esquece tudo quando a luz apaga. Ele pergunta: "O que acontece comigo quando desligam o computador?"',
    vitoria: 'O fantasma entende o que é e, finalmente, descansa em paz.',
    desafios: [{
      tipo: 'mc', enunciado: 'O computador é desligado de repente, sem salvar. O que acontece com o que estava **só na memória RAM**?',
      opcoes: [
        { t: 'É perdido, porque a RAM é volátil', ok: true, pq: 'A RAM só guarda dados enquanto tem energia. Por isso é preciso salvar no SSD/HD.' },
        { t: 'Fica guardado até ligar de novo', pq: 'Isso acontece com o armazenamento (SSD, HD, pen drive), que não é volátil.' },
        { t: 'Vai automaticamente para a nuvem', pq: 'Só vai para a nuvem o que um programa sincroniza; a RAM não envia nada sozinha.' },
        { t: 'Passa para a memória ROM', pq: 'A ROM guarda o programa de inicialização de fábrica; ela não recebe os seus arquivos.' },
      ],
      explica: 'RAM = memória de trabalho, rápida e volátil; SSD/HD = armazenamento permanente.',
    }],
  }),
  S({
    id: 'ib1-bau', andar: 1, tipo: 'bau', nome: 'Baú dos Periféricos', dano: 0,
    porta: 'Cabos USB saem por baixo desta porta. Há um baú lá dentro.',
    intro: 'O baú tem quatro fechaduras com desenhos de periféricos. Só a de ENTRADA abre a tampa.',
    vitoria: 'A fechadura certa gira e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destes é um periférico de **entrada**?',
      opcoes: [
        { t: 'Teclado', ok: true, pq: 'Pelo teclado a informação vai de você para o computador: entrada.' },
        { t: 'Monitor', pq: 'O monitor mostra o que o computador produz: saída.' },
        { t: 'Impressora', pq: 'A impressora coloca no papel o que vem do computador: saída.' },
        { t: 'Caixa de som', pq: 'A caixa de som reproduz o áudio que sai do computador: saída.' },
      ],
      explica: 'Entrada: a informação entra no computador (teclado, mouse, microfone). Saída: sai dele (monitor, impressora, som).',
    }],
  }),
  S({
    id: 'ib1-golem', andar: 1, tipo: 'guardiao', nome: 'Golem da Placa-mãe', dano: 2,
    porta: 'Uma escada guardada por um gigante feito de trilhas de cobre.',
    intro: 'O Golem da Placa-mãe aponta para o próprio peito, onde brilha um chip: "Qual é o nome do meu cérebro?"',
    vitoria: 'O Golem se curva e libera a escada para o andar 2!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **sigla** (ou o nome) do componente que **processa as instruções**, o "cérebro" do computador?',
      aceitas: ['CPU', 'UCP', 'processador', 'unidade central de processamento'], placeholder: 'sigla ou nome',
      comuns: [
        { r: 'ram', pq: 'A RAM guarda os dados de trabalho, mas quem executa as instruções é a CPU.' },
        { r: 'placa-mae', pq: 'A placa-mãe liga tudo, mas não processa as instruções: ela é a "estrada", não o "cérebro".' },
        { r: 'hd', pq: 'O HD é armazenamento permanente; ele guarda, não processa.' },
        { r: 'ssd', pq: 'O SSD é armazenamento permanente; ele guarda, não processa.' },
      ],
      dica: 'São três letras. Em português a sigla é UCP; em inglês, a mais usada, começa com C.',
      explica: 'A CPU (Unidade Central de Processamento), ou processador, busca e executa as instruções dos programas.',
    }],
  }),

  /* ---------------- Andar 2: A Biblioteca do Sistema (M3, M4) ---------------- */
  S({
    id: 'ib2-kraken', andar: 2, tipo: 'monstro', nome: 'Kraken do Sistema', dano: 1,
    porta: 'Tentáculos saem de uma estante cheia de janelas e pinguins.',
    intro: 'O Kraken agarra programas com os tentáculos. Ele só solta quem apontar qual deles é um sistema operacional.',
    vitoria: 'O Kraken solta os programas e afunda de volta na estante.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destes é um **sistema operacional**?',
      opcoes: [
        { t: 'Linux', ok: true, pq: 'Linux é um sistema operacional: gerencia o hardware e roda os outros programas.' },
        { t: 'Microsoft Word', pq: 'O Word é um aplicativo (editor de texto) que roda em cima do sistema.' },
        { t: 'Google Chrome', pq: 'O Chrome é um aplicativo (navegador).' },
        { t: 'Antivírus', pq: 'Antivírus é software utilitário: ajuda a manter o sistema, mas não é o sistema.' },
      ],
      explica: 'Sistema operacional (Windows, Linux, Android, macOS) é o software básico que gerencia o computador.',
    }],
  }),
  S({
    id: 'ib2-licenca', andar: 2, tipo: 'armadilha', nome: 'Porta das Licenças', dano: 1,
    porta: 'Uma porta coberta de contratos com letras miúdas.',
    intro: 'Cada contrato promete uma liberdade diferente. Só um descreve corretamente o software livre.',
    vitoria: 'O contrato certo se acende e a porta se abre.',
    desafios: [{
      tipo: 'mc', enunciado: '**Software livre** é aquele que...',
      opcoes: [
        { t: 'pode ser usado, estudado, modificado e redistribuído, com acesso ao código-fonte', ok: true, pq: 'Essas são as quatro liberdades do software livre; ele pode até ser vendido.' },
        { t: 'é grátis, mas não mostra o código', pq: 'Isso é freeware: grátis, porém fechado.' },
        { t: 'funciona só por 30 dias', pq: 'Isso é shareware ou versão de avaliação (trial).' },
        { t: 'foi copiado sem pagar a licença', pq: 'Isso é pirataria, e é crime.' },
      ],
      explica: 'Livre fala de liberdade (usar, estudar, modificar, distribuir), não de preço.',
    }],
  }),
  S({
    id: 'ib2-extensao', andar: 2, tipo: 'monstro', nome: 'Mímico das Extensões', dano: 1,
    porta: 'Arquivos com nomes estranhos estão espalhados pelo chão.',
    intro: 'O Mímico se disfarça de arquivo. Para desmascará-lo, digam a extensão de um documento do Word atual.',
    vitoria: 'O Mímico perde o disfarce e vira um arquivo .tmp qualquer.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **extensão** de um documento salvo no **Word moderno**? (exemplo de extensão: .txt)',
      aceitas: ['.docx', 'docx'], placeholder: '.xxx',
      comuns: [
        { r: '.doc', pq: '.doc é o formato antigo (até o Word 2003). O atual tem um "x" no fim.' },
        { r: 'doc', pq: 'doc é o formato antigo (até o Word 2003). O atual tem um "x" no fim.' },
        { r: '.pdf', pq: 'PDF é um formato para compartilhar documentos prontos, não o formato padrão do Word.' },
        { r: '.odt', pq: '.odt é o formato do LibreOffice Writer.' },
      ],
      dica: 'É a extensão antiga do Word com uma letra a mais no fim.',
      explica: 'Word moderno salva em .docx. O .doc era o formato antigo; .odt é do LibreOffice; .pdf é para compartilhar.',
    }],
  }),
  S({
    id: 'ib2-caminho', andar: 2, tipo: 'monstro', nome: 'Labirinto das Pastas', dano: 1,
    porta: 'Uma placa: C:\\Users\\Ana\\Documentos. Pastas dentro de pastas.',
    intro: 'O labirinto muda de forma, mas o mapa está na parede: C:\\Users\\Ana\\Documentos\\trabalho.docx.',
    vitoria: 'Vocês acham a saída pela pasta certa.',
    desafios: [{
      tipo: 'mc', enunciado: 'No caminho **C:\\Users\\Ana\\Documentos\\trabalho.docx**, em qual **pasta** o arquivo está guardado?',
      opcoes: [
        { t: 'Documentos', ok: true, pq: 'A última pasta antes do nome do arquivo é onde ele está.' },
        { t: 'C:', pq: 'C: é a unidade (o disco), a raiz de tudo.' },
        { t: 'Users', pq: 'Users é uma pasta lá em cima, que guarda as pastas de cada usuário.' },
        { t: 'trabalho.docx', pq: 'trabalho.docx é o próprio arquivo, não uma pasta.' },
      ],
      explica: 'Um caminho vai da unidade até o arquivo; a pasta onde ele está é a última antes do nome.',
    }],
  }),
  S({
    id: 'ib2-terminal', andar: 2, tipo: 'bau', nome: 'Baú do Terminal', dano: 0,
    porta: 'Uma tela preta com um cursor piscando ao lado de um baú.',
    intro: 'O baú só abre por comando. A tela mostra: usuario@lab:~$ _',
    vitoria: 'O terminal responde e o baú se abre!',
    desafios: [{
      tipo: 'texto', enunciado: 'No **terminal do Linux**, qual comando **lista os arquivos** da pasta atual?',
      aceitas: ['ls', 'ls -l', 'ls -la', 'ls -a', 'ls -al'], placeholder: 'comando',
      comuns: [
        { r: 'dir', pq: 'dir lista arquivos no Prompt de Comando do Windows. No terminal do Linux o comando é outro.' },
        { r: 'cd', pq: 'cd muda de pasta, não lista o conteúdo.' },
        { r: 'pwd', pq: 'pwd mostra em qual pasta você está, não o que tem dentro dela.' },
      ],
      dica: 'São só duas letras, abreviação de "list".',
      explica: 'ls lista os arquivos (ls -l mostra detalhes). No Windows o equivalente é dir; cd muda de pasta; pwd mostra a pasta atual.',
    }],
  }),
  S({
    id: 'ib2-bibliotecario', andar: 2, tipo: 'guardiao', nome: 'Bibliotecário Utilitário', dano: 2,
    porta: 'Uma escada atrás de um balcão cheio de ferramentas: lupa, chave, compactador.',
    intro: 'O Bibliotecário organiza os programas em prateleiras. "Compactador, antivírus, desfragmentador... em qual prateleira ficam?"',
    vitoria: 'O Bibliotecário carimba a passagem: o andar 3 está liberado!',
    desafios: [{
      tipo: 'mc', enunciado: 'Compactador (ZIP), antivírus e desfragmentador são exemplos de software...',
      opcoes: [
        { t: 'utilitário', ok: true, pq: 'Utilitários ajudam a manter, proteger e organizar o sistema.' },
        { t: 'básico', pq: 'Software básico é o sistema operacional e os drivers.' },
        { t: 'aplicativo', pq: 'Aplicativos resolvem tarefas do usuário: editor de texto, planilha, jogo.' },
        { t: 'hardware', pq: 'Hardware é a parte física; esses são programas.' },
      ],
      explica: 'Básico = sistema e drivers; utilitário = manutenção e proteção; aplicativo = tarefas do usuário.',
    }],
  }),

  /* ---------------- Andar 3: A Oficina dos Atalhos (M5, M7, M8) ---------------- */
  S({
    id: 'ib3-copiar', andar: 3, tipo: 'monstro', nome: 'Duende Copiador', dano: 1,
    porta: 'Ouvem-se dois cliques idênticos, como um eco.',
    intro: 'O duende duplica tudo que toca, mas esqueceu o atalho mágico. Lembrem a ele!',
    vitoria: 'O duende copia o atalho num bilhete e sai saltitando.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual atalho de teclado **copia** o que está selecionado?', aceitas: ['Ctrl+C', 'control+c'], placeholder: 'Ctrl+...',
      comuns: [
        { r: 'ctrl+x', pq: 'Ctrl+X recorta: tira o conteúdo do lugar original.' },
        { r: 'ctrl+v', pq: 'Ctrl+V cola o que já foi copiado ou recortado.' },
        { r: 'ctrl+p', pq: 'Ctrl+P abre a impressão.' },
      ],
      dica: 'C de "Copiar" (ou "Copy").',
      explica: 'Ctrl+C copia, Ctrl+X recorta e Ctrl+V cola.',
    }],
  }),
  S({
    id: 'ib3-desfazer', andar: 3, tipo: 'monstro', nome: 'Borracha Faminta', dano: 1,
    porta: 'Restos de letras apagadas pelo chão.',
    intro: 'A Borracha Faminta acabou de apagar um parágrafo inteiro do trabalho de vocês! Só um atalho traz de volta.',
    vitoria: 'O parágrafo volta inteiro e a borracha murcha.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual atalho **desfaz** a última ação (traz de volta o que foi apagado sem querer)?', aceitas: ['Ctrl+Z', 'control+z'], placeholder: 'Ctrl+...',
      comuns: [
        { r: 'ctrl+y', pq: 'Ctrl+Y refaz: faz de novo o que você acabou de desfazer.' },
        { r: 'delete', pq: 'Delete apaga; é justamente o contrário do que você precisa.' },
        { r: 'ctrl+x', pq: 'Ctrl+X recorta o que está selecionado.' },
      ],
      dica: 'É a última letra do alfabeto.',
      explica: 'Ctrl+Z desfaz e Ctrl+Y refaz.',
    }],
  }),
  S({
    id: 'ib3-abnt', andar: 3, tipo: 'armadilha', nome: 'Prensa das Normas', dano: 1,
    porta: 'Uma prensa gigante de gráfica sobe e desce.',
    intro: 'A prensa só para se vocês acertarem a regra do trabalho acadêmico: o tamanho da letra do texto.',
    vitoria: 'A prensa trava no alto e vocês passam por baixo.',
    desafios: [{
      tipo: 'mc', enunciado: 'Num trabalho acadêmico nas **normas da ABNT**, o **corpo do texto** costuma usar fonte tamanho...',
      opcoes: [
        { t: '12', ok: true, pq: 'Texto em 12, com espaçamento 1,5; tamanho menor só em citações longas, notas e legendas.' },
        { t: '10', pq: 'Fonte menor (como 10) é usada em citações com mais de três linhas, notas e legendas, não no texto.' },
        { t: '14', pq: '14 fica grande demais para o texto; às vezes aparece em títulos, conforme o modelo da instituição.' },
        { t: '16', pq: '16 é tamanho de título de slide, não de texto de trabalho.' },
      ],
      explica: 'ABNT: texto em 12, espaçamento 1,5; citações longas, notas e legendas em tamanho menor.',
    }],
  }),
  S({
    id: 'ib3-soma', andar: 3, tipo: 'monstro', nome: 'Calculista de Pedra', dano: 1,
    porta: 'Uma parede coberta de células: A1, A2, A3...',
    intro: 'O Calculista de Pedra quer o total da coluna A, da linha 1 até a 5. Ele só aceita uma fórmula.',
    vitoria: 'O Calculista confere o total e desmorona em pedrinhas.',
    desafios: [{
      tipo: 'texto', enunciado: 'Na planilha, qual **fórmula** soma as células de **A1 até A5**?',
      aceitas: ['=SOMA(A1:A5)', '=SUM(A1:A5)', '=A1+A2+A3+A4+A5'], placeholder: '=...',
      comuns: [
        { r: '=soma(a1;a5)', pq: 'Com ponto e vírgula você soma só A1 e A5. Dois-pontos (A1:A5) indicam o intervalo inteiro.' },
        { r: '=a1+a5', pq: 'Assim você soma só A1 e A5. O intervalo A1:A5 inclui também A2, A3 e A4.' },
        { r: 'soma(a1:a5)', pq: 'Faltou o sinal de igual no começo. Sem "=", a planilha trata como texto.' },
        { r: '=soma(a1-a5)', pq: 'O hífen faz subtração. Para indicar intervalo, use dois-pontos: A1:A5.' },
      ],
      dica: 'Toda fórmula começa com "=". O intervalo de A1 a A5 se escreve com dois-pontos.',
      explica: '=SOMA(A1:A5) soma o intervalo inteiro. Os dois-pontos indicam "de A1 até A5"; o ponto e vírgula separaria células soltas.',
    }],
  }),
  S({
    id: 'ib3-media', andar: 3, tipo: 'bau', nome: 'Cofre das Notas', dano: 0,
    porta: 'Um cofre com o boletim da turma colado na porta.',
    intro: 'O cofre abre com a função que calcula a média das notas da coluna B.',
    vitoria: 'Clique! O cofre se abre.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual função calcula a **média** das notas em **B2:B10**?',
      opcoes: [
        { t: '=MÉDIA(B2:B10)', ok: true, pq: 'MÉDIA soma os valores e divide pela quantidade de números.' },
        { t: '=SOMA(B2:B10)/2', pq: 'Dividir por 2 só daria a média se houvesse 2 notas; aqui há 9.' },
        { t: '=MÁXIMO(B2:B10)', pq: 'MÁXIMO devolve a maior nota, não a média.' },
        { t: '=CONT.NÚM(B2:B10)', pq: 'CONT.NÚM conta quantas células têm número.' },
      ],
      explica: '=MÉDIA(intervalo) faz soma ÷ quantidade. MÁXIMO, MÍNIMO e CONT.NÚM respondem a outras perguntas.',
    }],
  }),
  S({
    id: 'ib3-ferreiro', andar: 3, tipo: 'guardiao', nome: 'Ferreiro dos Atalhos', dano: 2,
    porta: 'A escada para o topo da torre passa por uma forja de teclas.',
    intro: 'O Ferreiro bate na bigorna: "Horas de trabalho perdidas porque alguém não salvou! Qual atalho salva o documento?"',
    vitoria: 'O Ferreiro guarda o martelo. O último andar está liberado!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual atalho **salva** o documento que você está editando?', aceitas: ['Ctrl+S', 'Ctrl+B', 'control+s', 'control+b'], placeholder: 'Ctrl+...',
      comuns: [
        { r: 'ctrl+p', pq: 'Ctrl+P imprime.' },
        { r: 'ctrl+n', pq: 'Ctrl+N abre um documento novo, em branco.' },
        { r: 'ctrl+a', pq: 'Ctrl+A abre um arquivo no Office em português (em inglês, seleciona tudo).' },
      ],
      dica: 'Na maioria dos programas é a letra S, de "Save" (salvar, em inglês). No Office em português o atalho usa outra letra.',
      explica: 'Ctrl+S salva na maioria dos programas (e no Office em inglês). No Word/Excel em português, o atalho de salvar é Ctrl+B. Os dois foram aceitos.',
    }],
  }),

  /* ---------------- Andar 4: O Mirante da Rede (M6, M9) ---------------- */
  S({
    id: 'ib4-cadeado', andar: 4, tipo: 'monstro', nome: 'Espectro do Cadeado', dano: 1,
    porta: 'Um cadeado flutua no ar, ao lado de uma placa: https://',
    intro: 'O Espectro guarda o endereço https://www.ifs.edu.br. "O que estas letras protegem?", ele sussurra.',
    vitoria: 'O cadeado se fecha com um clique e o Espectro se dissolve.',
    desafios: [{
      tipo: 'mc', enunciado: 'Em **https**://www.ifs.edu.br, o que o "**https**" (e o cadeado no navegador) indica?',
      opcoes: [
        { t: 'Que a conexão entre você e o site é criptografada', ok: true, pq: 'O S de "seguro" indica que os dados trafegam cifrados entre você e o servidor.' },
        { t: 'Que o site é confiável e não tem golpe', pq: 'Sites de golpe também usam https. O cadeado protege a conexão, não garante quem está do outro lado.' },
        { t: 'Que o site é do governo', pq: 'Quem indica isso é o domínio (.gov.br, .edu.br), não o https.' },
        { t: 'Que a internet está mais rápida', pq: 'https não tem a ver com velocidade.' },
      ],
      explica: 'https = conexão criptografada. Para saber se o site é legítimo, confira também o endereço (domínio).',
    }],
  }),
  S({
    id: 'ib4-buscador', andar: 4, tipo: 'monstro', nome: 'Oráculo da Busca', dano: 1,
    porta: 'Uma voz ecoa: "Pergunte e eu respondo... se souber perguntar."',
    intro: 'O Oráculo despeja milhões de resultados. Para domá-lo, digam como pedir uma frase exata.',
    vitoria: 'O Oráculo devolve um único resultado, exatamente o certo, e se cala.',
    desafios: [{
      tipo: 'texto', enunciado: 'Que sinal você coloca **em volta** das palavras para o buscador procurar a **frase exata**?',
      aceitas: ['aspas', '""', '"', 'aspas duplas'], placeholder: 'nome do sinal ou o próprio sinal',
      comuns: [
        { r: '-', pq: 'O sinal de menos EXCLUI uma palavra da busca (ex.: jaguar -carro).' },
        { r: 'menos', pq: 'O sinal de menos EXCLUI uma palavra da busca (ex.: jaguar -carro).' },
        { r: '*', pq: 'O asterisco serve de curinga para uma palavra que falta, não para frase exata.' },
        { r: 'site:', pq: 'site: limita a busca a um site (ex.: site:ifs.edu.br).' },
      ],
      dica: 'É o mesmo sinal que se usa para marcar uma fala ou citação.',
      explica: '"frase exata" entre aspas; -palavra exclui; site: limita a um site.',
    }],
  }),
  S({
    id: 'ib4-email', andar: 4, tipo: 'armadilha', nome: 'Correio Enfeitiçado', dano: 1,
    porta: 'Pilhas de cartas voam sozinhas nesta sala.',
    intro: 'Vocês precisam avisar 40 responsáveis de uma reunião sem mostrar o e-mail de um para os outros.',
    vitoria: 'As cartas pousam cada uma no seu destino, sem revelar ninguém.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para enviar um e-mail a várias pessoas **sem que uma veja o endereço das outras**, use o campo...',
      opcoes: [
        { t: 'Cco (cópia oculta)', ok: true, pq: 'Quem está em Cco recebe, mas os endereços ficam escondidos dos demais.' },
        { t: 'Cc (com cópia)', pq: 'Em Cc todos veem os endereços de todos.' },
        { t: 'Para', pq: 'No Para todos os destinatários aparecem.' },
        { t: 'Assunto', pq: 'Assunto é o título da mensagem, não um campo de destinatários.' },
      ],
      explica: 'Para = destinatários principais; Cc = cópia visível; Cco = cópia oculta (protege os endereços).',
    }],
  }),
  S({
    id: 'ib4-senha', andar: 4, tipo: 'monstro', nome: 'Quebra-Senhas', dano: 1,
    porta: 'Um robô testa combinações num cadeado sem parar.',
    intro: 'O Quebra-Senhas adivinha senhas fracas em segundos. Mostrem qual ele NÃO consegue quebrar.',
    vitoria: 'O robô trava tentando e solta fumaça.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destas é a **senha mais forte**?',
      opcoes: [
        { t: 'Sol!Verde7-Mar#Ponte', ok: true, pq: 'Longa, mistura maiúsculas, minúsculas, números e símbolos, e não tem dados pessoais.' },
        { t: '123456', pq: 'É uma das senhas mais usadas no mundo: cai em segundos.' },
        { t: 'ana2008', pq: 'Nome e ano de nascimento são as primeiras coisas que um atacante testa.' },
        { t: 'senha', pq: 'Palavra comum e curta: está em qualquer lista de ataque.' },
      ],
      explica: 'Senha forte: longa (frase-senha), variada e sem dados pessoais; de preferência com verificação em duas etapas.',
    }],
  }),
  S({
    id: 'ib4-slides', andar: 4, tipo: 'bau', nome: 'Baú do Palco', dano: 0,
    porta: 'Um pequeno palco com um telão apagado e um baú ao lado.',
    intro: 'O baú abre para quem souber montar slides que ajudam a contar a história.',
    vitoria: 'O telão acende e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é uma **boa prática** para os slides de uma apresentação?',
      opcoes: [
        { t: 'Poucas palavras por slide e imagens que apoiam a fala', ok: true, pq: 'O slide apoia; quem conta a história é você.' },
        { t: 'Copiar o texto inteiro do trabalho nos slides', pq: 'A plateia lê em vez de ouvir, e você vira um leitor de slides.' },
        { t: 'Usar fonte tamanho 10 para caber mais coisa', pq: 'Fonte 10 é ilegível de longe; no slide use pelo menos 24.' },
        { t: 'Uma animação diferente em cada item', pq: 'Animação demais distrai e cansa.' },
      ],
      explica: 'Slide bom: uma ideia por slide, pouco texto, letra grande e imagens que reforçam o que você fala.',
    }],
  }),
  S({
    id: 'ib-chefe-golpista', andar: 4, tipo: 'chefe', nome: 'O Golpista das Mensagens', dano: 2,
    porta: 'No topo da torre, um vulto digita sem parar. Notificações pipocam em todas as telas.',
    intro: 'O Golpista das Mensagens engana pessoas pelo e-mail e pelo celular. Vençam suas três armadilhas para desmascará-lo!',
    vitoria: 'O Golpista é desmascarado! As telas da torre se apagam e o laboratório fica seguro de novo.',
    desafios: [
      {
        tipo: 'mc', enunciado: '**Armadilha 1.** Chega um e-mail: "Sua conta será bloqueada em 24h. Clique aqui e confirme sua senha." Isso é...',
        opcoes: [
          { t: 'Phishing: um golpe para roubar a sua senha', ok: true, pq: 'Urgência, ameaça e pedido de senha por link são as marcas do phishing.' },
          { t: 'Um aviso legítimo do banco', pq: 'Serviços sérios não pedem senha por e-mail nem ameaçam bloquear em horas.' },
          { t: 'Um spam inofensivo', pq: 'Spam é propaganda indesejada; este quer roubar os seus dados.' },
          { t: 'Uma atualização do sistema', pq: 'Atualizações vêm pelo próprio sistema, não por link num e-mail.' },
        ],
        explica: 'Desconfie de urgência + ameaça + link pedindo senha. Acesse o serviço digitando o endereço, nunca pelo link.',
      },
      {
        tipo: 'texto', enunciado: '**Armadilha 2.** Qual a **sigla** da verificação que pede **um código além da senha** (por exemplo, no celular)?',
        aceitas: ['2FA', 'MFA', 'A2F', 'verificacao em duas etapas', 'autenticacao em dois fatores'], placeholder: 'sigla',
        comuns: [
          { r: 'captcha', pq: 'O CAPTCHA testa se você é humano; não acrescenta um segundo fator à sua conta.' },
          { r: 'https', pq: 'https protege a conexão; o código extra no login é outra coisa.' },
          { r: 'vpn', pq: 'VPN cria um túnel de rede; não é o código de login.' },
        ],
        dica: 'Um número, uma letra de "fator" e uma de "autenticação", em inglês.',
        explica: '2FA (autenticação em dois fatores): mesmo que roubem a senha, o golpista não entra sem o código.',
      },
      {
        tipo: 'mc', enunciado: '**Armadilha 3.** Você caiu: clicou no link e digitou a senha. Qual a **primeira atitude**?',
        opcoes: [
          { t: 'Trocar a senha imediatamente (e ativar a verificação em duas etapas)', ok: true, pq: 'Trocar a senha corta o acesso do golpista; avise também o responsável pela conta.' },
          { t: 'Apagar o e-mail e esquecer', pq: 'O golpista já tem a senha: apagar o e-mail não muda isso.' },
          { t: 'Responder ao golpista pedindo para parar', pq: 'Responder só confirma que o seu endereço é ativo.' },
          { t: 'Formatar o computador', pq: 'O problema é a senha roubada, que vale em qualquer computador.' },
        ],
        explica: 'Senha vazou? Troque já, ative 2FA e avise o serviço (banco, escola, provedor).',
      },
    ],
  }),
];

export const ANDARES_INFO: Andar[] = [
  {
    n: 1, nome: 'O Porão dos Bits', assunto: 'Bits, bytes, hardware e periféricos (Módulos 1 e 2)',
    intro: 'A porta da Torre do Computador se fecha atrás de vocês. No porão, tudo zumbe e pisca: é aqui que nascem os bits.',
    salas: ['ib1-gremlin', 'ib1-coruja', 'ib1-armadilha', 'ib1-fantasma', 'ib1-bau'], guardiao: 'ib1-golem',
  },
  {
    n: 2, nome: 'A Biblioteca do Sistema', assunto: 'Software, licenças, sistema, arquivos e terminal (Módulos 3 e 4)',
    intro: 'Estantes infinitas guardam programas e pastas. Na Biblioteca do Sistema, só passa quem sabe onde cada coisa fica.',
    salas: ['ib2-kraken', 'ib2-licenca', 'ib2-extensao', 'ib2-caminho', 'ib2-terminal'], guardiao: 'ib2-bibliotecario',
  },
  {
    n: 3, nome: 'A Oficina dos Atalhos', assunto: 'Atalhos, editor de texto e planilhas (Módulos 5, 7 e 8)',
    intro: 'Teclas gigantes martelam por toda parte. Na Oficina dos Atalhos, quem sabe o atalho trabalha na metade do tempo.',
    salas: ['ib3-copiar', 'ib3-desfazer', 'ib3-abnt', 'ib3-soma', 'ib3-media'], guardiao: 'ib3-ferreiro',
  },
  {
    n: 4, nome: 'O Mirante da Rede', assunto: 'Internet, e-mail, segurança e apresentações (Módulos 6 e 9)',
    intro: 'Do alto da torre se vê toda a rede. Lá no topo, o Golpista das Mensagens espera a próxima vítima.',
    salas: ['ib4-cadeado', 'ib4-buscador', 'ib4-email', 'ib4-senha', 'ib4-slides'], guardiao: 'ib-chefe-golpista',
  },
];

export const CAMPANHA_INFO: Campanha = {
  id: 'info',
  titulo: 'A Torre do Computador',
  disciplina: 'Informática Básica',
  resumo: 'Quatro andares com os 9 módulos da disciplina, do bit ao golpe por e-mail, e o Golpista das Mensagens no topo.',
  andares: ANDARES_INFO,
  salas: SALAS_INFO,
  nomesClasses: { guardiao: 'Guardião do Hardware', arcanista: 'Arcanista do Software', batedor: 'Batedor da Rede', curandeiro: 'Curandeira do Antivírus' },
  vitoria: 'Vitória! O Golpista foi desmascarado.',
};
