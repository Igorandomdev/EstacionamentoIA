import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { confirmarAcao, mostrarAviso, mostrarErro, toastSucesso } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';
import { heroicon } from '../ui/icons.js';

let paginaAtual = 1;
const tamanhoPagina = 10;

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  document.getElementById('form-veiculo').addEventListener('submit', salvarVeiculo);
  document.getElementById('veiculo-marca').addEventListener('change', carregarModelos);
  document.getElementById('pagina-anterior').addEventListener('click', () => mudarPagina(-1));
  document.getElementById('proxima-pagina').addEventListener('click', () => mudarPagina(1));
  await carregarOpcoes();
  await carregarVeiculos();
}

async function carregarOpcoes() {
  const [clientes, marcas] = await Promise.all([
    supabase.from('clientes').select('id, nome').eq('ativo', true).order('nome'),
    supabase.from('marcas').select('id, nome').order('nome'),
  ]);
  if (clientes.error) return mostrarErro('Erro ao carregar clientes', clientes.error);
  if (marcas.error) return mostrarErro('Erro ao carregar marcas', marcas.error);
  document.getElementById('veiculo-cliente').innerHTML = '<option value="">Avulso</option>' + clientes.data.map((cliente) => `<option value="${cliente.id}">${cliente.nome}</option>`).join('');
  document.getElementById('veiculo-marca').innerHTML = '<option value="">Selecione</option>' + marcas.data.map((marca) => `<option value="${marca.id}">${marca.nome}</option>`).join('');
}

async function carregarModelos() {
  const marcaId = document.getElementById('veiculo-marca').value;
  if (!marcaId) {
    document.getElementById('veiculo-modelo').innerHTML = '<option value="">Selecione uma marca</option>';
    return;
  }
  const { data, error } = await supabase.from('modelos').select('id, nome').eq('marca_id', marcaId).order('nome');
  if (error) return mostrarErro('Erro ao carregar modelos', error);
  document.getElementById('veiculo-modelo').innerHTML = '<option value="">Selecione</option>' + data.map((modelo) => `<option value="${modelo.id}">${modelo.nome}</option>`).join('');
}

async function salvarVeiculo(evento) {
  evento.preventDefault();
  const id = document.getElementById('veiculo-id').value;
  const dados = {
    placa: document.getElementById('veiculo-placa').value.trim().toUpperCase(),
    cliente_id: document.getElementById('veiculo-cliente').value || null,
    marca_id: document.getElementById('veiculo-marca').value,
    modelo_id: document.getElementById('veiculo-modelo').value,
    cor: document.getElementById('veiculo-cor').value.trim(),
    tipo_cliente: document.getElementById('veiculo-tipo').value,
    ativo: true,
  };
  if (!dados.placa || !dados.marca_id || !dados.modelo_id) return mostrarAviso('Campos obrigatórios', 'Informe placa, marca e modelo do veículo.');

  try {
    const resposta = id ? await supabase.from('veiculos').update(dados).eq('id', id) : await supabase.from('veiculos').insert(dados);
    if (resposta.error) throw resposta.error;
    evento.target.reset();
    document.getElementById('veiculo-id').value = '';
    await toastSucesso('Veículo salvo com sucesso.');
    await carregarVeiculos();
  } catch (erro) {
    await mostrarErro('Erro ao salvar veículo', erro);
  }
}

async function carregarVeiculos() {
  const inicio = (paginaAtual - 1) * tamanhoPagina;
  const fim = inicio + tamanhoPagina - 1;
  try {
    const { data, error, count } = await supabase.from('veiculos').select('id, placa, cor, tipo_cliente, ativo, cliente_id, marca_id, modelo_id, clientes(nome), marcas(nome), modelos(nome)', { count: 'exact' }).order('placa').range(inicio, fim);
    if (error) throw error;
    document.getElementById('tabela-veiculos').innerHTML = data.length ? data.map((veiculo) => `
      <tr><td class="table-cell font-semibold">${veiculo.placa}</td><td class="table-cell">${veiculo.marcas?.nome || '-'} ${veiculo.modelos?.nome || ''}</td><td class="table-cell">${veiculo.clientes?.nome || 'Avulso'}</td><td class="table-cell">${veiculo.ativo ? 'Ativo' : 'Inativo'}</td><td class="table-cell flex gap-2"><button class="btn-secondary" data-editar='${JSON.stringify(veiculo)}'>${heroicon('pencil-square')}Editar</button><button class="${veiculo.ativo ? 'btn-danger' : 'btn-primary'}" data-status="${veiculo.id}" data-ativo="${veiculo.ativo}">${heroicon(veiculo.ativo ? 'x-circle' : 'check-circle')}${veiculo.ativo ? 'Inativar' : 'Reativar'}</button></td></tr>
    `).join('') : '<tr><td class="table-cell text-center" colspan="5">Não há veículos cadastrados.</td></tr>';
    document.querySelectorAll('[data-editar]').forEach((botao) => botao.addEventListener('click', () => editar(JSON.parse(botao.dataset.editar))));
    document.querySelectorAll('[data-status]').forEach((botao) => botao.addEventListener('click', () => alterarStatus(botao)));
    paginar(count || 0);
  } catch (erro) {
    await mostrarErro('Erro ao carregar veículos', erro);
  }
}

async function editar(veiculo) {
  document.getElementById('veiculo-id').value = veiculo.id;
  document.getElementById('veiculo-placa').value = veiculo.placa;
  document.getElementById('veiculo-cliente').value = veiculo.cliente_id || '';
  document.getElementById('veiculo-marca').value = veiculo.marca_id;
  await carregarModelos();
  document.getElementById('veiculo-modelo').value = veiculo.modelo_id;
  document.getElementById('veiculo-cor').value = veiculo.cor || '';
  document.getElementById('veiculo-tipo').value = veiculo.tipo_cliente || 'mensalista';
}

async function alterarStatus(botao) {
  const ativo = botao.dataset.ativo === 'true';
  const confirmacao = await confirmarAcao(ativo ? 'Inativar veículo' : 'Reativar veículo', 'Deseja alterar a situação deste veículo?');
  if (!confirmacao.isConfirmed) return;
  const { error } = await supabase.from('veiculos').update({ ativo: !ativo }).eq('id', botao.dataset.status);
  if (error) return mostrarErro('Erro ao alterar veículo', error);
  await toastSucesso('Situação atualizada com sucesso.');
  await carregarVeiculos();
}

async function mudarPagina(direcao) {
  paginaAtual = Math.max(1, paginaAtual + direcao);
  await carregarVeiculos();
}

function paginar(total) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
  document.getElementById('info-pagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.getElementById('pagina-anterior').disabled = paginaAtual <= 1;
  document.getElementById('proxima-pagina').disabled = paginaAtual >= totalPaginas;
}
