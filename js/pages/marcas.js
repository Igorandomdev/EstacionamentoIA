import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { mostrarAviso, mostrarErro, toastSucesso } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';
import { heroicon } from '../ui/icons.js';

let paginaAtual = 1;
const tamanhoPagina = 10;

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  document.getElementById('form-marca').addEventListener('submit', salvarMarca);
  document.getElementById('pagina-anterior').addEventListener('click', () => mudarPagina(-1));
  document.getElementById('proxima-pagina').addEventListener('click', () => mudarPagina(1));
  await carregarMarcas();
}

async function salvarMarca(evento) {
  evento.preventDefault();
  const id = document.getElementById('marca-id').value;
  const nome = document.getElementById('marca-nome').value.trim();
  if (!nome) return mostrarAviso('Campo obrigatório', 'Informe o nome da marca.');

  try {
    const resposta = id
      ? await supabase.from('marcas').update({ nome }).eq('id', id)
      : await supabase.from('marcas').insert({ nome });
    if (resposta.error) throw resposta.error;
    evento.target.reset();
    document.getElementById('marca-id').value = '';
    await toastSucesso('Marca salva com sucesso.');
    await carregarMarcas();
  } catch (erro) {
    await mostrarErro('Erro ao salvar marca', erro);
  }
}

async function carregarMarcas() {
  const inicio = (paginaAtual - 1) * tamanhoPagina;
  const fim = inicio + tamanhoPagina - 1;
  try {
    const { data, error, count } = await supabase.from('marcas').select('id, nome', { count: 'exact' }).order('nome').range(inicio, fim);
    if (error) throw error;
    document.getElementById('tabela-marcas').innerHTML = data.length ? data.map((marca) => `
      <tr><td class="table-cell">${marca.nome}</td><td class="table-cell"><button class="btn-secondary" data-editar="${marca.id}" data-nome="${marca.nome}">${heroicon('pencil-square')}Editar</button></td></tr>
    `).join('') : '<tr><td class="table-cell text-center" colspan="2">Não há marcas cadastradas.</td></tr>';
    document.querySelectorAll('[data-editar]').forEach((botao) => botao.addEventListener('click', () => editar(botao)));
    paginar(count || 0);
  } catch (erro) {
    await mostrarErro('Erro ao carregar marcas', erro);
  }
}

function editar(botao) {
  document.getElementById('marca-id').value = botao.dataset.editar;
  document.getElementById('marca-nome').value = botao.dataset.nome;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.max(1, paginaAtual + direcao);
  await carregarMarcas();
}

function paginar(total) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
  document.getElementById('info-pagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.getElementById('pagina-anterior').disabled = paginaAtual <= 1;
  document.getElementById('proxima-pagina').disabled = paginaAtual >= totalPaginas;
}
