import api from './api'

const extrairLista = (resposta) => {
  const body = resposta?.data
  const paginator = body?.data ?? body
  return Array.isArray(paginator) ? paginator : (paginator?.data ?? [])
}

export const listarUsuarios = async () => {
  const resposta = await api.get('/users')
  return extrairLista(resposta)
}

export const atualizarUsuario = async (id, usuario) => {
  const { data } = await api.put(`/users/${id}`, usuario)
  return data
}
