import { useEffect, useState } from 'react'
import { Clock, X } from 'lucide-react'
import { listarMeusPagamentos } from '../services/pagamentosService'

const formatarMoeda = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })

const formatarData = (valor) => {
  if (!valor) return ''
  if (valor.includes('/')) return valor
  const [ano, mes, dia] = valor.split('T')[0].split(' ')[0].split('-')
  return `${dia}/${mes}/${ano}`
}

const STATUS_LABEL = {
  pago: 'Pago',
  cancelado: 'Cancelado',
}

const STATUS_ESTILO = {
  pago: 'bg-green-100 text-green-700',
  cancelado: 'bg-red-100 text-red-700',
}

const StatusBadge = ({ status }) => {
  const chave = (status || '').toLowerCase()
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${
        STATUS_ESTILO[chave] || 'bg-yellow-100 text-yellow-700'
      }`}
    >
      {STATUS_LABEL[chave] || 'Pendente'}
    </span>
  )
}

function DetalhesPagamentoModal({ pagamento, onFechar }) {
  if (!pagamento) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[500px]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            Detalhes do Pagamento
          </h2>
          <button
            onClick={onFechar}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Data de Pagamento</span>
            <span className="text-sm font-medium text-gray-800">
              {formatarData(pagamento.payment_date)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Valor</span>
            <span className="text-sm font-medium text-gray-800">
              {formatarMoeda(pagamento.value)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Status</span>
            <StatusBadge status={pagamento.status} />
          </div>

          <div>
            <span className="text-sm text-gray-500 block mb-1">Descrição</span>
            <p className="text-sm text-gray-800 bg-gray-50 rounded-lg p-3">
              {pagamento.description || 'Sem descrição.'}
            </p>
          </div>
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-gray-100">
          <button
            onClick={onFechar}
            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-colors shadow-sm"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Pagamentos() {
  const [pagamentos, setPagamentos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [detalhe, setDetalhe] = useState(null)

  useEffect(() => {
    const carregar = async () => {
      try {
        setCarregando(true)
        setErro(null)
        const dados = await listarMeusPagamentos()
        setPagamentos(dados)
      } catch (error) {
        console.error(error)
        setErro('Não foi possível carregar os pagamentos.')
      } finally {
        setCarregando(false)
      }
    }

    carregar()
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Meus Pagamentos</h1>
        <p className="text-gray-500 text-sm mt-1">
          Histórico de pagamentos recebidos
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Data de Pagamento
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Valor
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Status
              </th>
              <th className="text-right text-sm font-semibold text-gray-600 px-6 py-4">
                Ações
              </th>
            </tr>
          </thead>

          <tbody>
            {carregando && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                  Carregando pagamentos...
                </td>
              </tr>
            )}

            {!carregando && erro && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-red-600">
                  {erro}
                </td>
              </tr>
            )}

            {!carregando && !erro && pagamentos.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                  Nenhum pagamento encontrado.
                </td>
              </tr>
            )}

            {!carregando &&
              !erro &&
              pagamentos?.map((pagamento) => (
                <tr
                  key={pagamento.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock size={16} className="text-gray-400" />
                      <span className="text-sm">{formatarData(pagamento.payment_date)}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {formatarMoeda(pagamento.value)}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={pagamento.status} />
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setDetalhe(pagamento)}
                      className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                    >
                      Detalhes
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <DetalhesPagamentoModal
        pagamento={detalhe}
        onFechar={() => setDetalhe(null)}
      />
    </div>
  )
}
