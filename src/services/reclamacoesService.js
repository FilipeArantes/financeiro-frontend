import api from './api'

const extrairLista = (resposta) => {
  const body = resposta?.data
  const paginator = body?.data ?? body
  return Array.isArray(paginator) ? paginator : (paginator?.data ?? [])
}

export const listarMinhasReclamacoes = async () => {
  const resposta = await api.get('/complaints')
  return extrairLista(resposta)
}

export const listarTodasReclamacoes = async () => {
  const resposta = await api.get('/admin/complaints')
  return extrairLista(resposta)
}

export const criarReclamacao = async (reclamacao) => {
  const { data } = await api.post('/complaints', reclamacao)
  return data
}

export const resolverReclamacao = async (id) => {
  const { data } = await api.post(`/admin/complaints/${id}/resolve`)
  return data
}
