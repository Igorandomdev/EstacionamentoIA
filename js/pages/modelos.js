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
  document.getElementById('form-modelo').addEventListener('submit', salvarModelo);
  document.getElementById('pagina-anterior').addEventListener('click', () => mudarPagina(-1));
  document.getElementById('proxima-pagina').addEventListener('click', () => mudarPagina(1));
  await carregarMarcas();
  await carregarModelos();
}

async function carregarMarcas() {
  const { data, error } = await supabase.from('marcas').select('id, nome').order('nome');
  if (error) return mostrarErro('Erro ao carregar marcas', error);
  document.getElementById('modelo-marca').innerHTML = '<option value="">Selecione</option>' + data.map((marca) => `<option value="${marca.id}">${marca.nome}</option>`).join('');
}

async function salvarModelo(evento) {
  evento.preventDefault();
  const id = document.getElementById('modelo-id').value;
  const marca_id = document.getElementById('modelo-marca').value;
  const nome = document.getElementById('modelo-nome').value.trim();
  if (!marca_id || !nome) return mostrarAviso('Campos obrigatórios', 'Informe a marca e o nome do modelo.');

  try {
    const resposta = id
      ? await supabase.from('modelos').update({ marca_id, nome }).eq('id', id)
      : await supabase.from('modelos').insert({ marca_id, nome });
    if (resposta.error) throw resposta.error;
    evento.target.reset();
    document.getElementById('modelo-id').value = '';
    await toastSucesso('Modelo salvo com sucesso.');
    await carregarModelos();
  } catch (erro) {
    await mostrarErro('Erro ao salvar modelo', erro);
  }
}

async function carregarModelos() {
  const inicio = (paginaAtual - 1) * tamanhoPagina;
  const fim = inicio + tamanhoPagina - 1;
  try {
    const { data, error, count } = await supabase.from('modelos').select('id, nome, marca_id, marcas(nome)', { count: 'exact' }).order('nome').range(inicio, fim);
    if (error) throw error;
    document.getElementById('tabela-modelos').innerHTML = data.length ? data.map((modelo) => `
      <tr><td class="table-cell">${modelo.nome}</td><td class="table-cell">${modelo.marcas?.nome || '-'}</td><td class="table-cell"><button class="btn-secondary" data-id="${modelo.id}" data-nome="${modelo.nome}" data-marca="${modelo.marca_id}">${heroicon('pencil-square')}Editar</button></td></tr>
    `).join('') : '<tr><td class="table-cell text-center" colspan="3">Não há modelos cadastrados.</td></tr>';
    document.querySelectorAll('[data-id]').forEach((botao) => botao.addEventListener('click', () => editar(botao)));
    paginar(count || 0);
  } catch (erro) {
    await mostrarErro('Erro ao carregar modelos', erro);
  }
}

function editar(botao) {
  document.getElementById('modelo-id').value = botao.dataset.id;
  document.getElementById('modelo-nome').value = botao.dataset.nome;
  document.getElementById('modelo-marca').value = botao.dataset.marca;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.max(1, paginaAtual + direcao);
  await carregarModelos();
}

function paginar(total) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
  document.getElementById('info-pagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.getElementById('pagina-anterior').disabled = paginaAtual <= 1;
  document.getElementById('proxima-pagina').disabled = paginaAtual >= totalPaginas;
}
