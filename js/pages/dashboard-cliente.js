import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { getPerfilAtual } from '../lib/auth.js';
import { mostrarErro } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  await carregarAreaCliente();
}

async function carregarAreaCliente() {
  try {
    const perfil = await getPerfilAtual();
    const { data: cliente, error: erroCliente } = await supabase
      .from('clientes')
      .select('id')
      .eq('user_id', perfil.user_id)
      .single();
    if (erroCliente) throw erroCliente;

    const [veiculos, historico] = await Promise.all([
      supabase.from('veiculos').select('id, placa, cor, ativo, marcas(nome), modelos(nome)').eq('cliente_id', cliente.id).order('placa'),
      supabase.from('movimentacoes').select('id, data_hora_entrada, data_hora_saida, status, veiculos!inner(placa, cliente_id)').eq('veiculos.cliente_id', cliente.id).order('data_hora_entrada', { ascending: false }).limit(10),
    ]);

    if (veiculos.error) throw veiculos.error;
    if (historico.error) throw historico.error;

    renderizarVeiculos(veiculos.data || []);
    renderizarHistorico(historico.data || []);
  } catch (erro) {
    await mostrarErro('Erro ao carregar área do cliente', erro);
  }
}

function renderizarVeiculos(veiculos) {
  const tbody = document.getElementById('tabela-veiculos-cliente');
  if (!veiculos.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center" colspan="4">Não há veículos vinculados ao seu cadastro.</td></tr>';
    return;
  }

  tbody.innerHTML = veiculos.map((veiculo) => `
    <tr><td class="table-cell font-semibold">${veiculo.placa}</td><td class="table-cell">${veiculo.marcas?.nome || '-'} ${veiculo.modelos?.nome || ''}</td><td class="table-cell">${veiculo.cor || '-'}</td><td class="table-cell">${veiculo.ativo ? 'Ativo' : 'Inativo'}</td></tr>
  `).join('');
}

function renderizarHistorico(registros) {
  const tbody = document.getElementById('tabela-historico-cliente');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center" colspan="4">Não há movimentações no seu histórico.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr><td class="table-cell font-semibold">${item.veiculos?.placa || '-'}</td><td class="table-cell">${formatarData(item.data_hora_entrada)}</td><td class="table-cell">${formatarData(item.data_hora_saida)}</td><td class="table-cell">${item.status === 'aberta' ? 'Aberta' : 'Encerrada'}</td></tr>
  `).join('');
}

function formatarData(valor) {
  return valor ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(valor)) : '-';
}
