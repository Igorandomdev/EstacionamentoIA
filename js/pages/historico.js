import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { mostrarErro } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';

let paginaAtual = 1;
const tamanhoPagina = 10;

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  document.getElementById('filtros-historico').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    paginaAtual = 1;
    await carregarHistorico();
  });
  document.getElementById('pagina-anterior').addEventListener('click', () => mudarPagina(-1));
  document.getElementById('proxima-pagina').addEventListener('click', () => mudarPagina(1));
  await carregarHistorico();
}

async function carregarHistorico() {
  const inicio = (paginaAtual - 1) * tamanhoPagina;
  const fim = inicio + tamanhoPagina - 1;
  const placa = document.getElementById('filtro-placa').value.trim().toUpperCase();
  const dataInicio = document.getElementById('filtro-inicio').value;
  const dataFim = document.getElementById('filtro-fim').value;
  const status = document.getElementById('filtro-status').value;

  try {
    const selecao = placa
      ? 'id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos!inner(placa, clientes(nome))'
      : 'id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos(placa, clientes(nome))';

    let query = supabase
      .from('movimentacoes')
      .select(selecao, { count: 'exact' })
      .order('data_hora_entrada', { ascending: false })
      .range(inicio, fim);

    if (status) query = query.eq('status', status);
    if (dataInicio) query = query.gte('data_hora_entrada', `${dataInicio}T00:00:00`);
    if (dataFim) query = query.lte('data_hora_entrada', `${dataFim}T23:59:59`);
    if (placa) query = query.ilike('veiculos.placa', `%${placa}%`);

    const { data, error, count } = await query;
    if (error) throw error;

    renderizarTabela(data || []);
    renderizarPaginacao(count || 0);
  } catch (erro) {
    await mostrarErro('Erro ao carregar histórico', erro);
  }
}

function renderizarTabela(registros) {
  const tbody = document.getElementById('tabela-historico');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center" colspan="6">Não há movimentações para os filtros informados.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
      <td class="table-cell font-semibold">${item.veiculos?.placa || '-'}</td>
      <td class="table-cell">${item.veiculos?.clientes?.nome || 'Avulso'}</td>
      <td class="table-cell">${formatarData(item.data_hora_entrada)}</td>
      <td class="table-cell">${formatarData(item.data_hora_saida)}</td>
      <td class="table-cell">${formatarMoeda(item.valor_cobrado)}</td>
      <td class="table-cell">${item.status === 'aberta' ? 'Aberta' : 'Encerrada'}</td>
    </tr>
  `).join('');
}

function renderizarPaginacao(total) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
  document.getElementById('info-pagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.getElementById('pagina-anterior').disabled = paginaAtual <= 1;
  document.getElementById('proxima-pagina').disabled = paginaAtual >= totalPaginas;
}

async function mudarPagina(direcao) {
  paginaAtual += direcao;
  if (paginaAtual < 1) paginaAtual = 1;
  await carregarHistorico();
}

function formatarData(valor) {
  return valor ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(valor)) : '-';
}

function formatarMoeda(valor) {
  return valor == null ? '-' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}
