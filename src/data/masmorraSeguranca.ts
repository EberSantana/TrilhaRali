/**
 * Campanha 4 do RPGBox: "A Cidadela da Segurança" (Segurança da Informação).
 * Tríade CID e conceitos, malware e golpes, criptografia, LGPD/ISO 27001 e resposta a incidentes.
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_SEG: Sala[] = [
  /* ---------------- Andar 1: Os Portões da Tríade ---------------- */
  S({
    id: 'sg1-ddos', andar: 1, tipo: 'monstro', nome: 'Enxame de Requisições', dano: 1,
    porta: 'Um zumbido ensurdecedor: milhares de pedidos batendo na mesma porta.',
    intro: 'O Enxame derrubou o site da escola com milhões de acessos falsos. Ninguém consegue entrar. Que pilar da segurança ele atacou?',
    vitoria: 'O Enxame se dispersa e o site volta ao ar.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um ataque que **derruba o site** da escola, deixando-o fora do ar, fere principalmente qual pilar da segurança?',
      opcoes: [
        { t: 'Disponibilidade', ok: true, pq: 'A informação existe e está correta, mas quem precisa não consegue acessá-la.' },
        { t: 'Confidencialidade', pq: 'Confidencialidade é sobre quem PODE ver. Aqui ninguém vazou nada: o site só caiu.' },
        { t: 'Integridade', pq: 'Integridade é sobre a informação ser alterada. Aqui ela ficou inacessível, não modificada.' },
        { t: 'Autenticidade', pq: 'Autenticidade garante quem é o autor; não é o que um ataque de negação de serviço atinge.' },
      ],
      explica: 'Negação de serviço (DoS/DDoS) ataca a disponibilidade.',
    }],
  }),
  S({
    id: 'sg1-notas', andar: 1, tipo: 'monstro', nome: 'Falsário das Notas', dano: 1,
    porta: 'Uma pilha de boletins com notas rasuradas.',
    intro: 'O Falsário entrou no sistema e trocou notas sem permissão. Os dados continuam lá, mas não são mais confiáveis.',
    vitoria: 'O Falsário é pego no log e as notas originais voltam do backup.',
    desafios: [{
      tipo: 'mc', enunciado: 'Alguém **alterou notas** no sistema sem autorização. Qual pilar foi violado?',
      opcoes: [
        { t: 'Integridade', ok: true, pq: 'Integridade garante que a informação não foi modificada indevidamente.' },
        { t: 'Disponibilidade', pq: 'O sistema continuou no ar; o problema é que os dados foram adulterados.' },
        { t: 'Confidencialidade', pq: 'Pode até ter havido acesso indevido, mas o dano principal é a alteração dos dados.' },
        { t: 'Legalidade', pq: 'Legalidade não é um dos três pilares da tríade.' },
      ],
      explica: 'Confidencialidade = só quem pode vê. Integridade = não foi alterado. Disponibilidade = está acessível quando preciso.',
    }],
  }),
  S({
    id: 'sg1-admin', andar: 1, tipo: 'armadilha', nome: 'Porta do "admin"', dano: 1,
    porta: 'Um cadeado com uma etiqueta colada: "senha: admin".',
    intro: 'O roteador do laboratório ainda usa a senha de fábrica "admin". Ninguém atacou ainda, mas a porta está aberta.',
    vitoria: 'Vocês trocam a senha e o cadeado fecha de verdade.',
    desafios: [{
      tipo: 'mc', enunciado: 'A senha de fábrica **"admin"**, nunca trocada no roteador, é um exemplo de...',
      opcoes: [
        { t: 'Vulnerabilidade', ok: true, pq: 'É uma fraqueza que pode ser explorada. Ainda não é o ataque em si.' },
        { t: 'Ameaça', pq: 'Ameaça é quem ou o que pode explorar a fraqueza (um invasor, um malware).' },
        { t: 'Incidente', pq: 'Incidente é quando algo já aconteceu (uma invasão de fato).' },
        { t: 'Controle de segurança', pq: 'Controle é a medida de proteção, como trocar a senha. A senha padrão é o contrário.' },
      ],
      explica: 'Vulnerabilidade = fraqueza. Ameaça = quem pode explorá-la. Risco = chance × impacto. Controle = a proteção.',
    }],
  }),
  S({
    id: 'sg1-cid', andar: 1, tipo: 'monstro', nome: 'Golem de Três Pedras', dano: 1,
    porta: 'Um gigante feito de três pedras empilhadas, cada uma com uma letra.',
    intro: 'O Golem tem três pedras: C, I e D. Ele só se desmonta se vocês disserem a sigla completa da tríade.',
    vitoria: 'As três pedras se separam e o Golem desaba.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **sigla em português** da tríade da segurança da informação (Confidencialidade, Integridade, Disponibilidade)?', aceitas: ['CID'], placeholder: 'sigla',
      comuns: [
        { r: 'cia', pq: 'CIA é a sigla em inglês (Confidentiality, Integrity, Availability). A pergunta pede em português.' },
        { r: 'dic', pq: 'As letras estão certas, mas fora de ordem: Confidencialidade, Integridade, Disponibilidade.' },
        { r: 'lgpd', pq: 'LGPD é a lei de proteção de dados, não a tríade.' },
      ],
      dica: 'As iniciais de Confidencialidade, Integridade e Disponibilidade, nessa ordem.',
      explica: 'CID em português; CIA em inglês. São os três pilares que toda medida de segurança busca proteger.',
    }],
  }),
  S({
    id: 'sg1-engenharia', andar: 1, tipo: 'bau', nome: 'Baú do Falso Técnico', dano: 0,
    porta: 'Alguém de crachá "suporte" está sentado em cima de um baú.',
    intro: 'O "técnico" pede a sua senha "para atualizar o sistema". O baú só abre se vocês reconhecerem o golpe.',
    vitoria: 'O falso técnico foge e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Alguém se passa por técnico e pede a sua senha "para resolver um problema". Isso é...',
      opcoes: [
        { t: 'Engenharia social: manipular pessoas para obter informações', ok: true, pq: 'O ataque explora a confiança da pessoa, não uma falha técnica. Técnico de verdade não pede a sua senha.' },
        { t: 'Um procedimento normal de suporte', pq: 'Suporte sério nunca pede a senha do usuário; ele tem acesso administrativo próprio.' },
        { t: 'Um vírus de computador', pq: 'Não há programa malicioso aqui: o ataque é na conversa.' },
        { t: 'Força bruta', pq: 'Força bruta é testar senhas automaticamente, sem falar com ninguém.' },
      ],
      explica: 'Engenharia social ataca o fator humano: pretexto, urgência, autoridade falsa. A defesa é desconfiar e confirmar por outro canal.',
    }],
  }),
  S({
    id: 'sg1-guardiao', andar: 1, tipo: 'guardiao', nome: 'Guardião das Cópias', dano: 2,
    porta: 'Três baús, dois de materiais diferentes e um lá longe, na outra torre.',
    intro: 'O Guardião protege a escada com uma regra antiga de backup: três cópias, duas mídias, uma fora do local.',
    vitoria: 'O Guardião confere as cópias e libera o andar 2!',
    desafios: [{
      tipo: 'texto', enunciado: 'Como se chama a regra de backup: **3** cópias dos dados, em **2** tipos de mídia, com **1** cópia fora do local?',
      aceitas: ['3-2-1', '321', 'regra 3-2-1', 'regra 321'], placeholder: 'regra ...',
      comuns: [
        { r: '1-2-3', pq: 'Os números estão invertidos: são 3 cópias, 2 mídias, 1 fora.' },
        { r: '123', pq: 'Os números estão invertidos: são 3 cópias, 2 mídias, 1 fora.' },
        { r: 'raid', pq: 'RAID protege contra a falha de um disco, mas não é backup: um ransomware cifra os dois discos juntos.' },
      ],
      dica: 'A regra se escreve com os próprios números do enunciado, na ordem.',
      explica: 'Regra 3-2-1: 3 cópias, 2 mídias diferentes, 1 fora do local (ou na nuvem). Protege até contra incêndio e ransomware.',
    }],
  }),

  /* ---------------- Andar 2: A Muralha do Malware ---------------- */
  S({
    id: 'sg2-ransomware', andar: 2, tipo: 'monstro', nome: 'Sequestrador de Arquivos', dano: 1,
    porta: 'Todos os arquivos desta sala estão trancados com correntes e uma nota de resgate.',
    intro: 'O Sequestrador trancou os arquivos com criptografia e pede bitcoins para devolver. Que praga é essa?',
    vitoria: 'Vocês restauram tudo do backup e o Sequestrador perde o poder.',
    desafios: [{
      tipo: 'mc', enunciado: 'O malware que **criptografa os arquivos** da vítima e **pede um resgate** para liberá-los é o...',
      opcoes: [
        { t: 'Ransomware', ok: true, pq: '"Ransom" é resgate em inglês: o ransomware sequestra os dados.' },
        { t: 'Spyware', pq: 'O spyware espiona e envia dados em segredo; não tranca os arquivos.' },
        { t: 'Adware', pq: 'O adware enche a tela de propaganda.' },
        { t: 'Worm', pq: 'O worm se espalha sozinho pela rede; pode até carregar um ransomware, mas não é ele.' },
      ],
      explica: 'Ransomware = sequestro de dados por criptografia. A melhor defesa é ter backup (regra 3-2-1) fora do alcance dele.',
    }],
  }),
  S({
    id: 'sg2-trojan', andar: 2, tipo: 'monstro', nome: 'Cavalo de Madeira', dano: 1,
    porta: 'Um presente enorme e bonito, com um laço: "jogo grátis.exe".',
    intro: 'O presente parece um jogo, mas por dentro esconde soldados. Como se chama essa praga?',
    vitoria: 'Vocês não abrem o presente e os soldados ficam presos lá dentro.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um programa que **finge ser algo útil** (um jogo, um "crack") mas instala uma função maliciosa escondida é um...',
      opcoes: [
        { t: 'Cavalo de Troia (trojan)', ok: true, pq: 'Como na lenda: parece presente, mas traz o atacante para dentro.' },
        { t: 'Worm', pq: 'O worm se espalha sozinho, sem precisar enganar o usuário para ser executado.' },
        { t: 'Firewall', pq: 'Firewall é proteção, não praga.' },
        { t: 'Cookie', pq: 'Cookie é um pequeno arquivo de sites; não é um programa malicioso.' },
      ],
      explica: 'Trojan = disfarce. Por isso: só instale programas de fontes oficiais e nunca use "cracks".',
    }],
  }),
  S({
    id: 'sg2-phishing', andar: 2, tipo: 'monstro', nome: 'Pescador de Senhas', dano: 1,
    porta: 'Um anzol com uma mensagem pendurada: "Seu banco: confirme seus dados aqui".',
    intro: 'O Pescador joga iscas por e-mail e SMS imitando bancos e lojas. Digam o nome do golpe para cortar a linha.',
    vitoria: 'A linha se rompe e o Pescador cai no lago.',
    desafios: [{
      tipo: 'texto', enunciado: 'Como se chama o golpe de **mensagem falsa** que imita um banco ou loja para **roubar senhas e dados**?', aceitas: ['phishing', 'fishing', 'smishing'], placeholder: 'nome do golpe',
      comuns: [
        { r: 'spam', pq: 'Spam é propaganda em massa, chata mas não necessariamente golpe. O que imita o banco para roubar dados tem outro nome.' },
        { r: 'virus', pq: 'Vírus é um programa malicioso; aqui o ataque é uma mensagem enganosa.' },
        { r: 'hacker', pq: 'Hacker é quem faz; a pergunta é o nome do golpe.' },
      ],
      dica: 'Vem de "pescar" em inglês, escrito com ph.',
      explica: 'Phishing (por SMS, smishing; por ligação, vishing). Sinais: urgência, ameaça, link estranho e pedido de senha.',
    }],
  }),
  S({
    id: 'sg2-worm', andar: 2, tipo: 'armadilha', nome: 'Túnel das Minhocas', dano: 1,
    porta: 'Buracos surgem nas paredes, de computador em computador, sem ninguém cavar.',
    intro: 'Algo pula de máquina em máquina pela rede, sozinho, explorando uma falha não corrigida. O que é?',
    vitoria: 'Vocês aplicam a atualização e os túneis desmoronam.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual malware **se espalha sozinho pela rede**, explorando falhas, sem precisar que alguém o abra?',
      opcoes: [
        { t: 'Worm', ok: true, pq: 'O worm se replica e se propaga sozinho. Manter o sistema atualizado fecha as falhas que ele usa.' },
        { t: 'Trojan', pq: 'O trojan precisa que alguém o execute, enganado pelo disfarce.' },
        { t: 'Keylogger', pq: 'O keylogger grava teclas; não se espalha sozinho.' },
        { t: 'Adware', pq: 'O adware mostra propaganda.' },
      ],
      explica: 'Worm = autopropagação pela rede. Defesa: atualizações, firewall e segmentar a rede.',
    }],
  }),
  S({
    id: 'sg2-keylogger', andar: 2, tipo: 'bau', nome: 'Baú do Teclado Espião', dano: 0,
    porta: 'Um teclado sobre um baú. Cada tecla apertada acende uma luz escondida.',
    intro: 'Alguém está anotando tudo que se digita neste teclado. Digam o nome da praga e o baú se abre.',
    vitoria: 'O espião é desligado e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'O malware que **registra tudo o que é digitado** (inclusive senhas) é o...',
      opcoes: [
        { t: 'Keylogger', ok: true, pq: '"Key" (tecla) + "logger" (registrador). Por isso a verificação em duas etapas ajuda: a senha sozinha não basta.' },
        { t: 'Ransomware', pq: 'O ransomware cifra arquivos e pede resgate.' },
        { t: 'Worm', pq: 'O worm se espalha pela rede.' },
        { t: 'Antivírus', pq: 'O antivírus é a proteção, não a praga.' },
      ],
      explica: 'Keylogger grava teclas. Cuidado com computadores públicos e ative a verificação em duas etapas.',
    }],
  }),
  S({
    id: 'sg2-guardiao', andar: 2, tipo: 'guardiao', nome: 'Muralha de Fogo', dano: 2,
    porta: 'Uma muralha de chamas, com um portão que só abre para quem está na lista.',
    intro: 'A Muralha decide quem entra e quem sai, regra por regra. "Qual é o meu nome?", crepita.',
    vitoria: 'As chamas abrem um corredor e o andar 3 fica liberado!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual recurso **filtra o tráfego de rede**, permitindo ou bloqueando conexões de acordo com **regras**?',
      opcoes: [
        { t: 'Firewall', ok: true, pq: 'O firewall examina o tráfego (endereços, portas, protocolos) e aplica as regras.' },
        { t: 'Antivírus', pq: 'O antivírus procura e remove malware nos arquivos do computador.' },
        { t: 'Backup', pq: 'O backup guarda cópias para recuperar dados; não filtra tráfego.' },
        { t: 'VPN', pq: 'A VPN cria um túnel cifrado; não é ela que decide o que pode passar.' },
      ],
      explica: 'Firewall = filtro de tráfego por regras. Antivírus = malware nos arquivos. Os dois se completam.',
    }],
  }),

  /* ---------------- Andar 3: A Biblioteca Criptográfica ---------------- */
  S({
    id: 'sg3-simetrica', andar: 3, tipo: 'monstro', nome: 'Gêmeos da Chave Única', dano: 1,
    porta: 'Dois guardas idênticos, cada um com uma cópia da mesma chave.',
    intro: 'Os Gêmeos trancam e destrancam com a mesma chave. Que tipo de criptografia é esta?',
    vitoria: 'Os Gêmeos trocam um aceno e destrancam a passagem.',
    desafios: [{
      tipo: 'mc', enunciado: 'Na criptografia **simétrica**...',
      opcoes: [
        { t: 'a mesma chave cifra e decifra a mensagem', ok: true, pq: 'É rápida (ex.: AES), mas as duas partes precisam combinar a chave em segredo.' },
        { t: 'uma chave pública cifra e uma privada decifra', pq: 'Isso é a criptografia assimétrica.' },
        { t: 'não existe chave nenhuma', pq: 'Sem chave não há como garantir que só o destinatário leia.' },
        { t: 'a mensagem é apenas compactada', pq: 'Compactar (ZIP) reduz o tamanho, mas não esconde o conteúdo.' },
      ],
      explica: 'Simétrica = uma chave só (rápida). Assimétrica = par de chaves pública/privada (resolve a troca de chaves).',
    }],
  }),
  S({
    id: 'sg3-assimetrica', andar: 3, tipo: 'monstro', nome: 'Correio das Duas Chaves', dano: 1,
    porta: 'Uma caixa de correio com uma fenda aberta a todos e uma fechadura que só uma pessoa abre.',
    intro: 'Vocês precisam mandar uma mensagem secreta para a Ana usando criptografia assimétrica. Com qual chave cifrar?',
    vitoria: 'A mensagem cai na caixa e só a Ana poderá abri-la.',
    desafios: [{
      tipo: 'mc', enunciado: 'Para enviar uma mensagem **secreta para a Ana** com criptografia assimétrica, você cifra com a...',
      opcoes: [
        { t: 'chave pública da Ana', ok: true, pq: 'Qualquer um pode usar a chave pública para cifrar, mas só a chave privada da Ana decifra.' },
        { t: 'chave privada da Ana', pq: 'A chave privada é só da Ana; ninguém mais deve tê-la.' },
        { t: 'sua chave privada', pq: 'Cifrar com a sua chave privada serve para ASSINAR (provar autoria), não para esconder.' },
        { t: 'senha do Wi‑Fi', pq: 'A senha do Wi‑Fi protege a rede sem fio, não a mensagem de ponta a ponta.' },
      ],
      explica: 'Sigilo: cifra com a pública do destinatário. Assinatura: cifra (assina) com a sua privada.',
    }],
  }),
  S({
    id: 'sg3-cesar', andar: 3, tipo: 'monstro', nome: 'Fantasma de César', dano: 1,
    porta: 'Um imperador fantasma com um disco de letras que gira.',
    intro: 'O Fantasma de César só fala em código: cada letra anda três casas para a frente no alfabeto.',
    vitoria: 'O Fantasma lê a mensagem cifrada, sorri e some.',
    desafios: [{
      tipo: 'texto', enunciado: 'Cifre a palavra **ABC** com a **cifra de César**, deslocamento **3** (cada letra anda 3 para a frente).', aceitas: ['DEF'], placeholder: 'texto cifrado',
      comuns: [
        { r: 'xyz', pq: 'Você andou para trás. Na cifra, cada letra anda 3 casas para a FRENTE: A vira D.' },
        { r: 'bcd', pq: 'Deslocou só 1 casa. O deslocamento pedido é 3.' },
        { r: 'cde', pq: 'Deslocou 2 casas. O deslocamento pedido é 3.' },
        { r: 'abc', pq: 'Essa é a mensagem original, sem cifrar.' },
      ],
      dica: 'A → B → C → D: o A vira D. Faça o mesmo com o B e o C.',
      explica: 'César desloca cada letra: com 3, A→D, B→E, C→F. É fácil de quebrar (só 25 chaves possíveis), por isso hoje usamos AES e RSA.',
    }],
  }),
  S({
    id: 'sg3-hash', andar: 3, tipo: 'armadilha', nome: 'Moedor de Impressões', dano: 1,
    porta: 'Uma máquina que mói qualquer arquivo e cospe um código curto e estranho.',
    intro: 'A máquina gera a "impressão digital" de um arquivo. Ela só para se vocês souberem para que serve.',
    vitoria: 'A máquina para e mostra o mesmo código duas vezes: arquivo íntegro!',
    desafios: [{
      tipo: 'mc', enunciado: 'Uma função de **hash** (como SHA-256) serve principalmente para...',
      opcoes: [
        { t: 'verificar se um arquivo foi alterado (integridade)', ok: true, pq: 'Qualquer mudança no arquivo muda completamente o hash. E não dá para voltar do hash ao arquivo.' },
        { t: 'cifrar e depois decifrar mensagens', pq: 'Hash não tem volta: não se "decifra" um hash. Para sigilo, usa-se criptografia.' },
        { t: 'compactar o arquivo para economizar espaço', pq: 'O hash é curto, mas não guarda o conteúdo: não há como recuperar o arquivo a partir dele.' },
        { t: 'acelerar a internet', pq: 'Hash não tem relação com velocidade de conexão.' },
      ],
      explica: 'Hash = impressão digital de mão única. Usos: conferir downloads, guardar senhas (com salt) e assinatura digital.',
    }],
  }),
  S({
    id: 'sg3-https', andar: 3, tipo: 'bau', nome: 'Baú do Cadeado Verde', dano: 0,
    porta: 'Um cadeado brilha ao lado de uma barra de endereços gigante.',
    intro: 'O baú abre para quem disser o protocolo que deixa a navegação web cifrada.',
    vitoria: 'O cadeado fecha com um clique e o baú se abre!',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual protocolo deixa a **navegação web cifrada** (aparece o cadeado no navegador)?', aceitas: ['HTTPS', 'TLS', 'https/tls'], placeholder: 'sigla',
      comuns: [
        { r: 'http', pq: 'HTTP sem o S trafega em texto aberto: qualquer um no caminho pode ler.' },
        { r: 'ssh', pq: 'SSH é para acesso remoto a servidores pelo terminal, não para páginas web.' },
        { r: 'ftp', pq: 'FTP transfere arquivos, e sem criptografia.' },
        { r: 'vpn', pq: 'VPN cria um túnel cifrado para a rede toda; o cadeado do navegador é de outro protocolo.' },
      ],
      dica: 'É o HTTP com uma letra a mais, de "seguro".',
      explica: 'HTTPS = HTTP sobre TLS. Cifra a conexão; mas lembre: site de golpe também pode ter cadeado.',
    }],
  }),
  S({
    id: 'sg3-guardiao', andar: 3, tipo: 'guardiao', nome: 'Escrivão do Selo Real', dano: 2,
    porta: 'Um escrivão com um selo de cera guarda a escada para o último andar.',
    intro: 'O Escrivão sela cada documento do reino. "O que o meu selo digital garante?", ele pergunta.',
    vitoria: 'O Escrivão carimba a passagem: o último andar está liberado!',
    desafios: [{
      tipo: 'mc', enunciado: 'A **assinatura digital** de um documento garante...',
      opcoes: [
        { t: 'quem é o autor e que o documento não foi alterado depois de assinado', ok: true, pq: 'Autenticidade e integridade (e o autor não pode negar depois: não repúdio).' },
        { t: 'que ninguém consegue ler o documento', pq: 'Assinar não esconde o conteúdo. Para sigilo, é preciso cifrar.' },
        { t: 'que o documento nunca vai expirar', pq: 'Certificados digitais têm validade; a assinatura não faz o documento eterno.' },
        { t: 'que o arquivo ficará menor', pq: 'Assinatura não compacta nada.' },
      ],
      explica: 'Assinatura digital = autenticidade + integridade + não repúdio. Ela usa hash + a chave privada do autor.',
    }],
  }),

  /* ---------------- Andar 4: O Trono das Normas ---------------- */
  S({
    id: 'sg4-lgpd', andar: 4, tipo: 'monstro', nome: 'Juiz dos Dados', dano: 1,
    porta: 'Um tribunal com uma balança cheia de fichas de alunos.',
    intro: 'O Juiz quer saber qual lei brasileira protege os dados pessoais dos alunos. Digam o número da lei.',
    vitoria: 'O Juiz bate o martelo: "Caso encerrado!" e abre a passagem.',
    desafios: [{
      tipo: 'texto', enunciado: 'A **LGPD** (Lei Geral de Proteção de Dados Pessoais) é a **Lei nº**... (só o número)', aceitas: ['13.709', '13709', '13.709/2018', '13709/2018', 'lei 13.709'], placeholder: 'número da lei',
      comuns: [
        { r: '12.965', pq: 'A Lei 12.965/2014 é o Marco Civil da Internet.' },
        { r: '12965', pq: 'A Lei 12.965/2014 é o Marco Civil da Internet.' },
        { r: '12.737', pq: 'A Lei 12.737/2012 (Lei Carolina Dieckmann) trata de crimes informáticos.' },
        { r: '12737', pq: 'A Lei 12.737/2012 (Lei Carolina Dieckmann) trata de crimes informáticos.' },
      ],
      dica: 'É de 2018 e começa com 13.',
      explica: 'LGPD = Lei 13.709/2018. Marco Civil = 12.965/2014. Crimes informáticos = 12.737/2012.',
    }],
  }),
  S({
    id: 'sg4-sensivel', andar: 4, tipo: 'monstro', nome: 'Arquivista Indiscreto', dano: 1,
    porta: 'Gavetas abertas com etiquetas: nome, e-mail, saúde, CNPJ.',
    intro: 'O Arquivista guarda tudo na mesma gaveta. Mostrem qual dado merece proteção especial pela LGPD.',
    vitoria: 'O Arquivista separa a gaveta sensível e a tranca.',
    desafios: [{
      tipo: 'mc', enunciado: 'Pela LGPD, qual destes é um **dado pessoal sensível**?',
      opcoes: [
        { t: 'Um dado de saúde, como um diagnóstico médico', ok: true, pq: 'Saúde, origem racial, religião, opinião política, biometria e vida sexual são dados sensíveis.' },
        { t: 'O nome completo do aluno', pq: 'É dado pessoal (identifica a pessoa), mas não está na lista de sensíveis.' },
        { t: 'O e-mail institucional do aluno', pq: 'É dado pessoal comum, não sensível.' },
        { t: 'O CNPJ da escola', pq: 'CNPJ é de pessoa jurídica: nem é dado pessoal na LGPD.' },
      ],
      explica: 'Dado pessoal identifica alguém. Dado sensível (art. 5º, II) pode gerar discriminação e exige cuidado redobrado.',
    }],
  }),
  S({
    id: 'sg4-iso', andar: 4, tipo: 'armadilha', nome: 'Labirinto das Normas', dano: 1,
    porta: 'Quatro placas com números de normas apontam para quatro corredores.',
    intro: 'Só um corredor leva à norma que certifica um Sistema de Gestão de Segurança da Informação.',
    vitoria: 'Vocês seguem a placa certa e saem do labirinto.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual norma traz os **requisitos para certificar** um Sistema de Gestão de Segurança da Informação (SGSI)?',
      opcoes: [
        { t: 'ISO/IEC 27001', ok: true, pq: 'A 27001 define os requisitos do SGSI e é a norma usada na certificação.' },
        { t: 'ISO/IEC 27002', pq: 'A 27002 é o guia de boas práticas dos controles; ela orienta, mas não é a norma de certificação.' },
        { t: 'ISO 9001', pq: 'A 9001 é de gestão da qualidade.' },
        { t: 'ABNT NBR 14724', pq: 'A 14724 trata da formatação de trabalhos acadêmicos.' },
      ],
      explica: '27001 = requisitos do SGSI (certificável). 27002 = catálogo de controles. 27005 = gestão de riscos.',
    }],
  }),
  S({
    id: 'sg4-fatores', andar: 4, tipo: 'monstro', nome: 'Porteiro dos Três Fatores', dano: 1,
    porta: 'Uma porta com três fechaduras: uma de senha, uma de cartão e uma de digital.',
    intro: 'O Porteiro pergunta: "A impressão digital é qual tipo de fator de autenticação?"',
    vitoria: 'As três fechaduras se abrem em sequência.',
    desafios: [{
      tipo: 'mc', enunciado: 'Na autenticação, a **biometria** (impressão digital, rosto) é um fator do tipo...',
      opcoes: [
        { t: 'algo que você é', ok: true, pq: 'Biometria é uma característica do seu corpo.' },
        { t: 'algo que você sabe', pq: '"Saber" é senha ou PIN.' },
        { t: 'algo que você tem', pq: '"Ter" é o celular com o código, um token ou um cartão.' },
        { t: 'algo que você faz por hábito', pq: 'Não é um dos três fatores clássicos usados em 2FA/MFA.' },
      ],
      explica: 'Fatores: sabe (senha), tem (celular, token), é (biometria). Autenticação forte combina dois tipos diferentes.',
    }],
  }),
  S({
    id: 'sg4-politica', andar: 4, tipo: 'bau', nome: 'Baú da Política', dano: 0,
    porta: 'Um baú com um documento pregado na tampa: "Política de Segurança".',
    intro: 'O baú abre para quem souber o princípio de dar a cada pessoa só o acesso de que ela precisa.',
    vitoria: 'O documento é aprovado e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Dar a cada usuário **apenas as permissões necessárias** para o seu trabalho é o princípio do...',
      opcoes: [
        { t: 'menor privilégio', ok: true, pq: 'Se uma conta é invadida, o estrago fica limitado ao que ela podia fazer.' },
        { t: 'acesso total para agilizar', pq: 'Acesso total para todos multiplica o estrago de qualquer conta invadida.' },
        { t: 'senha compartilhada', pq: 'Senha compartilhada impede saber quem fez o quê.' },
        { t: 'segurança por obscuridade', pq: 'Esconder como algo funciona não substitui controle de acesso.' },
      ],
      explica: 'Menor privilégio: o mínimo de acesso necessário, revisado periodicamente.',
    }],
  }),
  S({
    id: 'sg-chefe-ransomware', andar: 4, tipo: 'chefe', nome: 'O Senhor do Ransomware', dano: 2,
    porta: 'No trono da cidadela, todas as telas mostram uma caveira e um cronômetro: "Pague ou perca tudo".',
    intro: 'O Senhor do Ransomware atacou a secretaria da escola! Respondam ao incidente em três passos para derrotá-lo.',
    vitoria: 'Os dados voltam do backup, a ANPD é avisada e o Senhor do Ransomware perde o trono. A cidadela está segura!',
    desafios: [
      {
        tipo: 'mc', enunciado: '**Passo 1.** Um computador da secretaria mostra a tela de resgate e os arquivos estão cifrados. Qual a **primeira ação**?',
        opcoes: [
          { t: 'Isolar o computador da rede (tirar o cabo e o Wi‑Fi)', ok: true, pq: 'Isolar impede que o ransomware se espalhe para outras máquinas e para os backups em rede.' },
          { t: 'Pagar o resgate imediatamente', pq: 'Pagar não garante a devolução e financia o crime. Primeiro contenha o ataque.' },
          { t: 'Desinstalar o antivírus', pq: 'Isso só deixa o computador mais exposto.' },
          { t: 'Continuar usando normalmente e ver o que acontece', pq: 'Cada minuto conectado é chance de o ataque se espalhar.' },
        ],
        explica: 'Resposta a incidente: conter (isolar) → erradicar → recuperar (backup) → aprender com o incidente.',
      },
      {
        tipo: 'mc', enunciado: '**Passo 2.** O backup está fora da rede (regra 3-2-1). O que fazer com o pedido de resgate?',
        opcoes: [
          { t: 'Não pagar: limpar ou reinstalar as máquinas e restaurar o backup', ok: true, pq: 'Com backup íntegro, a recuperação não depende do criminoso.' },
          { t: 'Pagar metade para negociar', pq: 'Qualquer pagamento financia novos ataques e não garante nada.' },
          { t: 'Restaurar o backup sem limpar a máquina', pq: 'Se o malware continua lá, ele cifra o backup restaurado de novo.' },
          { t: 'Formatar o servidor de backup também', pq: 'O backup é justamente o que salva a escola: preserve-o.' },
        ],
        explica: 'Erradicar antes de restaurar. O backup offline é o que torna o resgate desnecessário.',
      },
      {
        tipo: 'texto', enunciado: '**Passo 3.** Havia dados pessoais de alunos nos arquivos. Pela LGPD, a escola deve comunicar o incidente aos titulares e a qual autoridade? (sigla)',
        aceitas: ['ANPD', 'autoridade nacional de protecao de dados'], placeholder: 'sigla',
        comuns: [
          { r: 'procon', pq: 'O PROCON trata de relações de consumo. Incidentes com dados pessoais vão à autoridade de proteção de dados.' },
          { r: 'pf', pq: 'A polícia pode ser acionada pelo crime, mas a comunicação exigida pela LGPD vai à autoridade de proteção de dados.' },
          { r: 'anatel', pq: 'A ANATEL regula as telecomunicações, não a proteção de dados.' },
          { r: 'lgpd', pq: 'LGPD é a lei. A pergunta é a autoridade que fiscaliza a lei.' },
        ],
        dica: 'Autoridade Nacional de Proteção de Dados.',
        explica: 'LGPD, art. 48: o controlador comunica à ANPD e aos titulares o incidente que possa causar risco ou dano relevante.',
      },
    ],
  }),
];

export const ANDARES_SEG: Andar[] = [
  {
    n: 1, nome: 'Os Portões da Tríade', assunto: 'Confidencialidade, integridade, disponibilidade, riscos e backup',
    intro: 'Os portões da Cidadela da Segurança se fecham. Três torres guardam a entrada: Confidencialidade, Integridade e Disponibilidade.',
    salas: ['sg1-ddos', 'sg1-notas', 'sg1-admin', 'sg1-cid', 'sg1-engenharia'], guardiao: 'sg1-guardiao',
  },
  {
    n: 2, nome: 'A Muralha do Malware', assunto: 'Ransomware, trojan, worm, keylogger, phishing e firewall',
    intro: 'Pragas digitais rastejam pelos muros. Na Muralha do Malware, conhecer o inimigo é metade da defesa.',
    salas: ['sg2-ransomware', 'sg2-trojan', 'sg2-phishing', 'sg2-worm', 'sg2-keylogger'], guardiao: 'sg2-guardiao',
  },
  {
    n: 3, nome: 'A Biblioteca Criptográfica', assunto: 'Criptografia simétrica e assimétrica, hash, HTTPS e assinatura digital',
    intro: 'Pergaminhos cifrados enchem as estantes. Na Biblioteca Criptográfica, só lê quem tem a chave certa.',
    salas: ['sg3-simetrica', 'sg3-assimetrica', 'sg3-cesar', 'sg3-hash', 'sg3-https'], guardiao: 'sg3-guardiao',
  },
  {
    n: 4, nome: 'O Trono das Normas', assunto: 'LGPD, ISO 27001, autenticação e resposta a incidentes',
    intro: 'No alto da cidadela ficam as leis e as normas. E, no trono, o Senhor do Ransomware espera.',
    salas: ['sg4-lgpd', 'sg4-sensivel', 'sg4-iso', 'sg4-fatores', 'sg4-politica'], guardiao: 'sg-chefe-ransomware',
  },
];

export const CAMPANHA_SEG: Campanha = {
  id: 'seg',
  titulo: 'A Cidadela da Segurança',
  disciplina: 'Segurança da Informação',
  resumo: 'Da tríade CID à resposta a um ransomware: malware, golpes, criptografia, LGPD e ISO 27001.',
  andares: ANDARES_SEG,
  salas: SALAS_SEG,
  nomesClasses: { guardiao: 'Guardião do Firewall', arcanista: 'Arcanista da Criptografia', batedor: 'Batedor do Pentest', curandeiro: 'Curandeira do Backup' },
  vitoria: 'Vitória! A cidadela está segura.',
};
