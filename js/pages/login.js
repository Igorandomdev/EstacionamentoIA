import '../../css/styles.css';
import { login, redirecionarPorPerfil } from '../lib/auth.js';
import { mostrarAviso, mostrarErro } from '../lib/alerts.js';
import { aplicarTemaSalvo, alternarTema } from '../ui/layout.js';
import { renderHeroicons } from '../ui/icons.js';

aplicarTemaSalvo();
renderHeroicons();

document.querySelector('[data-theme-toggle]').addEventListener('click', () => {
  alternarTema();
  renderHeroicons();
});

document.getElementById('form-login').addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;

  if (!email || !senha) {
    await mostrarAviso('Dados obrigatórios', 'Informe e-mail e senha para entrar.');
    return;
  }

  try {
    const { error } = await login(email, senha);
    if (error) throw error;
    await redirecionarPorPerfil();
  } catch (erro) {
    await mostrarErro('Erro ao entrar', erro);
  }
});
