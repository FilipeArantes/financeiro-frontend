import { useEffect, useState } from 'react'
import { Plus, X, Briefcase } from 'lucide-react'
import { listarUsuarios, criarUsuario } from '../services/usuariosService'

const PERFIL_LABEL = {
  admin: 'Financeiro',
  financeiro: 'Financeiro',
  funcionario: 'Funcionário',
}

const PERFIL_ESTILO = {
  admin: 'bg-purple-100 text-purple-700',
  financeiro: 'bg-purple-100 text-purple-700',
  funcionario: 'bg-gray-100 text-gray-600',
}

const PerfilBadge = ({ perfil }) => {
  const chave = (perfil || '').toLowerCase()
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${
        PERFIL_ESTILO[chave] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {PERFIL_LABEL[chave] || perfil || '-'}
    </span>
  )
}

const Avatar = ({ nome }) => (
  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-semibold">
    {(nome || '?').charAt(0).toUpperCase()}
  </div>
)

function NovoUsuarioModal({ aberto, onFechar, onSalvar }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [login, setLogin] = useState('')
  const [cargo, setCargo] = useState('')
  const [role, setRole] = useState('funcionario')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState(null)

  if (!aberto) return null

  const limparForm = () => {
    setName('')
    setEmail('')
    setLogin('')
    setCargo('')
    setRole('funcionario')
    setErro(null)
  }

  const handleFechar = () => {
    limparForm()
    onFechar()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSalvando(true)
      setErro(null)

      await onSalvar({ name, email, login, cargo, role })

      limparForm()
      onFechar()
    } catch (error) {
      console.error(error)
      const mensagemBackend =
        error?.response?.data?.message ||
        Object.values(error?.response?.data?.errors || {})?.[0]?.[0]
      setErro(mensagemBackend || 'Erro ao salvar usuário. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[800px]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Novo Usuário</h2>
          <button
            onClick={handleFechar}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Completo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Ex: João Silva"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="joao@empresa.com"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Login
              </label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="joao.silva"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cargo
              </label>
              <input
                type="text"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                placeholder="Ex: Analista"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Perfil
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="funcionario">Funcionário</option>
              <option value="admin">Financeiro</option>
            </select>
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <div className="flex justify-start gap-3 pt-2">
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
              {salvando ? 'Salvando...' : 'Salvar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)

  const carregar = async () => {
    try {
      setCarregando(true)
      setErro(null)
      const dados = await listarUsuarios()
      setUsuarios(dados)
    } catch (error) {
      console.error(error)
      setErro('Não foi possível carregar os usuários.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  const adicionarUsuario = async (novo) => {
    await criarUsuario(novo)
    await carregar()
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuários</h1>
          <p className="text-gray-500 text-sm mt-1">
            Gestão de acesso e perfis do sistema
          </p>
        </div>

        <button
          onClick={() => setModalAberto(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Novo Usuário
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Nome
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Login
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Email
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Cargo
              </th>
              <th className="text-left text-sm font-semibold text-gray-600 px-6 py-4">
                Perfil
              </th>
              <th className="text-right text-sm font-semibold text-gray-600 px-6 py-4">
                Ações
              </th>
            </tr>
          </thead>

          <tbody>
            {carregando && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                  Carregando usuários...
                </td>
              </tr>
            )}

            {!carregando && erro && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-red-600">
                  {erro}
                </td>
              </tr>
            )}

            {!carregando && !erro && usuarios.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                  Nenhum usuário encontrado.
                </td>
              </tr>
            )}

            {!carregando &&
              !erro &&
              usuarios.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar nome={u.name} />
                      <span className="text-sm font-medium text-gray-800">
                        {u.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {u.login || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <Briefcase size={14} className="text-gray-400" />
                      {u.cargo || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <PerfilBadge perfil={u.role} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <NovoUsuarioModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvar={adicionarUsuario}
      />
    </div>
  )
}
