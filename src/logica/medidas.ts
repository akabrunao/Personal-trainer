import { dia } from './liberacao'

export interface Medida {
  /** Dia no calendário: medir de novo no mesmo dia substitui. */
  dia: number
  data: number
  peso: number
  gordura?: number
}

/**
 * A bioimpedância oscila com água, comida e treino. Duas semanas dão tempo de
 * aparecer uma mudança de verdade sem transformar a balança em preocupação diária.
 */
export const INTERVALO_MEDIDA_DIAS = 14

export const LIMITES = { peso: { min: 30, max: 300 }, gordura: { min: 3, max: 70 } }

/** Lê "72,4" ou "72.4". Devolve null se estiver fora do esperado. */
export function lerNumero(texto: string, { min, max }: { min: number; max: number }) {
  const n = Number(texto.trim().replace(',', '.'))
  return texto.trim() && Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : null
}

/** Dias até a próxima medição; 0 quando já está na hora. */
export function diasParaMedir(medidas: Medida[], agora: number) {
  if (!medidas.length) return 0
  const ultima = Math.max(...medidas.map((m) => m.dia))
  return Math.max(0, ultima + INTERVALO_MEDIDA_DIAS - dia(agora))
}
