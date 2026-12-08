import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent } from 'react'
import type { Articulacao } from '../data/tipos'
import { db, exportarDados, restaurarDados, salvarRestricoes } from '../db'
import { articulacoes, lerBackup, type Backup } from '../logica/backup'
import { Botao, BotaoDiscreto } from './componentes'
import { dataCurta } from './graficos'
import { useInstalacao } from './instalacao'

const bloco = 'rounded-2xl bg-superficie p-4'
const titulo = 'font-titulo text-xl font-bold'

export function Limitacoes({ restricoes }: { restricoes: Articulacao[] }) {
  const alternar = (a: Articulacao) =>
    salvarRestricoes(restricoes.includes(a) ? restricoes.filter((r) => r !== a) : [...restricoes, a])

  return (
    <section className={bloco}>
      <h2 className={titulo}>Dores e limitações</h2>
      <p className="mb-3 text-sm text-apagado">
        Marque onde dói. Os exercícios que usam essa articulação saem da ficha até você desmarcar. Com dor, procure um profissional.
      </p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(articulacoes).map(([id, nome]) => {
          const marcada = restricoes.includes(id as Articulacao)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={marcada}
              onClick={() => alternar(id as Articulacao)}
              className={`min-h-12 rounded-2xl border-2 px-4 font-semibold ${marcada ? 'border-texto bg-texto text-fundo' : 'border-linha text-apagado'}`}
            >
              {nome}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function CopiaDeSeguranca() {
  const ultimo = useLiveQuery(() => db.ajustes.get('ultimoBackup'))
  const [aviso, setAviso] = useState('')
  const [pendente, setPendente] = useState<Backup>()

  async function exportar() {
    const dados = await exportarDados()
    const url = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `treino-backup-${new Date().toLocaleDateString('sv')}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setAviso('Backup salvo na pasta de downloads.')
  }

  async function escolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    const dados = lerBackup(await arquivo.text())
    setPendente(dados ?? undefined)
    setAviso(dados ? '' : 'Este arquivo não é um backup do app. Nada foi alterado.')
  }

  async function restaurar() {
    await restaurarDados(pendente!)
    setPendente(undefined)
    setAviso('Backup restaurado.')
  }

  return (
    <section className={`${bloco} flex flex-col gap-3`}>
      <div>
        <h2 className={titulo}>Backup</h2>
        <p className="text-sm text-apagado">
          Seus dados ficam só neste celular. Exporte de vez em quando e guarde o arquivo no Drive.
          {typeof ultimo?.valor === 'number' ? ` Último: ${dataCurta(ultimo.valor)}.` : ' Nenhum backup ainda.'}
        </p>
      </div>
      {pendente ? (
        <>
          <p>
            Backup de {dataCurta(pendente.exportadoEm)}, com {pendente.sessoes.length} treinos e {pendente.medidas.length} medições. Ele
            vai <b>substituir tudo</b> o que está no app agora.
          </p>
          <Botao onClick={restaurar}>Substituir meus dados</Botao>
          <BotaoDiscreto onClick={() => setPendente(undefined)}>Cancelar</BotaoDiscreto>
        </>
      ) : (
        <>
          <Botao onClick={exportar}>Exportar backup</Botao>
          <label className="grid min-h-12 cursor-pointer place-items-center rounded-2xl bg-linha font-semibold focus-within:outline-2">
            Importar backup
            <input type="file" accept="application/json,.json" className="sr-only" onChange={escolher} />
          </label>
        </>
      )}
      <p role="status" className="text-sm empty:hidden">
        {aviso}
      </p>
    </section>
  )
}

export function Instalar() {
  const { disponivel, instalado, instalar } = useInstalacao()
  if (instalado) return null

  return (
    <section className={`${bloco} flex flex-col gap-3`}>
      <div>
        <h2 className={titulo}>Instalar no celular</h2>
        <p className="text-sm text-apagado">
          {disponivel
            ? 'Fica com ícone próprio e abre em tela cheia.'
            : 'No Chrome, abra o menu de três pontos e toque em "Instalar app" ou "Adicionar à tela inicial".'}
        </p>
      </div>
      {disponivel && <Botao onClick={instalar}>Instalar app</Botao>}
    </section>
  )
}
