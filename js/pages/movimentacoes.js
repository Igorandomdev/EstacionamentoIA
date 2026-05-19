import '../../css/styles.css';
import { supabase } from '../lib/supabase.js';
import { confirmarAcao, mostrarAviso, mostrarErro, toastSucesso } from '../lib/alerts.js';
import { iniciarPaginaProtegida } from '../ui/layout.js';

inicializar();

async function inicializar() {
  await iniciarPaginaProtegida();
  document.getElementById('form-entrada').addEventListener('submit', registrarEntrada);
  document.getElementById('form-saida').addEventListener('submit', registrarSaida);
}

async function registrarEntrada(evento) {
  evento.preventDefault();
  const placa = normalizarPlaca(document.getElementById('placa-entrada').value);

  if (!placa) {
    await mostrarAviso('Placa obrigatória', 'Informe a placa do veículo para registrar a entrada.');
    return;
  }

  try {
    const veiculo = await buscarVeiculoAtivo(placa);
    const aberta = await buscarMovimentacaoAberta(veiculo.id);
    if (aberta) {
      await mostrarAviso('Entrada já registrada', 'Este veículo já possui uma movimentação aberta.');
      return;
    }

    const confirmacao = await confirmarAcao('Confirmar entrada', `Registrar entrada para o veículo ${placa}?`, 'Registrar entrada');
    if (!confirmacao.isConfirmed) return;

    const { error } = await supabase.from('movimentacoes').insert({
      veiculo_id: veiculo.id,
      data_hora_entrada: new Date().toISOString(),
      status: 'aberta',
    });
    if (error) throw error;

    document.getElementById('form-entrada').reset();
    await toastSucesso('Entrada registrada com sucesso.');
  } catch (erro) {
    await mostrarErro('Erro ao registrar entrada', erro);
  }
}

async function registrarSaida(evento) {
  evento.preventDefault();
  const placa = normalizarPlaca(document.getElementById('placa-saida').value);
  const valor = Number(document.getElementById('valor-cobrado').value);

  if (!placa) {
    await mostrarAviso('Placa obrigatória', 'Informe a placa do veículo para registrar a saída.');
    return;
  }

  if (Number.isNaN(valor) || valor < 0) {
    await mostrarAviso('Valor inválido', 'Informe um valor cobrado válido.');
    return;
  }

  try {
    const veiculo = await buscarVeiculoAtivo(placa);
    const aberta = await buscarMovimentacaoAberta(veiculo.id);
    if (!aberta) {
      await mostrarAviso('Sem entrada aberta', 'Este veículo não possui movimentação aberta.');
      return;
    }

    const confirmacao = await confirmarAcao('Confirmar saída', `Encerrar a movimentação do veículo ${placa}?`, 'Registrar saída');
    if (!confirmacao.isConfirmed) return;

    const { error } = await supabase
      .from('movimentacoes')
      .update({
        data_hora_saida: new Date().toISOString(),
        valor_cobrado: valor,
        status: 'encerrada',
      })
      .eq('id', aberta.id);
    if (error) throw error;

    document.getElementById('form-saida').reset();
    await toastSucesso('Saída registrada com sucesso.');
  } catch (erro) {
    await mostrarErro('Erro ao registrar saída', erro);
  }
}

async function buscarVeiculoAtivo(placa) {
  const { data, error } = await supabase
    .from('veiculos')
    .select('id, placa, ativo')
    .eq('placa', placa)
    .eq('ativo', true)
    .single();

  if (error) throw error;
  return data;
}

async function buscarMovimentacaoAberta(veiculoId) {
  const { data, error } = await supabase
    .from('movimentacoes')
    .select('id')
    .eq('veiculo_id', veiculoId)
    .eq('status', 'aberta')
    .maybeSingle();

  if (error) throw error;
  return data;
}

function normalizarPlaca(placa) {
  return placa.trim().toUpperCase().replace(/\s/g, '');
}
