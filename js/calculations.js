/**
 * MEUSALDO 2.0 - REGRAS DE CÁLCULO E INTEGRIDADE FINANCEIRA
 * Todos os cálculos monetários são realizados em centavos inteiros.
 */

const Calculations = {
  /**
   * Verifica se uma compra no cartão possui parcela em aberto na fatura do mês informado (YYYY-MM)
   */
  compraPertenceFaturaMes(comp, cartao, mesIso) {
    if (!comp || !cartao || !mesIso) return false;
    if (comp.status !== 'ativa') return false;
    if (!comp.dataCompra) return false;

    const [anoCompra, mesCompra, diaCompra] = comp.dataCompra.split('-').map(Number);
    const [anoRef, mesRef] = mesIso.split('-').map(Number);
    if (!anoCompra || !mesCompra || !diaCompra || !anoRef || !mesRef) return false;

    // Se a compra foi feita após o fechamento, a 1ª parcela cai na fatura do mês seguinte
    let anoPrimeira = anoCompra;
    let mesPrimeira = mesCompra;
    if (diaCompra > cartao.diaFechamento) {
      mesPrimeira += 1;
      if (mesPrimeira > 12) {
        mesPrimeira = 1;
        anoPrimeira += 1;
      }
    }

    const mesesDesdePrimeira = (anoRef - anoPrimeira) * 12 + (mesRef - mesPrimeira);
    const parcelaNoMes = mesesDesdePrimeira + 1;

    return parcelaNoMes >= comp.parcelaAtual && parcelaNoMes <= comp.totalParcelas;
  },

  /**
   * Retorna o valor total em aberto da fatura de um cartão específico no mês informado
   */
  calcularFaturaCartaoMes(dados, cartaoId, mesIso) {
    if (!dados || !cartaoId) return 0;
    if (!mesIso) mesIso = dados.config.mesReferencia || Utils.mesAtualIso();

    const cartao = (dados.cartoes || []).find(c => c.id === cartaoId);
    if (!cartao) return 0;

    return (dados.comprasCartao || [])
      .filter(comp => comp.cartaoId === cartaoId && this.compraPertenceFaturaMes(comp, cartao, mesIso))
      .reduce((acum, comp) => acum + (comp.valorParcela || 0), 0);
  },

  /**
   * Retorna a soma de todas as faturas de cartão em aberto no mês informado
   */
  calcularTotalFaturasPendentesMes(dados, mesIso) {
    if (!dados || !dados.cartoes) return 0;
    if (!mesIso) mesIso = dados.config.mesReferencia || Utils.mesAtualIso();

    return dados.cartoes.reduce((acum, c) => {
      return acum + this.calcularFaturaCartaoMes(dados, c.id, mesIso);
    }, 0);
  },

  /**
   * Calcula o Saldo Atual Disponível em dinheiro/conta:
   * (Despesas pagas no Cartão Alimentação não interferem neste saldo)
   */
  calcularSaldoAtual(dados) {
    if (!dados) return 0;

    let saldo = dados.config.saldoInicial || 0;

    const totalReceitas = dados.receitas
      .filter(r => r.status === 'recebida')
      .reduce((acum, r) => acum + (r.valor || 0), 0);

    const totalDespesas = dados.despesas
      .filter(d => d.status === 'paga' && d.formaPagamento !== 'Cartão Alimentação')
      .reduce((acum, d) => acum + (d.valor || 0), 0);

    const totalFaturasPagas = (dados.faturasPagas || [])
      .reduce((acum, f) => acum + (f.valor || 0), 0);

    const totalPagamentosDividas = (dados.pagamentosDividas || [])
      .reduce((acum, p) => acum + (p.valor || 0), 0);

    return saldo + totalReceitas - totalDespesas - totalFaturasPagas - totalPagamentosDividas;
  },

  /**
   * Calcula o Saldo Disponível do Cartão Alimentação (VA/VR)
   */
  calcularSaldoVA(dados) {
    if (!dados) return 0;
    const baseVA = (dados.config && dados.config.saldoVA) ? dados.config.saldoVA : 0;
    const gastosVA = (dados.despesas || [])
      .filter(d => d.status === 'paga' && d.formaPagamento === 'Cartão Alimentação')
      .reduce((acum, d) => acum + (d.valor || 0), 0);

    return baseVA - gastosVA;
  },

  /**
   * Retorna o total de receitas recebidas no mês de referência
   */
  calcularReceitasMes(dados, mesIso) {
    if (!dados) return 0;
    if (!mesIso) mesIso = dados.config.mesReferencia || Utils.mesAtualIso();

    return dados.receitas
      .filter(r => {
        const data = r.dataRecebimento || r.dataPrevista || '';
        return r.status === 'recebida' && data.startsWith(mesIso);
      })
      .reduce((acum, r) => acum + (r.valor || 0), 0);
  },

  /**
   * Retorna o total de receitas previstas (ainda não recebidas) no mês
   */
  calcularReceitasPrevistasMes(dados, mesIso) {
    if (!dados) return 0;
    if (!mesIso) mesIso = dados.config.mesReferencia || Utils.mesAtualIso();

    return dados.receitas
      .filter(r => {
        const data = r.dataPrevista || '';
        return r.status !== 'recebida' && data.startsWith(mesIso);
      })
      .reduce((acum, r) => acum + (r.valor || 0), 0);
  },

  /**
   * Retorna o total de despesas pagas (incluindo faturas pagas) no mês de referência
   */
  calcularDespesasPagasMes(dados, mesIso) {
    if (!dados) return 0;
    if (!mesIso) mesIso = dados.config.mesReferencia || Utils.mesAtualIso();

    const despesasPagas = dados.despesas
      .filter(d => {
        const data = d.dataCompra || d.dataVencimento || '';
        return d.status === 'paga' && data.startsWith(mesIso);
      })
      .reduce((acum, d) => acum + (d.valor || 0), 0);

    const faturasPagasMes = (dados.faturasPagas || [])
      .filter(f => (f.mesReferencia || f.data || '').startsWith(mesIso))
      .reduce((acum, f) => acum + (f.valor || 0), 0);

    return despesasPagas + faturasPagasMes;
  },

  /**
   * Retorna o total de despesas pendentes em dinheiro e faturas em aberto no mês
   */
  calcularPendenciasMes(dados, mesIso) {
    if (!dados) return 0;
    if (!mesIso) mesIso = dados.config.mesReferencia || Utils.mesAtualIso();

    const despesasPendentes = dados.despesas
      .filter(d => {
        const data = d.dataVencimento || '';
        return d.status !== 'paga' && d.formaPagamento !== 'Cartão Alimentação' && data.startsWith(mesIso);
      })
      .reduce((acum, d) => acum + (d.valor || 0), 0);

    const faturasPendentes = this.calcularTotalFaturasPendentesMes(dados, mesIso);

    return despesasPendentes + faturasPendentes;
  },

  /**
   * Calcula o Saldo Projetado ao final do período
   */
  calcularSaldoProjetado(dados, mesIso) {
    if (!dados) return 0;
    const saldoAtual = this.calcularSaldoAtual(dados);
    const receitasPrevistas = this.calcularReceitasPrevistasMes(dados, mesIso);
    const pendencias = this.calcularPendenciasMes(dados, mesIso);

    return saldoAtual + receitasPrevistas - pendencias;
  },

  /**
   * Retorna a soma do saldo devedor de todas as dívidas ativas
   */
  calcularTotalDividas(dados) {
    if (!dados || !dados.dividas) return 0;
    return dados.dividas
      .filter(d => d.status === 'ativa')
      .reduce((acum, d) => acum + (d.saldoDevedor || 0), 0);
  },

  /**
   * Retorna os próximos vencimentos (despesas pendentes e faturas em aberto) ordenados por data
   */
  obterProximosVencimentos(dados, limite = 5) {
    if (!dados) return [];

    const pendentes = dados.despesas
      .filter(d => d.status !== 'paga')
      .map(d => ({
        id: d.id,
        tipo: 'despesa',
        nome: d.descricao,
        valor: d.valor,
        vencimento: d.dataVencimento,
        categoria: d.categoria,
        diasRestantes: Utils.diasAteVencimento(d.dataVencimento)
      }));

    const hoje = new Date();
    const mesesVerificar = [0, 1].map(offset => {
      const dt = new Date(hoje.getFullYear(), hoje.getMonth() + offset, 1);
      const ano = dt.getFullYear();
      const mes = String(dt.getMonth() + 1).padStart(2, '0');
      return `${ano}-${mes}`;
    });

    (dados.cartoes || []).forEach(cartao => {
      mesesVerificar.forEach(mesIso => {
        const valorFatura = this.calcularFaturaCartaoMes(dados, cartao.id, mesIso);
        if (valorFatura > 0) {
          const [ano, mes] = mesIso.split('-').map(Number);
          const ultimoDiaMes = new Date(ano, mes, 0).getDate();
          const diaVenc = String(Math.min(cartao.diaVencimento, ultimoDiaMes)).padStart(2, '0');
          const dataVencimento = `${mesIso}-${diaVenc}`;

          pendentes.push({
            id: `${cartao.id}_${mesIso}`,
            tipo: 'fatura',
            cartaoId: cartao.id,
            mesRef: mesIso,
            nome: `Fatura ${cartao.nome}`,
            valor: valorFatura,
            vencimento: dataVencimento,
            categoria: 'Cartão de Crédito',
            diasRestantes: Utils.diasAteVencimento(dataVencimento)
          });
        }
      });
    });

    pendentes.sort((a, b) => (a.vencimento > b.vencimento ? 1 : -1));

    return pendentes.slice(0, limite);
  }
};