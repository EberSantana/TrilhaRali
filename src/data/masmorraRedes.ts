/**
 * Campanha 3 do RPGBox: "A Fortaleza da Rede" (Construção de Redes de Computadores).
 * Cabeamento e topologias, equipamentos e camadas, endereçamento IP e serviços, protocolos, comandos e diagnóstico.
 */
import type { Andar, Campanha, Sala } from './masmorra';

const S = (s: Sala) => s;

export const SALAS_REDES: Sala[] = [
  /* ---------------- Andar 1: O Pátio dos Cabos ---------------- */
  S({
    id: 'rd1-crimpador', andar: 1, tipo: 'monstro', nome: 'Crimpador Enferrujado', dano: 1,
    porta: 'Pedaços de cabo azul e conectores RJ45 espalhados pela porta.',
    intro: 'Um alicate de crimpar ganhou vida e morde quem não sabe montar um cabo. "Quantos fios há dentro de mim?", ele range.',
    vitoria: 'O crimpador conta os fios, fica satisfeito e volta para a caixa de ferramentas.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quantos **fios** há dentro de um cabo de **par trançado** (UTP) usado em redes Ethernet?', aceitas: ['8', 'oito'], placeholder: 'um número',
      comuns: [
        { r: '4', pq: '4 é o número de PARES. Cada par tem 2 fios trançados um no outro.' },
        { r: '2', pq: '2 são os fios de um único par. O cabo tem vários pares.' },
        { r: '6', pq: 'Contou errado: o conector RJ45 tem 8 posições, uma para cada fio.' },
      ],
      dica: 'O conector RJ45 tem uma posição para cada fio. Conte os pares e multiplique por 2.',
      explica: 'O cabo UTP tem 4 pares trançados, ou seja, 8 fios, um em cada pino do RJ45.',
    }],
  }),
  S({
    id: 'rd1-estrela', andar: 1, tipo: 'armadilha', nome: 'Sala da Estrela', dano: 1,
    porta: 'Cabos saem de todos os cantos e convergem para o centro da sala.',
    intro: 'No chão, um desenho: vários computadores, todos ligados a um equipamento no meio. "Que topologia é esta?"',
    vitoria: 'A estrela no chão se acende e abre uma passagem.',
    desafios: [{
      tipo: 'mc', enunciado: 'Na topologia em **estrela**, como os computadores estão ligados?',
      opcoes: [
        { t: 'Cada um ligado a um equipamento central (switch)', ok: true, pq: 'É a topologia mais usada em laboratórios: se um cabo falha, só aquele computador cai.' },
        { t: 'Todos num único cabo principal', pq: 'Isso é a topologia em barramento (bus), usada em redes antigas.' },
        { t: 'Cada um ligado ao próximo, formando um círculo', pq: 'Isso é a topologia em anel.' },
        { t: 'Todos ligados a todos', pq: 'Isso é a topologia em malha (mesh), cara e muito redundante.' },
      ],
      explica: 'Estrela = todos ligados a um ponto central; barramento = um cabo só; anel = círculo; malha = todos com todos.',
    }],
  }),
  S({
    id: 'rd1-padrao', andar: 1, tipo: 'monstro', nome: 'Serpente Listrada', dano: 1,
    porta: 'Uma serpente com listras laranja, verde, azul e marrom bloqueia o corredor.',
    intro: 'A Serpente Listrada só deixa passar quem souber o nome do cabo com o mesmo padrão de cores nas duas pontas.',
    vitoria: 'A serpente se enrola num rolo de cabo e dorme.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um cabo crimpado com o padrão **T568B nas duas pontas** é um cabo...',
      opcoes: [
        { t: 'Direto (straight-through), para ligar o PC ao switch', ok: true, pq: 'Mesmo padrão nas duas pontas = cabo direto, o mais usado para ligar computador ao switch.' },
        { t: 'Cruzado (crossover)', pq: 'O cruzado tem T568A numa ponta e T568B na outra.' },
        { t: 'Console (rollover)', pq: 'O cabo console inverte toda a ordem dos fios e serve para configurar equipamentos.' },
        { t: 'Defeituoso: as pontas precisam ser diferentes', pq: 'Pontas iguais são o padrão do cabo direto; não é defeito.' },
      ],
      explica: 'T568B–T568B (ou A–A) = direto; T568A numa ponta e T568B na outra = cruzado.',
    }],
  }),
  S({
    id: 'rd1-distancia', andar: 1, tipo: 'monstro', nome: 'Medidor de Trena', dano: 1,
    porta: 'Uma trena gigante se estica pelo corredor e não acaba nunca.',
    intro: 'O Medidor de Trena quer puxar um cabo de rede até o prédio vizinho. Avisem a ele qual é o limite!',
    vitoria: 'O Medidor recolhe a trena e anota o limite na parede.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **distância máxima**, em **metros**, de um segmento de cabo **par trançado** Ethernet?', aceitas: ['100', '100m', '100 metros', 'cem'], placeholder: 'metros',
      comuns: [
        { r: '1000', pq: '1000 aparece em "1000BASE-T" (gigabit): é a velocidade, em Mb/s, não a distância.' },
        { r: '50', pq: 'Menos do que isso: até 100 m o par trançado funciona bem. Acima, é preciso outro equipamento ou fibra.' },
        { r: '185', pq: '185 m era o limite do antigo cabo coaxial fino (10BASE2), não do par trançado.' },
      ],
      dica: 'É um número redondo de três dígitos.',
      explica: 'O par trançado Ethernet vai até 100 m por segmento (90 m de cabo fixo + cabos de ligação). Para mais, use switch no meio ou fibra.',
    }],
  }),
  S({
    id: 'rd1-fibra', andar: 1, tipo: 'bau', nome: 'Baú de Luz', dano: 0,
    porta: 'Um feixe de luz sai pela fechadura deste baú.',
    intro: 'Dentro do baú, um cabo fino que brilha. A tampa só abre para quem souber a vantagem dele.',
    vitoria: 'A luz se espalha e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é uma **vantagem da fibra óptica** sobre o cabo de cobre?',
      opcoes: [
        { t: 'Não sofre interferência eletromagnética e alcança distâncias muito maiores', ok: true, pq: 'A fibra transmite luz: motores e cabos elétricos não a afetam, e ela vai a quilômetros.' },
        { t: 'É mais barata e mais fácil de emendar', pq: 'Ao contrário: a fibra e a fusão (emenda) costumam ser mais caras e exigem equipamento.' },
        { t: 'Leva energia elétrica para os aparelhos', pq: 'Quem pode levar energia é o cobre (PoE). Fibra é vidro e não conduz eletricidade.' },
        { t: 'Dispensa switches e roteadores', pq: 'A fibra é só o meio físico; os equipamentos continuam necessários.' },
      ],
      explica: 'Fibra: luz, imune a interferência, longas distâncias e alta velocidade. Cobre: mais barato e pode levar energia (PoE).',
    }],
  }),
  S({
    id: 'rd1-guardiao', andar: 1, tipo: 'guardiao', nome: 'Sentinela da LAN', dano: 2,
    porta: 'Uma escada guardada por uma sentinela com um mapa do laboratório no peito.',
    intro: 'A Sentinela aponta para o mapa: computadores de um só laboratório, ligados entre si. "Que tipo de rede sou eu?"',
    vitoria: 'A Sentinela libera a escada para o andar 2!',
    desafios: [{
      tipo: 'texto', enunciado: 'A rede que liga os computadores de **um mesmo laboratório ou prédio** é chamada pela **sigla**...',
      aceitas: ['LAN', 'rede local', 'rede de area local'], placeholder: 'sigla',
      comuns: [
        { r: 'wan', pq: 'WAN é a rede de longa distância, entre cidades e países (como a internet).' },
        { r: 'man', pq: 'MAN é a rede metropolitana, do tamanho de uma cidade.' },
        { r: 'pan', pq: 'PAN é a rede pessoal, de poucos metros (fone Bluetooth e celular).' },
        { r: 'wlan', pq: 'WLAN é a LAN sem fio. A pergunta é sobre a rede local em geral: a sigla base, sem o W.' },
      ],
      dica: 'L de "Local".',
      explica: 'PAN (pessoal) < LAN (local: sala, prédio) < MAN (cidade) < WAN (longa distância).',
    }],
  }),

  /* ---------------- Andar 2: A Torre dos Equipamentos ---------------- */
  S({
    id: 'rd2-switch', andar: 2, tipo: 'monstro', nome: 'Hidra de 24 Portas', dano: 1,
    porta: 'Vinte e quatro luzes verdes piscam no escuro, como olhos.',
    intro: 'A Hidra tem uma cabeça para cada porta. Ela só abaixa as cabeças se vocês disserem como ela decide para onde mandar cada quadro.',
    vitoria: 'As 24 cabeças apagam as luzes ao mesmo tempo e a Hidra dorme.',
    desafios: [{
      tipo: 'mc', enunciado: 'Um **switch** decide para qual porta enviar cada quadro olhando o...',
      opcoes: [
        { t: 'Endereço MAC de destino (camada 2)', ok: true, pq: 'O switch aprende o MAC de quem está em cada porta e manda o quadro só para a porta certa.' },
        { t: 'Endereço IP de destino', pq: 'Quem encaminha pelo IP é o roteador (camada 3). O switch comum trabalha na camada 2.' },
        { t: 'Nome do site', pq: 'Nomes são traduzidos pelo DNS; o switch nem sabe que eles existem.' },
        { t: 'Sorteio entre as portas livres', pq: 'Não há sorteio: o switch usa a tabela de MACs que ele mesmo aprende.' },
      ],
      explica: 'Switch = camada 2, endereço MAC, dentro da mesma rede. Roteador = camada 3, endereço IP, entre redes.',
    }],
  }),
  S({
    id: 'rd2-roteador', andar: 2, tipo: 'monstro', nome: 'Grifo Roteador', dano: 1,
    porta: 'Um grifo vigia duas pontes: uma para a rede da escola, outra para a internet.',
    intro: 'O Grifo leva pacotes de uma rede para outra. "Qual é a minha função?", ele pergunta antes de deixar passar.',
    vitoria: 'O Grifo abre as asas e leva vocês até a próxima ala.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual é a principal função de um **roteador**?',
      opcoes: [
        { t: 'Interligar redes diferentes e escolher o caminho dos pacotes pelo endereço IP', ok: true, pq: 'É o roteador que liga a rede da escola à internet e decide o caminho (rota).' },
        { t: 'Só amplificar o sinal do cabo', pq: 'Isso é o repetidor, que trabalha na camada física.' },
        { t: 'Ligar computadores da mesma sala pela tabela de MACs', pq: 'Isso é o switch.' },
        { t: 'Guardar os arquivos da rede', pq: 'Isso é o servidor de arquivos (ou um NAS).' },
      ],
      explica: 'Roteador: camada 3, liga redes diferentes e escolhe rotas usando o IP de destino.',
    }],
  }),
  S({
    id: 'rd2-osi', andar: 2, tipo: 'monstro', nome: 'Torre das Sete Camadas', dano: 1,
    porta: 'Uma torre empilhada em andares, cada um de uma cor.',
    intro: 'A torre empilha protocolos em camadas. Ela pergunta: "Quantas camadas tem o modelo OSI?"',
    vitoria: 'As camadas se alinham e a torre abre um portão na base.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quantas **camadas** tem o **modelo OSI**?', aceitas: ['7', 'sete'], placeholder: 'um número',
      comuns: [
        { r: '4', pq: '4 são as camadas do modelo TCP/IP (acesso à rede, internet, transporte e aplicação).' },
        { r: '5', pq: '5 é a versão "híbrida" usada em alguns livros. O OSI original tem mais.' },
      ],
      dica: 'Física, enlace, rede, transporte, sessão, apresentação, aplicação: conte.',
      explica: 'OSI tem 7 camadas: física, enlace, rede, transporte, sessão, apresentação e aplicação. O TCP/IP agrupa em 4.',
    }],
  }),
  S({
    id: 'rd2-camada', andar: 2, tipo: 'armadilha', nome: 'Elevador das Camadas', dano: 1,
    porta: 'Um elevador com 7 botões. Só um leva ao andar do IP.',
    intro: 'Apertar o botão errado faz o elevador despencar. Em qual camada do OSI trabalha o protocolo IP?',
    vitoria: 'O elevador para no andar certo e a porta se abre.',
    desafios: [{
      tipo: 'mc', enunciado: 'Em qual **camada do modelo OSI** trabalha o protocolo **IP**?',
      opcoes: [
        { t: 'Camada 3 – Rede', ok: true, pq: 'A camada de rede cuida do endereçamento lógico (IP) e do roteamento.' },
        { t: 'Camada 2 – Enlace', pq: 'Na camada 2 ficam o MAC e o switch.' },
        { t: 'Camada 4 – Transporte', pq: 'Na camada 4 ficam o TCP e o UDP, com as portas.' },
        { t: 'Camada 7 – Aplicação', pq: 'Na camada 7 ficam HTTP, DNS, SMTP: os serviços que o usuário usa.' },
      ],
      explica: 'Camada 2: MAC/switch. Camada 3: IP/roteador. Camada 4: TCP/UDP e portas. Camada 7: HTTP, DNS etc.',
    }],
  }),
  S({
    id: 'rd2-mac', andar: 2, tipo: 'bau', nome: 'Baú da Placa de Rede', dano: 0,
    porta: 'Uma placa de rede gigante serve de tampa para um baú.',
    intro: 'Gravado na placa, um endereço: AA:BB:CC:11:22:33. O baú pede o tamanho desse endereço em bits.',
    vitoria: 'O endereço brilha e o baú se abre!',
    desafios: [{
      tipo: 'texto', enunciado: 'Quantos **bits** tem um endereço **MAC** (ex.: AA:BB:CC:11:22:33)?', aceitas: ['48', 'quarenta e oito'], placeholder: 'um número',
      comuns: [
        { r: '32', pq: '32 bits é o tamanho do endereço IPv4.' },
        { r: '128', pq: '128 bits é o tamanho do endereço IPv6.' },
        { r: '6', pq: '6 é o número de BYTES (pares de dígitos hexadecimais). Cada byte tem 8 bits.' },
        { r: '12', pq: '12 é a quantidade de dígitos hexadecimais. Cada dígito hexa vale 4 bits.' },
      ],
      dica: 'São 6 pares de dígitos hexadecimais; cada par é 1 byte (8 bits).',
      explica: 'MAC = 6 bytes = 48 bits. IPv4 = 32 bits. IPv6 = 128 bits.',
    }],
  }),
  S({
    id: 'rd2-guardiao', andar: 2, tipo: 'guardiao', nome: 'Fada do Sem Fio', dano: 2,
    porta: 'Ondas de rádio fazem o ar vibrar diante desta escada.',
    intro: 'A Fada do Sem Fio liga celulares e notebooks à rede cabeada. "Qual é o meu nome de equipamento?"',
    vitoria: 'O sinal fica cheio e a Fada abre o caminho para o andar 3!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual equipamento liga os dispositivos **sem fio** (Wi‑Fi) à **rede cabeada**?',
      opcoes: [
        { t: 'Ponto de acesso (access point)', ok: true, pq: 'O access point cria a rede Wi‑Fi e a liga, por cabo, ao switch ou roteador.' },
        { t: 'Hub', pq: 'O hub é um concentrador cabeado antigo, que repete tudo para todas as portas.' },
        { t: 'Patch panel', pq: 'O patch panel só organiza as pontas dos cabos no rack; não tem rádio.' },
        { t: 'Modem DSL', pq: 'O modem converte o sinal da operadora; Wi‑Fi é papel do ponto de acesso (às vezes no mesmo aparelho).' },
      ],
      explica: 'Access point = ponte entre o Wi‑Fi e a rede cabeada. Muitos roteadores domésticos já trazem um embutido.',
    }],
  }),

  /* ---------------- Andar 3: O Labirinto do IP ---------------- */
  S({
    id: 'rd3-ipv4', andar: 3, tipo: 'monstro', nome: 'Quatro Octetos', dano: 1,
    porta: 'Quatro números separados por pontos estão entalhados nesta porta.',
    intro: 'Quatro criaturas iguais, cada uma segurando um número de 0 a 255. Juntas, formam um endereço. Quantos bits elas somam?',
    vitoria: 'Os Quatro Octetos se juntam num endereço e abrem passagem.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quantos **bits** tem um endereço **IPv4** (ex.: 192.168.1.10)?', aceitas: ['32', 'trinta e dois'], placeholder: 'um número',
      comuns: [
        { r: '48', pq: '48 bits é o endereço MAC.' },
        { r: '128', pq: '128 bits é o IPv6.' },
        { r: '4', pq: '4 é o número de octetos. Cada octeto tem 8 bits.' },
        { r: '8', pq: '8 bits é o tamanho de UM octeto. O endereço tem 4 octetos.' },
      ],
      dica: '4 octetos, e cada octeto tem 8 bits.',
      explica: 'IPv4 = 4 octetos × 8 bits = 32 bits. Por isso cada número vai de 0 a 255.',
    }],
  }),
  S({
    id: 'rd3-mascara', andar: 3, tipo: 'monstro', nome: 'Mascarado /24', dano: 1,
    porta: 'Uma máscara de teatro pendurada na porta, com o número 24 na testa.',
    intro: 'O Mascarado só tira a máscara para quem a escrever em decimal. "Eu sou /24", ele diz.',
    vitoria: 'O Mascarado tira a máscara: era só um roteador tímido.',
    desafios: [{
      tipo: 'texto', enunciado: 'A rede é **192.168.1.0/24**. Escreva a **máscara de sub-rede** em decimal (com pontos).', aceitas: ['255.255.255.0'], placeholder: '255...',
      comuns: [
        { r: '255.255.0.0', pq: 'Essa é a máscara /16 (16 bits de rede). /24 tem 24 bits de rede: três octetos cheios.' },
        { r: '255.0.0.0', pq: 'Essa é a máscara /8.' },
        { r: '255.255.255.255', pq: 'Essa é /32: um endereço sozinho, sem espaço para hosts.' },
        { r: '24', pq: '24 é a notação curta (CIDR). Escreva em decimal, com os quatro octetos.' },
      ],
      dica: '/24 = 24 bits 1 = três octetos com 8 bits 1 cada (255) e o último com zero.',
      explica: '/24 = 11111111.11111111.11111111.00000000 = 255.255.255.0.',
    }],
  }),
  S({
    id: 'rd3-privado', andar: 3, tipo: 'armadilha', nome: 'Portas Privadas', dano: 1,
    porta: 'Quatro portas, cada uma com um endereço IP gravado.',
    intro: 'Só uma porta leva a uma rede interna. As outras dão para o abismo da internet pública.',
    vitoria: 'A porta privada se abre e as outras somem.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual destes é um endereço IPv4 **privado** (só vale dentro de redes internas)?',
      opcoes: [
        { t: '192.168.0.10', ok: true, pq: 'A faixa 192.168.0.0/16 é privada, como 10.0.0.0/8 e 172.16.0.0 a 172.31.255.255.' },
        { t: '8.8.8.8', pq: '8.8.8.8 é público: é o DNS do Google.' },
        { t: '172.32.0.1', pq: 'Pegadinha: a faixa privada vai de 172.16 a 172.31. O 172.32 já é público.' },
        { t: '200.130.1.1', pq: 'Endereço público, roteado na internet.' },
      ],
      explica: 'Faixas privadas (RFC 1918): 10.0.0.0/8, 172.16.0.0/12 (172.16 a 172.31) e 192.168.0.0/16.',
    }],
  }),
  S({
    id: 'rd3-hosts', andar: 3, tipo: 'monstro', nome: 'Contador de Hosts', dano: 1,
    porta: 'Um ábaco gigante com 256 contas.',
    intro: 'O Contador quer saber quantos computadores cabem numa rede /24. Cuidado: duas contas do ábaco são especiais.',
    vitoria: 'O Contador separa as duas contas especiais e deixa vocês passarem.',
    desafios: [{
      tipo: 'texto', enunciado: 'Quantos **hosts utilizáveis** (endereços para computadores) existem numa rede **/24**?', aceitas: ['254', 'duzentos e cinquenta e quatro'], placeholder: 'um número',
      comuns: [
        { r: '256', pq: '256 é o total de endereços. O primeiro (endereço da rede) e o último (broadcast) não vão para computadores.' },
        { r: '255', pq: 'Faltou tirar mais um: tanto o endereço da rede quanto o de broadcast ficam de fora.' },
        { r: '24', pq: '24 é o número de bits de rede, não de hosts.' },
      ],
      dica: '8 bits para hosts = 2⁸ endereços. Tire o endereço da rede e o de broadcast.',
      explica: '/24 deixa 8 bits para hosts: 2⁸ = 256 endereços, menos rede (.0) e broadcast (.255) = 254.',
    }],
  }),
  S({
    id: 'rd3-dhcp', andar: 3, tipo: 'bau', nome: 'Baú do Distribuidor', dano: 0,
    porta: 'Um baú que joga etiquetas com endereços para todo lado.',
    intro: 'O baú distribui endereços sozinho para quem chega. Digam o nome do serviço que faz isso.',
    vitoria: 'O baú entrega um endereço para vocês e se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual serviço entrega **automaticamente** IP, máscara, gateway e DNS para os computadores da rede?',
      opcoes: [
        { t: 'DHCP', ok: true, pq: 'O servidor DHCP empresta (aluga) um IP e as demais configurações para cada dispositivo.' },
        { t: 'DNS', pq: 'O DNS traduz nomes em IPs; ele não distribui endereços.' },
        { t: 'FTP', pq: 'O FTP transfere arquivos.' },
        { t: 'HTTP', pq: 'O HTTP entrega páginas web.' },
      ],
      explica: 'DHCP = configuração automática de IP. Sem ele, cada máquina precisa de IP fixo configurado à mão.',
    }],
  }),
  S({
    id: 'rd3-guardiao', andar: 3, tipo: 'guardiao', nome: 'Oráculo dos Nomes', dano: 2,
    porta: 'Uma lista telefônica gigante, aberta, guarda a descida para o último andar.',
    intro: 'O Oráculo transforma nomes como www.ifs.edu.br em números. "Qual é o meu serviço?", pergunta.',
    vitoria: 'O Oráculo resolve o nome do último andar e abre a escada!',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual serviço **traduz nomes** (como www.ifs.edu.br) em **endereços IP**?',
      opcoes: [
        { t: 'DNS', ok: true, pq: 'O DNS é a "lista telefônica" da internet: nome → IP.' },
        { t: 'DHCP', pq: 'O DHCP distribui IPs para os computadores da rede.' },
        { t: 'NAT', pq: 'O NAT troca IPs privados pelo público na saída para a internet.' },
        { t: 'ARP', pq: 'O ARP descobre o MAC a partir de um IP, dentro da rede local.' },
      ],
      explica: 'DNS: nome → IP. ARP: IP → MAC. DHCP: entrega IP. NAT: privado ↔ público.',
    }],
  }),

  /* ---------------- Andar 4: O Salão dos Protocolos ---------------- */
  S({
    id: 'rd4-ping', andar: 4, tipo: 'monstro', nome: 'Eco das Cavernas', dano: 1,
    porta: 'Do outro lado, algo repete tudo o que vocês dizem.',
    intro: 'O Eco só responde a quem chamar do jeito certo. Qual comando pergunta "você está aí?" a outro computador?',
    vitoria: 'O Eco responde quatro vezes, sem perda nenhuma, e some.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual **comando** testa se outro computador responde na rede (ex.: ___ 192.168.1.1)?', aceitas: ['ping'], placeholder: 'comando',
      comuns: [
        { r: 'tracert', pq: 'tracert (traceroute no Linux) mostra o caminho até o destino, roteador por roteador.' },
        { r: 'traceroute', pq: 'traceroute mostra o caminho até o destino, roteador por roteador.' },
        { r: 'ipconfig', pq: 'ipconfig mostra a configuração do próprio computador; não testa o outro.' },
        { r: 'nslookup', pq: 'nslookup consulta o DNS.' },
      ],
      dica: 'O nome imita o som do sonar de um submarino.',
      explica: 'ping envia pacotes ICMP de eco e mede se (e em quanto tempo) o destino responde.',
    }],
  }),
  S({
    id: 'rd4-porta', andar: 4, tipo: 'monstro', nome: 'Porteiro das Portas', dano: 1,
    porta: 'Um corredor com 65 535 portas numeradas.',
    intro: 'O Porteiro tem a chave de cada porta. Ele entrega a certa para quem souber a porta padrão do HTTPS.',
    vitoria: 'O Porteiro entrega a chave 443 e abre a passagem.',
    desafios: [{
      tipo: 'texto', enunciado: 'Qual é a **porta padrão** do **HTTPS**?', aceitas: ['443'], placeholder: 'número da porta',
      comuns: [
        { r: '80', pq: '80 é a porta do HTTP, sem criptografia.' },
        { r: '22', pq: '22 é a porta do SSH (acesso remoto seguro).' },
        { r: '8080', pq: '8080 é uma porta alternativa comum para HTTP em testes, não a padrão do HTTPS.' },
        { r: '53', pq: '53 é a porta do DNS.' },
      ],
      dica: 'Começa com 4 e tem três dígitos.',
      explica: 'HTTP 80, HTTPS 443, SSH 22, DNS 53, SMTP 25.',
    }],
  }),
  S({
    id: 'rd4-tcp', andar: 4, tipo: 'armadilha', nome: 'Ponte das Entregas', dano: 1,
    porta: 'Duas pontes: uma rápida e sem corrimão, outra com guardas conferindo cada passo.',
    intro: 'Vocês precisam enviar um arquivo que não pode chegar faltando pedaço. Qual ponte (protocolo) usar?',
    vitoria: 'O arquivo chega inteiro, na ordem certa, do outro lado.',
    desafios: [{
      tipo: 'mc', enunciado: 'Qual protocolo de **transporte** garante que os dados cheguem **completos e em ordem** (com confirmação)?',
      opcoes: [
        { t: 'TCP', ok: true, pq: 'O TCP abre conexão, numera os segmentos, confirma o recebimento e reenvia o que se perdeu.' },
        { t: 'UDP', pq: 'O UDP é rápido, mas não confirma nem reenvia: bom para vídeo ao vivo e jogos.' },
        { t: 'IP', pq: 'O IP é da camada de rede e não garante entrega.' },
        { t: 'ICMP', pq: 'O ICMP leva mensagens de controle (como o ping), não transporta arquivos.' },
      ],
      explica: 'TCP = confiável (confirma, ordena, reenvia). UDP = rápido, sem garantias.',
    }],
  }),
  S({
    id: 'rd4-ipconfig', andar: 4, tipo: 'monstro', nome: 'Espelho da Configuração', dano: 1,
    porta: 'Um espelho reflete não o seu rosto, mas números: IP, máscara, gateway.',
    intro: 'O Espelho mostra a configuração de quem o encara, mas só se chamarem o comando certo do Windows.',
    vitoria: 'O Espelho mostra toda a configuração e racha ao meio.',
    desafios: [{
      tipo: 'texto', enunciado: 'No **Windows**, qual comando mostra o **IP, a máscara e o gateway** do computador?', aceitas: ['ipconfig', 'ipconfig /all'], placeholder: 'comando',
      comuns: [
        { r: 'ifconfig', pq: 'ifconfig é o comando antigo do Linux. No Windows o nome muda uma letra.' },
        { r: 'ip a', pq: 'ip a (ou ip addr) é do Linux moderno. No Windows é outro comando.' },
        { r: 'ping', pq: 'ping testa se outro computador responde; não mostra a sua configuração.' },
      ],
      dica: 'Começa com "ip" e termina com "config".',
      explica: 'Windows: ipconfig (ipconfig /all mostra tudo, inclusive MAC e DNS). Linux: ip a ou ifconfig.',
    }],
  }),
  S({
    id: 'rd4-tracert', andar: 4, tipo: 'bau', nome: 'Baú do Mapa de Saltos', dano: 0,
    porta: 'Um baú com um mapa de pontinhos ligados por linhas tracejadas.',
    intro: 'O mapa mostra cada parada de um pacote até o destino. O baú pergunta: que comando desenha esse mapa?',
    vitoria: 'O mapa se completa e o baú se abre!',
    desafios: [{
      tipo: 'mc', enunciado: 'O que o comando **tracert** (no Linux, **traceroute**) mostra?',
      opcoes: [
        { t: 'Cada roteador (salto) no caminho até o destino', ok: true, pq: 'Ele lista os saltos e o tempo de cada um: ótimo para achar onde a conexão para.' },
        { t: 'A senha do Wi‑Fi', pq: 'Nenhum comando de diagnóstico mostra senhas de rede.' },
        { t: 'A velocidade do plano de internet', pq: 'Isso é teste de velocidade, outra ferramenta.' },
        { t: 'Os arquivos compartilhados na rede', pq: 'Compartilhamentos aparecem no explorador de rede ou com net view.' },
      ],
      explica: 'tracert/traceroute = caminho salto a salto. ping = responde ou não. ipconfig = minha configuração.',
    }],
  }),
  S({
    id: 'rd-chefe-hidra', andar: 4, tipo: 'chefe', nome: 'A Hidra da Rede Caída', dano: 2,
    porta: 'No alto da fortaleza, todas as luzes do rack estão vermelhas. Ninguém consegue acessar nada.',
    intro: 'A Hidra da Rede Caída derrubou o laboratório! Cada cabeça é um defeito. Diagnostiquem os três para salvar a aula.',
    vitoria: 'As luzes do rack ficam verdes. A internet volta e a turma comemora: a Hidra foi derrotada!',
    desafios: [
      {
        tipo: 'mc', enunciado: '**Cabeça 1.** O ipconfig de um PC mostra o IP **169.254.10.5**. O que isso indica?',
        opcoes: [
          { t: 'O PC não conseguiu receber IP do servidor DHCP', ok: true, pq: '169.254.x.x (APIPA) é o endereço que o Windows se dá quando o DHCP não responde. Confira cabo, switch e DHCP.' },
          { t: 'O PC está com um IP público válido', pq: '169.254 não é público nem configurado pelo DHCP: é autoatribuído.' },
          { t: 'O DNS está fora do ar', pq: 'O DNS não distribui IP. O sinal aqui é de falha no DHCP ou no cabo.' },
          { t: 'O PC foi invadido', pq: 'Não há relação: é só o endereço automático de emergência do sistema.' },
        ],
        explica: '169.254.x.x = APIPA: o computador não falou com o DHCP. Verifique o cabo, a porta do switch e o servidor DHCP.',
      },
      {
        tipo: 'mc', enunciado: '**Cabeça 2.** Em outro PC, **ping 8.8.8.8 responde**, mas **ping www.google.com** dá "host não encontrado". O que falhou?',
        opcoes: [
          { t: 'A resolução de nomes (DNS)', ok: true, pq: 'Se o IP responde e o nome não, a conexão está boa e o problema é traduzir nome em IP.' },
          { t: 'O cabo de rede', pq: 'Com o cabo ruim, nem o ping para o IP responderia.' },
          { t: 'O gateway', pq: 'O ping para 8.8.8.8 (fora da rede) passou pelo gateway, então ele está funcionando.' },
          { t: 'A placa de vídeo', pq: 'A placa de vídeo não tem relação com a rede.' },
        ],
        explica: 'IP responde e nome não = DNS. Corrija o servidor DNS (ou teste com nslookup).',
      },
      {
        tipo: 'texto', enunciado: '**Cabeça 3.** O PC 192.168.1.20/24 precisa sair para a internet pelo roteador **192.168.1.1**. Como se chama esse campo na configuração de IP do PC?',
        aceitas: ['gateway', 'gateway padrao', 'default gateway', 'gateway predefinido', 'gateway padrão'], placeholder: 'nome do campo',
        comuns: [
          { r: 'dns', pq: 'O campo DNS indica quem traduz nomes. A saída da rede é outro campo.' },
          { r: 'mascara', pq: 'A máscara diz o tamanho da rede (/24). A saída para outras redes é outro campo.' },
          { r: 'dhcp', pq: 'DHCP é o serviço que entrega a configuração, não o nome do campo da saída.' },
        ],
        dica: 'Em inglês, "portão de saída".',
        explica: 'O gateway padrão é o roteador para onde vai tudo que não é da rede local.',
      },
    ],
  }),
];

export const ANDARES_REDES: Andar[] = [
  {
    n: 1, nome: 'O Pátio dos Cabos', assunto: 'Cabeamento, topologias e tipos de rede',
    intro: 'O portão da Fortaleza da Rede se fecha atrás de vocês. No pátio, quilômetros de cabo: é aqui que toda rede começa.',
    salas: ['rd1-crimpador', 'rd1-estrela', 'rd1-padrao', 'rd1-distancia', 'rd1-fibra'], guardiao: 'rd1-guardiao',
  },
  {
    n: 2, nome: 'A Torre dos Equipamentos', assunto: 'Switch, roteador, access point e modelo OSI',
    intro: 'Racks piscam por todos os lados. Na Torre dos Equipamentos, cada aparelho tem o seu papel e a sua camada.',
    salas: ['rd2-switch', 'rd2-roteador', 'rd2-osi', 'rd2-camada', 'rd2-mac'], guardiao: 'rd2-guardiao',
  },
  {
    n: 3, nome: 'O Labirinto do IP', assunto: 'IPv4, máscara, faixas privadas, DHCP e DNS',
    intro: 'Corredores numerados de 0 a 255 se cruzam sem fim. No Labirinto do IP, quem não entende de endereços se perde.',
    salas: ['rd3-ipv4', 'rd3-mascara', 'rd3-privado', 'rd3-hosts', 'rd3-dhcp'], guardiao: 'rd3-guardiao',
  },
  {
    n: 4, nome: 'O Salão dos Protocolos', assunto: 'Portas, TCP/UDP, comandos e diagnóstico',
    intro: 'No topo da fortaleza fica o Salão dos Protocolos. Lá dentro, a Hidra da Rede Caída derrubou o laboratório.',
    salas: ['rd4-ping', 'rd4-porta', 'rd4-tcp', 'rd4-ipconfig', 'rd4-tracert'], guardiao: 'rd-chefe-hidra',
  },
];

export const CAMPANHA_REDES: Campanha = {
  id: 'redes',
  titulo: 'A Fortaleza da Rede',
  disciplina: 'Construção de Redes de Computadores',
  resumo: 'Do cabo crimpado ao diagnóstico de uma rede caída: topologias, equipamentos, OSI, IP, DHCP, DNS e comandos.',
  andares: ANDARES_REDES,
  salas: SALAS_REDES,
  nomesClasses: { guardiao: 'Guardião do Backbone', arcanista: 'Arcanista dos Protocolos', batedor: 'Batedor de Pacotes', curandeiro: 'Curandeira do Link' },
  vitoria: 'Vitória! A rede voltou ao ar.',
};
