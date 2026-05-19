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
  document.getElementById('form-cliente').addEventListener('submit', salvarCliente);
  document.getElementById('pagina-anterior').addEventListener('click', () => mudarPagina(-1));
  document.getElementById('proxima-pagina').addEventListener('click', () => mudarPagina(1));
  await carregarClientes();
}

async function salvarCliente(evento) {
  evento.preventDefault();
  const id = document.getElementById('cliente-id').value;
  const dados = {
    nome: document.getElementById('cliente-nome').value.trim(),
    email: document.getElementById('cliente-email').value.trim(),
    telefone: document.getElementById('cliente-telefone').value.trim(),
    ativo: true,
  };
  if (!dados.nome || !dados.email) return mostrarAviso('Campos obrigatórios', 'Informe nome e e-mail do cliente.');

  try {
    const resposta = id ? await supabase.from('clientes').update(dados).eq('id', id) : await supabase.from('clientes').insert(dados);
    if (resposta.error) throw resposta.error;
    evento.target.reset();
    document.getElementById('cliente-id').value = '';
    await toastSucesso('Cliente salvo com sucesso.');
    await carregarClientes();
  } catch (erro) {
    await mostrarErro('Erro ao salvar cliente', erro);
  }
}

async function carregarClientes() {
  const inicio = (paginaAtual - 1) * tamanhoPagina;
  const fim = inicio + tamanhoPagina - 1;
  try {
    const { data, error, count } = await supabase.from('clientes').select('id, nome, email, telefone, ativo', { count: 'exact' }).order('nome').range(inicio, fim);
    if (error) throw error;
    document.getElementById('tabela-clientes').innerHTML = data.length ? data.map((cliente) => `
      <tr><td class="table-cell">${cliente.nome}</td><td class="table-cell">${cliente.email}</td><td class="table-cell">${cliente.ativo ? 'Ativo' : 'Inativo'}</td><td class="table-cell flex gap-2"><button class="btn-secondary" data-editar="${cliente.id}" data-nome="${cliente.nome}" data-email="${cliente.email}" data-telefone="${cliente.telefone || ''}">${heroicon('pencil-square')}Editar</button><button class="${cliente.ativo ? 'btn-danger' : 'btn-primary'}" data-status="${cliente.id}" data-ativo="${cliente.ativo}">${heroicon(cliente.ativo ? 'x-circle' : 'check-circle')}${cliente.ativo ? 'Inativar' : 'Reativar'}</button></td></tr>
    `).join('') : '<tr><td class="table-cell text-center" colspan="4">Não há clientes cadastrados.</td></tr>';
    document.querySelectorAll('[data-editar]').forEach((botao) => botao.addEventListener('click', () => editar(botao)));
    document.querySelectorAll('[data-status]').forEach((botao) => botao.addEventListener('click', () => alterarStatus(botao)));
    paginar(count || 0);
  } catch (erro) {
    await mostrarErro('Erro ao carregar clientes', erro);
  }
}

function editar(botao) {
  document.getElementById('cliente-id').value = botao.dataset.editar;
  document.getElementById('cliente-nome').value = botao.dataset.nome;
  document.getElementById('cliente-email').value = botao.dataset.email;
  document.getElementById('cliente-telefone').value = botao.dataset.telefone;
}

async function alterarStatus(botao) {
  const ativo = botao.dataset.ativo === 'true';
  const confirmacao = await confirmarAcao(ativo ? 'Inativar cliente' : 'Reativar cliente', 'Deseja alterar a situação deste cliente?');
  if (!confirmacao.isConfirmed) return;
  const { error } = await supabase.from('clientes').update({ ativo: !ativo }).eq('id', botao.dataset.status);
  if (error) return mostrarErro('Erro ao alterar cliente', error);
  await toastSucesso('Situação atualizada com sucesso.');
  await carregarClientes();
}

async function mudarPagina(direcao) {
  paginaAtual = Math.max(1, paginaAtual + direcao);
  await carregarClientes();
}

function paginar(total) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
  document.getElementById('info-pagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.getElementById('pagina-anterior').disabled = paginaAtual <= 1;
  document.getElementById('proxima-pagina').disabled = paginaAtual >= totalPaginas;
}
