// biblioteca.js

function validarTitulo(titulo) {
  if (!titulo || titulo.trim().length < 3 || titulo.trim().length > 100) {
    throw new Error('Título inválido: deve ter entre 3 e 100 caracteres.');
  }
  return true;
}

function calcularMulta(diasEmprestimo) {
  const PRAZO_MAXIMO = 14;
  const VALOR_DIA = 2.0;

  if (diasEmprestimo <= PRAZO_MAXIMO) {
    return { diasAtraso: 0, multa: 0, bloqueado: false };
  }

  const diasAtraso = diasEmprestimo - PRAZO_MAXIMO;
  return {
    diasAtraso,
    multa: diasAtraso * VALOR_DIA,
    bloqueado: diasAtraso > 7 // Regra 3: atraso > 7 dias bloqueia leitor
  };
}

class EmprestimoService {
  constructor(repositorio) {
    this.repositorio = repositorio;
  }

  realizarEmprestimo({ leitorId, livroId }) {
    if (this.repositorio.obterDebitoPendente(leitorId) > 0) {
      throw new Error('Empréstimo bloqueado: leitor possui débito pendente.');
    }
    if (this.repositorio.contarEmprestimosAtivos(leitorId) >= 3) {
      throw new Error('Limite máximo de empréstimos atingido.');
    }
    this.repositorio.atualizarStatusLivro(livroId, 'EMPRESTADO');
    return { status: 'SUCESSO', leitorId, livroId };
  }

  renovarEmprestimo(livroId) {
    if (this.repositorio.possuiReservaAtiva(livroId)) {
      throw new Error('Renovação negada: o livro possui reserva ativa.');
    }
    return { status: 'RENOVADO', prazoAdicionalDias: 14 };
  }

  reservarLivro(leitorId, livroId) {
    return this.repositorio.registrarReserva(leitorId, livroId);
  }
}

module.exports = { validarTitulo, calcularMulta, EmprestimoService };