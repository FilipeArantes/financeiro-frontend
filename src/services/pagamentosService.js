import api from './api'
export const listarMeusPagamentos = async () => {
  const { data } = await api.get('/payments')
  return Array.isArray(data) ? data : (data.results ?? [])
}

export const listarPagamentosLancados = async () => {
  const { data } = await api.get('/payments')
  return Array.isArray(data) ? data : (data.results ?? [])
}

export const criarPagamento = async (pagamento) => {
  const { data } = await api.post('/payments', pagamento)
  return data
}
