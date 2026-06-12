import api from './api'

export const listarUsuarios = async () => {
  const { data } = await api.get('/users')
  console.log('usuarios', data.data.data)
  return data.data
}
