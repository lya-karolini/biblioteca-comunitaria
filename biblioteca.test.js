// biblioteca.test.js
const { validarTitulo, calcularMulta, EmprestimoService } = require('./biblioteca');

describe('Testes de Unidade e Valores de Fronteira (Prazo 14 dias)', () => {
  test('13 dias (dentro do prazo) -> sem multa', () => {
    expect(calcularMulta(13)).toEqual({ diasAtraso: 0, multa: 0, bloqueado: false });
  });

  test('14 dias (fronteira superior válida) -> sem multa', () => {
    expect(calcularMulta(14)).toEqual({ diasAtraso: 0, multa: 0, bloqueado: false });
  });

  test('15 dias (fronteira inferior inválida) -> 1 dia atraso, multa R$ 2,00', () => {
    expect(calcularMulta(15)).toEqual({ diasAtraso: 1, multa: 2, bloqueado: false });
  });

  test('22 dias (8 dias atraso) -> multa R$ 16,00 e leitor bloqueado', () => {
    expect(calcularMulta(22)).toEqual({ diasAtraso: 8, multa: 16, bloqueado: true });
  });

  test('Validação do tamanho do título do livro', () => {
    expect(() => validarTitulo('AB')).toThrow('Título inválido');
    expect(validarTitulo('Engenharia de Software')).toBe(true);
  });
});

describe('Testes de Unidade com Mocks (TDD)', () => {
  test('Deve bloquear empréstimo quando leitor atingir limite de 3 livros', () => {
    const mockBanco = {
      contarEmprestimosAtivos: jest.fn().mockReturnValue(3),
      obterDebitoPendente: jest.fn().mockReturnValue(0)
    };
    const service = new EmprestimoService(mockBanco);

    expect(() => service.realizarEmprestimo({ leitorId: 101, livroId: 50 }))
      .toThrow('Limite máximo de empréstimos atingido.');
  });

  test('Deve bloquear empréstimo quando leitor possuir débito pendente', () => {
    const mockBanco = {
      contarEmprestimosAtivos: jest.fn().mockReturnValue(0),
      obterDebitoPendente: jest.fn().mockReturnValue(4.00)
    };
    const service = new EmprestimoService(mockBanco);

    expect(() => service.realizarEmprestimo({ leitorId: 102, livroId: 77 }))
      .toThrow('Empréstimo bloqueado: leitor possui débito pendente.');
  });
});

describe('Teste de Integração (Módulo Usuários + Módulo Acervo)', () => {
  test('Ao realizar empréstimo, o status do livro no acervo deve mudar para EMPRESTADO', () => {
    const acervo = { 50: 'DISPONIVEL' };
    const repositorioIntegrado = {
      contarEmprestimosAtivos: () => 1,
      obterDebitoPendente: () => 0,
      atualizarStatusLivro: (id, status) => { acervo[id] = status; },
      possuiReservaAtiva: () => false
    };

    const service = new EmprestimoService(repositorioIntegrado);
    service.realizarEmprestimo({ leitorId: 10, livroId: 50 });

    expect(acervo[50]).toBe('EMPRESTADO');
  });
});