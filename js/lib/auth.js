import { supabase } from './supabase.js';

export async function login(email, senha) {
  return supabase.auth.signInWithPassword({ email, password: senha });
}

export async function logout() {
  const resultado = await supabase.auth.signOut();
  window.location.href = caminhoParaRaiz() + 'login.html';
  return resultado;
}

export async function getUsuarioAtual() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function getPerfilAtual() {
  const usuario = await getUsuarioAtual();
  if (!usuario) return null;

  const { data, error } = await supabase
    .from('perfis')
    .select('id, nome, email, tipo_usuario, user_id')
    .eq('user_id', usuario.id)
    .single();

  if (error) throw error;
  return data;
}

export async function verificarAutenticacao() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;

  if (!data.session) {
    window.location.href = caminhoParaRaiz() + 'login.html';
    return null;
  }

  return data.session;
}

export async function redirecionarPorPerfil() {
  const perfil = await getPerfilAtual();
  if (!perfil) {
    window.location.href = 'login.html';
    return;
  }

  if (perfil.tipo_usuario === 'cliente') {
    window.location.href = 'cliente/dashboard-cliente.html';
    return;
  }

  window.location.href = 'pages/dashboard.html';
}

export function caminhoParaRaiz() {
  return window.location.pathname.includes('/pages/') || window.location.pathname.includes('/cliente/') ? '../' : './';
}
