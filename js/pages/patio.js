import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { mostrarErro } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';

let paginaAtual = 1;
const tamanhoPagina = 10;

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  document.getElementById('pagina-anterior').addEventListener('click', () => mudarPagina(-1));
  document.getElementById('proxima-pagina').addEventListener('click', () => mudarPagina(1));
  await carregarPatio();
}

async function carregarPatio() {
  const inicio = (paginaAtual - 1) * tamanhoPagina;
  const fim = inicio + tamanhoPagina - 1;

  try {
    const { data, error, count } = await supabase
      .from('movimentacoes')
      .select('id, data_hora_entrada, veiculos(placa, tipo_cliente, marcas(nome), modelos(nome), clientes(nome))', { count: 'exact' })
      .eq('status', 'aberta')
      .order('data_hora_entrada', { ascending: true })
      .range(inicio, fim);

    if (error) throw error;
    renderizarTabela(data || []);
    renderizarPaginacao(count || 0);
  } catch (erro) {
    await mostrarErro('Erro ao carregar pátio', erro);
  }
}

function renderizarTabela(registros) {
  const tbody = document.getElementById('tabela-patio');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center" colspan="5">Não há veículos no pátio.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
      <td class="table-cell font-semibold">${item.veiculos?.placa || '-'}</td>
      <td class="table-cell">${item.veiculos?.marcas?.nome || '-'} ${item.veiculos?.modelos?.nome || ''}</td>
      <td class="table-cell">${item.veiculos?.clientes?.nome || 'Avulso'}</td>
      <td class="table-cell">${item.veiculos?.tipo_cliente === 'mensalista' ? 'Mensalista' : 'Avulso'}</td>
      <td class="table-cell">${formatarData(item.data_hora_entrada)}</td>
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
  await carregarPatio();
}

function formatarData(valor) {
  return valor ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(valor)) : '-';
}
