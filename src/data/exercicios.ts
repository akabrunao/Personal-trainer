import type { Exercicio } from './tipos'

export const exercicios: Exercicio[] = [
  // Já conhecidos (ficha inicial)
  { id: 'supino-maquina', nome: 'Supino na máquina', grupo: 'peito', articulacoes: ['ombro', 'cotovelo'], incrementoKg: 2.5, prioridade: 3 },
  { id: 'puxada-alta', nome: 'Puxada alta', grupo: 'costas', articulacoes: ['ombro', 'cotovelo'], incrementoKg: 2.5, prioridade: 3 },
  { id: 'remada', nome: 'Remada', grupo: 'costas', articulacoes: ['ombro', 'cotovelo', 'lombar'], incrementoKg: 2.5, prioridade: 3 },
  { id: 'elevacao-lateral', nome: 'Elevação lateral', grupo: 'ombros', articulacoes: ['ombro'], incrementoKg: 1, prioridade: 2 },
  { id: 'leg-press', nome: 'Leg press', grupo: 'quadriceps', articulacoes: ['joelho', 'quadril', 'lombar'], incrementoKg: 2.5, prioridade: 3, tambem: ['gluteos', 'adutores'] },
  { id: 'cadeira-extensora', nome: 'Cadeira extensora', grupo: 'quadriceps', articulacoes: ['joelho'], incrementoKg: 2.5, prioridade: 1 },
  { id: 'mesa-flexora', nome: 'Mesa flexora', grupo: 'posterior', articulacoes: ['joelho'], incrementoKg: 2.5, prioridade: 2 },
  { id: 'cadeira-abdutora', nome: 'Cadeira abdutora', grupo: 'gluteos', articulacoes: ['quadril'], incrementoKg: 2.5, prioridade: 1 },
  { id: 'cadeira-adutora', nome: 'Cadeira adutora', grupo: 'adutores', articulacoes: ['quadril'], incrementoKg: 2.5, prioridade: 1 },

  // A desbloquear
  { id: 'rosca-direta-halteres', nome: 'Rosca direta com halteres', grupo: 'biceps', articulacoes: ['cotovelo', 'punho'], incrementoKg: 1, prioridade: 2 },
  { id: 'triceps-polia', nome: 'Tríceps na polia', grupo: 'triceps', articulacoes: ['cotovelo'], incrementoKg: 2.5, prioridade: 2 },
  { id: 'peck-deck', nome: 'Peck deck (voador)', grupo: 'peito', articulacoes: ['ombro'], incrementoKg: 2.5, prioridade: 1 },
  { id: 'desenvolvimento-maquina', nome: 'Desenvolvimento na máquina', grupo: 'ombros', articulacoes: ['ombro', 'cotovelo'], incrementoKg: 2.5, prioridade: 3 },
  { id: 'panturrilha-em-pe', nome: 'Panturrilha em pé', grupo: 'panturrilha', articulacoes: ['tornozelo'], incrementoKg: 2.5, prioridade: 1 },
  { id: 'abdominal-maquina', nome: 'Abdominal na máquina', grupo: 'abdomen', articulacoes: ['lombar'], incrementoKg: 2.5, prioridade: 1 },
  { id: 'supino-inclinado-halteres', nome: 'Supino inclinado com halteres', grupo: 'peito', articulacoes: ['ombro', 'cotovelo', 'punho'], incrementoKg: 1, prioridade: 3 },
  { id: 'remada-unilateral', nome: 'Remada unilateral com halter', grupo: 'costas', articulacoes: ['ombro', 'cotovelo', 'lombar'], incrementoKg: 1, prioridade: 3 },
  { id: 'agachamento-goblet', nome: 'Agachamento goblet', grupo: 'quadriceps', articulacoes: ['joelho', 'quadril', 'lombar'], incrementoKg: 2, prioridade: 3, tambem: ['gluteos', 'adutores'] },
  { id: 'stiff-halteres', nome: 'Stiff com halteres', grupo: 'posterior', articulacoes: ['quadril', 'lombar'], incrementoKg: 2, prioridade: 3, tambem: ['gluteos'] },
]
