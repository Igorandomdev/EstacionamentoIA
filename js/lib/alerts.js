import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const temaEscuro = () => document.documentElement.classList.contains('dark');

export function toastSucesso(titulo) {
  return Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: titulo,
    showConfirmButton: false,
    timer: 2400,
    timerProgressBar: true,
    background: temaEscuro() ? '#1E293B' : '#FFFFFF',
    color: temaEscuro() ? '#F8FAFC' : '#0F172A',
  });
}

export function mostrarErro(titulo, erro) {
  return Swal.fire({
    icon: 'error',
    title: titulo,
    text: erro?.message || erro || 'Não foi possível concluir a ação.',
    confirmButtonColor: '#a855f7',
    background: temaEscuro() ? '#1E293B' : '#FFFFFF',
    color: temaEscuro() ? '#F8FAFC' : '#0F172A',
  });
}

export function mostrarAviso(titulo, texto) {
  return Swal.fire({
    icon: 'warning',
    title: titulo,
    text: texto,
    confirmButtonColor: '#a855f7',
    background: temaEscuro() ? '#1E293B' : '#FFFFFF',
    color: temaEscuro() ? '#F8FAFC' : '#0F172A',
  });
}

export function confirmarAcao(titulo, texto, confirmButtonText = 'Confirmar') {
  return Swal.fire({
    icon: 'question',
    title: titulo,
    text: texto,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#a855f7',
    cancelButtonColor: '#64748B',
    background: temaEscuro() ? '#1E293B' : '#FFFFFF',
    color: temaEscuro() ? '#F8FAFC' : '#0F172A',
  });
}
