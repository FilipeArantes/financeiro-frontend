export const menuConfig = [
  {
    label: 'Meus Pagamentos',
    path: '/pagamentos',
    roles: ['funcionario', 'admin'],
    icon: 'pagamentos',
  },
  {
    label: 'Pagamentos Lançados',
    path: '/pagamentos-lancados',
    roles: ['admin'],
    icon: 'lancamentos',
  },
  {
    label: 'Usuários',
    path: '/usuarios',
    roles: ['admin'],
    icon: 'usuarios',
  },
  {
    label: 'Reclamações',
    path: '/reclamacoes',
    roles: ['funcionario', 'admin'],
    icon: 'reclamacoes',
  },
]