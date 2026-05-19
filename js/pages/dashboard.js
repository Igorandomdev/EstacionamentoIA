import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { mostrarErro } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';
import { heroicon } from '../ui/icons.js';

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  await carregarDashboard();
}

async function carregarDashboard() {
  try {
    const hoje = new Date();
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString();
    const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1).toISOString();

    const [
      patio,
      mensalistas,
      entradasHoje,
      saidasHoje,
      recentes,
    ] = await Promise.all([
      supabase.from('movimentacoes').select('id', { count: 'exact', head: true }).eq('status', 'aberta'),
      supabase.from('clientes').select('id', { count: 'exact', head: true }).eq('ativo', true),
      supabase.from('movimentacoes').select('id', { count: 'exact', head: true }).gte('data_hora_entrada', inicio).lt('data_hora_entrada', fim),
      supabase.from('movimentacoes').select('id', { count: 'exact', head: true }).gte('data_hora_saida', inicio).lt('data_hora_saida', fim),
      supabase.from('movimentacoes').select('id, data_hora_entrada, status, veiculos(placa, clientes(nome))').order('data_hora_entrada', { ascending: false }).limit(5),
    ]);

    [patio, mensalistas, entradasHoje, saidasHoje, recentes].forEach((resposta) => {
      if (resposta.error) throw resposta.error;
    });

    renderizarCards([
      { titulo: 'Veículos no pátio', valor: patio.count || 0, icone: 'truck', cor: 'bg-purple-600' },
      { titulo: 'Mensalistas ativos', valor: mensalistas.count || 0, icone: 'user-group', cor: 'bg-emerald-600' },
      { titulo: 'Entradas hoje', valor: entradasHoje.count || 0, icone: 'plus', cor: 'bg-sky-600' },
      { titulo: 'Saídas hoje', valor: saidasHoje.count || 0, icone: 'check-circle', cor: 'bg-amber-600' },
    ]);
    renderizarRecentes(recentes.data || []);
  } catch (erro) {
    await mostrarErro('Erro ao carregar dashboard', erro);
  }
}

function renderizarCards(cards) {
  document.getElementById('cards-dashboard').innerHTML = cards.map((card) => `
    <article class="card flex items-center gap-4">
      <div class="${card.cor} rounded-lg p-3 text-white">${heroicon(card.icone, 'h-7 w-7')}</div>
      <div>
        <p class="text-sm text-slate-500 dark:text-slate-400">${card.titulo}</p>
        <strong class="text-3xl font-bold">${card.valor}</strong>
      </div>
    </article>
  `).join('');
}

function renderizarRecentes(movimentacoes) {
  const tbody = document.getElementById('movimentacoes-recentes');
  if (!movimentacoes.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center" colspan="4">Não há movimentações recentes.</td></tr>';
    return;
  }

  tbody.innerHTML = movimentacoes.map((item) => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
      <td class="table-cell font-semibold">${item.veiculos?.placa || '-'}</td>
      <td class="table-cell">${item.veiculos?.clientes?.nome || 'Avulso'}</td>
      <td class="table-cell">${formatarData(item.data_hora_entrada)}</td>
      <td class="table-cell">${item.status === 'aberta' ? 'Aberta' : 'Encerrada'}</td>
    </tr>
  `).join('');
}

function formatarData(valor) {
  return valor ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(valor)) : '-';
}
