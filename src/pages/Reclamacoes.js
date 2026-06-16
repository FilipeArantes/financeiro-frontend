import { useCallback, useEffect, useState } from 'react'
import { Plus, X, AlertCircle, CheckCircle } from 'lucide-react'
import {
  listarMinhasReclamacoes,
  listarTodasReclamacoes,
  criarReclamacao,
  resolverReclamacao,
} from '../services/reclamacoesService'
import { listarMeusPagamentos } from '../services/pagamentosService'

const formatarMoeda = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })

const STATUS_LABEL = {
  aberta: 'Aberto',
  resolvida: 'Resolvido',
}

const STATUS_ESTILO = {
  aberta: 'bg-blue-100 text-blue-700',
  resolvida: 'bg-green-100 text-green-700',
}

const StatusBadge = ({ status }) => {
  const chave = (status || '').toLowerCase()
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
        STATUS_ESTILO[chave] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {STATUS_LABEL[chave] || status}
    </span>
  )
}

function NovaReclamacaoModal({ aberto, onFechar, onSalvar }) {
  const [pagamentos, setPagamentos] = useState([])
  const [idPayment, setIdPayment] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    if (!aberto) return
    let cancelado = false
    ;(async () => {
      try {
        const dados = await listarMeusPagamentos()
        if (!cancelado) setPagamentos(dados)
      } catch (error) {
        console.error('Erro ao carregar pagamentos', error)
      }
    })()
    return () => {
      cancelado = true
    }
  }, [aberto])

  if (!aberto) return null

  const limparForm = () => {
    setIdPayment('')
    setTitle('')
    setDescription('')
    setErro(null)
  }

  const handleFechar = () => {
    limparForm()
    onFechar()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!idPayment) {
      setErro('Selecione o pagamento associado.')
      return
    }

    try {
      setSalvando(true)
      setErro(null)

      await onSalvar({
        id_payment: parseInt(idPayment, 10),
        title,
        description,
      })

      limparForm()
      onFechar()
    } catch (error) {
      console.error(error)
      const mensagemBackend =
        error?.response?.data?.message ||
        Object.values(error?.response?.data?.errors || {})?.[0]?.[0]
      setErro(mensagemBackend || 'Erro ao salvar reclamação. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[700px]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Nova Reclamação</h2>
          <button
            onClick={handleFechar}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pagamento Associado
            </label>
            <select
              value={idPayment}
              onChange={(e) => setIdPayment(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Selecione um pagamento</option>
              {pagamentos.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {formatarMoeda(p.value)}
                  {p.description ? ` — ${p.description}` : ''}
                </option>
              ))}
            </select>
            {pagamentos.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">
                Nenhum pagamento disponível para reclamar.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
              placeholder="Ex: Pagamento de novembro não recebido"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              placeholder="Descreva o problema com detalhes"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleFechar}
              disabled={salvando}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-colors shadow-sm disabled:opacity-50"
            >
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ConfirmacaoModal({ titulo, mensagem, onConfirmar, onCancelar, confirmando }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[420px]">
        <div className="px-6 py-5">
          <h2 className="text-lg font-bold text-gray-900 mb-2">{titulo}</h2>
          <p className="text-sm text-gray-600">{mensagem}</p>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancelar}
            disabled={confirmando}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
          >
            Não
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={confirmando}
            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-colors shadow-sm disabled:opacity-50"
          >
            {confirmando ? 'Resolvendo...' : 'Sim, resolver'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Reclamacoes() {
  const role = localStorage.getItem('role')
  const isAdmin = role === 'admin'

  const [reclamacoes, setReclamacoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [reclamacaoResolvendo, setReclamacaoResolvendo] = useState(null)
  const [confirmando, setConfirmando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setCarregando(true)
      setErro(null)
      const dados = isAdmin
        ? await listarTodasReclamacoes()
        : await listarMinhasReclamacoes()
      setReclamacoes(dados)
    } catch (error) {
      console.error(error)
      setErro('Não foi possível carregar as reclamações.')
    } finally {
      setCarregando(false)
    }
  }, [isAdmin])

  useEffect(() => {
    carregar()
  }, [carregar])

  const adicionarReclamacao = async (nova) => {
    await criarReclamacao(nova)
    await carregar()
  }

  const confirmarResolucao = async () => {
    try {
      setConfirmando(true)
      await resolverReclamacao(reclamacaoResolvendo.id)
      setReclamacaoResolvendo(null)
      await carregar()
    } catch (error) {
      console.error(error)
    } finally {
      setConfirmando(false)
    }
  }

  const emAberto = reclamacoes.filter((r) => r.status === 'aberta').length
  const resolvidas = reclamacoes.filter((r) => r.status === 'resolvida').length
  const totalColunas = isAdmin ? 5 : 4

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reclamações</h1>
          <p className="text-gray-500 text-sm mt-1">
            Histórico de problemas e solicitações
          </p>
        </div>

        <button
          onClick={() => setModalAberto(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Nova Reclamação
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-6 flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500">Em Aberto</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{emAberto}</p>
          </div>
          <AlertCircle className="text-blue-500" size={22} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500">Resolvidos</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{resolvidas}</p>
          </div>
          <CheckCircle className="text-green-500" size={22} />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Descrição
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Funcionário
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Pagamento Associado (ID)
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Status
              </th>
              {isAdmin && (
                <th className="text-right text-sm font-semibold text-gray-600 px-6 py-4">
                  Ações
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {carregando && (
              <tr>
                <td colSpan={totalColunas} className="px-6 py-8 text-center text-sm text-gray-500">
                  Carregando reclamações...
                </td>
              </tr>
            )}

            {!carregando && erro && (
              <tr>
                <td colSpan={totalColunas} className="px-6 py-8 text-center text-sm text-red-600">
                  {erro}
                </td>
              </tr>
            )}

            {!carregando && !erro && reclamacoes.length === 0 && (
              <tr>
                <td colSpan={totalColunas} className="px-6 py-8 text-center text-sm text-gray-500">
                  Nenhuma reclamação encontrada.
                </td>
              </tr>
            )}

            {!carregando &&
              !erro &&
              reclamacoes.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                    {r.title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {r.user?.name || `#${r.id_user}`}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    #{r.id_payment}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={r.status} />
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 text-right">
                      {r.status === 'aberta' ? (
                        <button
                          onClick={() => setReclamacaoResolvendo(r)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-colors shadow-sm"
                        >
                          Resolver
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <NovaReclamacaoModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvar={adicionarReclamacao}
      />

      {reclamacaoResolvendo && (
        <ConfirmacaoModal
          titulo="Resolver reclamação"
          mensagem={`Deseja realmente marcar a reclamação "${reclamacaoResolvendo.title}" como resolvida?`}
          onConfirmar={confirmarResolucao}
          onCancelar={() => setReclamacaoResolvendo(null)}
          confirmando={confirmando}
        />
      )}
    </div>
  )
}
