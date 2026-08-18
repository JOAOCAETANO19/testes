export const ACHIEVEMENTS = [
  { id: 'eagle', name: 'Olho de Águia', desc: 'Encontre todas as pistas de uma fase.' },
  { id: 'speed', name: 'Velocidade Máxima', desc: 'Complete uma fase em menos de 3 minutos.' },
  { id: 'mind', name: 'Mente Analítica', desc: 'Resolva uma fase sem pedir dicas.' },
  { id: 'guardian', name: 'Cyber Guardian', desc: 'Complete a campanha.' },
  { id: 'zero', name: 'Zero Erros', desc: 'Termine uma fase sem errar.' },
  { id: 'first', name: 'Primeiro Contato', desc: 'Converse com a NOVA.' },
  { id: 'vault', name: 'Quebra-Cofre', desc: 'Abra o cofre digital.' },
  { id: 'crypto', name: 'Decifrador', desc: 'Quebre a cifra sem mapa completo.' },
  { id: 'core', name: 'Núcleo Restaurado', desc: 'Recupere o controle do sistema.' },
  { id: 'curious', name: 'Curioso', desc: 'Abra todas as mensagens da Fase 1.' },
]

export function computeRank({ elapsedMs, errors, hints, xp }) {
  let score = 1000 + xp
  score -= errors * 40
  score -= hints * 20
  score -= Math.floor(elapsedMs / 60000) * 8
  if (score >= 1100) return { rank: 'S', label: 'Excelente', score }
  if (score >= 900) return { rank: 'A', label: 'Muito bom', score }
  if (score >= 700) return { rank: 'B', label: 'Bom', score }
  if (score >= 500) return { rank: 'C', label: 'Precisa melhorar', score }
  return { rank: 'D', label: 'Recomece a missão', score }
}
