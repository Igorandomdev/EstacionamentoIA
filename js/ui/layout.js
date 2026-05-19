import { logout, verificarAutenticacao, getPerfilAtual } from '../lib/auth.js';
import { mostrarErro } from '../lib/alerts.js';
import { renderHeroicons } from './icons.js';

export function aplicarTemaSalvo() {
  const tema = localStorage.getItem('tema') || 'light';
  document.documentElement.classList.toggle('dark', tema === 'dark');
}

export function alternarTema() {
  const escuro = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', escuro);
  localStorage.setItem('tema', escuro ? 'dark' : 'light');
}

export async function iniciarPaginaProtegida() {
  aplicarTemaSalvo();
  renderHeroicons();

  try {
    await verificarAutenticacao();
    const perfil = await getPerfilAtual();
    preencherUsuario(perfil);
  } catch (erro) {
    await mostrarErro('Erro ao verificar autenticação', erro);
    window.location.href = '../login.html';
  }

  document.querySelectorAll('[data-logout]').forEach((botao) => {
    botao.addEventListener('click', logout);
  });

  document.querySelectorAll('[data-theme-toggle]').forEach((botao) => {
    botao.addEventListener('click', () => {
      alternarTema();
      renderHeroicons();
    });
  });
}

function preencherUsuario(perfil) {
  document.querySelectorAll('[data-user-name]').forEach((elemento) => {
    elemento.textContent = perfil?.nome || 'Usuário';
  });

  document.querySelectorAll('[data-user-role]').forEach((elemento) => {
    elemento.textContent = perfil?.tipo_usuario === 'cliente' ? 'Cliente mensalista' : 'Proprietário';
  });
}
