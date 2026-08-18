const HINTS = {
  1: [
    'Olhe além do assunto. Remetentes e URLs mentem com frequência.',
    'Compare o domínio real com o nome da empresa. Um caractere fora já é sinal.',
    'A mensagem da “Nexora Payroll” usa um domínio estranho e pressiona prazo. Marque essa.',
  ],
  2: [
    'As pistas do mural não são decoração. Conte padrões.',
    'Três números aparecem nas anotações do analista. Ordem importa.',
    'O código é 4-1-9-2. Relógio, porta, câmera e o ID do setor.',
  ],
  3: [
    'É uma cifra de César. Letras andam no alfabeto.',
    'A chave está no log: SHIFT=3.',
    'Desloque 3 letras para trás. HELLO vira EBIIL… faça o inverso na mensagem.',
  ],
  4: [
    'Nem todo log é verdadeiro. Compare timestamps com o crachá.',
    'O dispositivo “LAB-K7” só existe no relatório falso.',
    'Rhea Voss acessou às 02:14 pelo terminal SEC-04. Essa é a linha real.',
  ],
  5: [
    'Comece pelo isolador de rede. Sem isso o núcleo recusa handshake.',
    'Use o terminal: help, scan, isolate, patch, core.',
    'A sequência é isolate → patch firewall → auth NOVA-7 → restore.',
  ],
}

const LOCAL = [
  { q: /dica|ajuda|travad|hint/i, a: 'Posso te orientar em camadas. Peça uma dica da fase atual — eu não vou entregar tudo de uma vez.' },
  { q: /phishing|e-?mail|mensagem/i, a: 'Phishing explora urgência e confiança. Sempre cheque o domínio, não só o nome exibido.' },
  { q: /senha|password|cofre/i, a: 'Senhas e códigos não devem ficar em post-its… mas investigadores deixam rastros. Procure padrões no ambiente.' },
  { q: /cifra|cripto|césar|cesar/i, a: 'Substituição simples desloca o alfabeto. A chave costuma estar escondida num log técnico.' },
  { q: /quem|rhea|acesso/i, a: 'Cruze identidade, horário e dispositivo. Uma pista isolada mente; três alinhadas quase nunca.' },
  { q: /nova|quem é você/i, a: 'Sou a NOVA — núcleo de orientação virtual do recinto. Também estou isolada. Preciso que você me restaure.' },
  { q: /oi|olá|ola|hey/i, a: 'Online. O recinto ainda está em lockdown. Foco: investigar, não pânico.' },
]

export function novaReply(text, phase) {
  const t = text.trim()
  for (const row of LOCAL) if (row.q.test(t)) return row.a
  if (!t) return 'Canal aberto. Fale ou peça uma dica.'
  return phase
    ? `Registrei: “${t}”. Continua analisando a fase ${phase}. Se travar, peça uma dica progressiva.`
    : `Entendi. Use o mapa para escolher o próximo setor.`
}

export function hintFor(phase, index) {
  const list = HINTS[phase] || HINTS[1]
  return list[Math.min(index, list.length - 1)]
}

export function hintCount(phase) {
  return (HINTS[phase] || HINTS[1]).length
}
