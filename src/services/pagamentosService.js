import api from './api'

const extrairLista = (resposta) => {
  const body = resposta?.data
  const paginator = body?.data ?? body
  return Array.isArray(paginator) ? paginator : (paginator?.data ?? [])
}

export const listarMeusPagamentos = async () => {
  const resposta = await api.get('/payments')
  return extrairLista(resposta)
}

export const listarPagamentosLancados = async () => {
  const resposta = await api.get('/admin/payments')
  return extrairLista(resposta)
}

export const criarPagamento = async (pagamento) => {
  const { data } = await api.post('/payments', pagamento)
  return data
}

export const retificarPagamento = async (id, pagamento) => {
  const { data } = await api.post(`/payments/${id}/rectify`, pagamento)
  return data
}
