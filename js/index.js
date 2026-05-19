import '../css/styles.css';
import { aplicarTemaSalvo } from './ui/layout.js';
import { redirecionarPorPerfil } from './lib/auth.js';
import { mostrarErro } from './lib/alerts.js';

aplicarTemaSalvo();

redirecionarPorPerfil().catch(async (erro) => {
  await mostrarErro('Erro ao carregar sessão', erro);
  window.location.href = './login.html';
});
