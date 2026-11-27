/**
 * MEUSALDO 2.0 - CENTRAL DE ALERTAS INTELIGENTES
 * Analisa os dados cadastrados e gera avisos objetivos categorizados por nível de prioridade.
 */

const Alertas = {
  obterAlertas(dados) {
    if (!dados) return [];
    const alertas = [];
    const mesAtual = dados.config.mesReferencia || Utils.mesAtualIso();

    // 1. Alerta de Contas Atrasadas (Crítico)
    const atrasadas = dados.despesas.filter(d => d.status !== 'paga' && Utils.diasAteVencimento(d.dataVencimento) < 0);
    if (atrasadas.length > 0) {
      const totalAtrasado = atrasadas.reduce((a, b) => a + (b.valor || 0), 0);
      alertas.push({
        tipo: 'danger',
        titulo: 'Contas Vencidas e Pendentes',
        descricao: `Você possui ${atrasadas.length} conta(s) em atraso, totalizando ${Utils.formatarMoeda(totalAtrasado)}. Regularize para evitar juros e multas.`,
        acao: 'Ver Despesas',
        paginaDestino: 'despesas'
      });
    }

    // 2. Alerta de Vencimentos nos Próximos 3 Dias
    const vencendoBreve = dados.despesas.filter(d => {
      const dias = Utils.diasAteVencimento(d.dataVencimento);
      return d.status !== 'paga' && dias >= 0 && dias <= 3;
    });
    if (vencendoBreve.length > 0) {
      alertas.push({
        tipo: 'warning',
        titulo: 'Vencimentos Iminentes',
        descricao: `Você tem ${vencendoBreve.length} conta(s) com vencimento marcado para os próximos 3 dias.`,
        acao: 'Ver Despesas',
        paginaDestino: 'despesas'
      });
    }

    // 3. Alerta de Possível Saldo Negativo ou Muito Baixo
    const saldoProjetado = Calculations.calcularSaldoProjetado(dados, mesAtual);
    const limiteAlerta = dados.config.limiteAlertaSaldo || 20000;
    
    if (saldoProjetado < 0) {
      alertas.push({
        tipo: 'danger',
        titulo: 'Risco Crítico de Saldo Negativo',
        descricao: `A projeção indica saldo negativo de ${Utils.formatarMoeda(saldoProjetado)} neste mês. Reduza despesas não essenciais ou antecipe recebíveis.`,
        acao: 'Ver Previsão',
        paginaDestino: 'previsao'
      });
    } else if (saldoProjetado < limiteAlerta) {
      alertas.push({
        tipo: 'warning',
        titulo: 'Saldo Projetado Abaixo da Margem de Segurança',
        descricao: `Sua projeção de saldo (${Utils.formatarMoeda(saldoProjetado)}) está abaixo do patamar mínimo configurado (${Utils.formatarMoeda(limiteAlerta)}).`,
        acao: 'Ver Orçamento',
        paginaDestino: 'orcamento'
      });
    }

    // 4. Alerta de Orçamento por Categoria Ultrapassado
    const orcamentos = dados.orcamentos || [];
    orcamentos.forEach(orc => {
      const gastoCat = dados.despesas
        .filter(d => {
          const data = d.dataCompra || d.dataVencimento || '';
          return data.startsWith(mesAtual) && d.categoria === orc.categoria;
        })
        .reduce((acc, d) => acc + (d.valor || 0), 0);

      if (gastoCat > orc.limite) {
        alertas.push({
          tipo: 'danger',
          titulo: `Orçamento Estourado: ${orc.categoria}`,
          descricao: `Você já gastou ${Utils.formatarMoeda(gastoCat)} em ${orc.categoria}, ultrapassando o teto mensal de ${Utils.formatarMoeda(orc.limite)}.`,
          acao: 'Revisar Orçamento',
          paginaDestino: 'orcamento'
        });
      }
    });

    // 5. Alerta de Cartões com Limite Alto (> 80% Comprometido)
    (dados.cartoes || []).forEach(cartao => {
      const comprasDoCartao = (dados.comprasCartao || []).filter(comp => comp.cartaoId === cartao.id && comp.status === 'ativa');
      const comprometido = comprasDoCartao.reduce((acum, comp) => {
        const parcelasRestantes = (comp.totalParcelas - comp.parcelaAtual + 1);
        return acum + (comp.valorParcela * parcelasRestantes);
      }, 0);

      const perc = Math.round((comprometido / cartao.limiteTotal) * 100);
      if (perc >= 80) {
        alertas.push({
          tipo: 'warning',
          titulo: `Limite Quase Esgotado: ${cartao.nome}`,
          descricao: `Você utilizou ${perc}% do limite total de crédito (${Utils.formatarMoeda(comprometido)} de ${Utils.formatarMoeda(cartao.limiteTotal)}).`,
          acao: 'Ver Cartões',
          paginaDestino: 'cartoes'
        });
      }
    });

    // 6. Alerta Motivacional de Metas Próximas de Conclusão (> 85%)
    (dados.metas || []).forEach(meta => {
      const perc = Math.round((meta.valorAcumulado / meta.valorDesejado) * 100);
      if (perc >= 85 && perc < 100) {
        alertas.push({
          tipo: 'info',
          titulo: `Meta Quase Atingida: ${meta.nome}`,
          descricao: `Você já alcançou ${perc}% do objetivo! Faltam apenas ${Utils.formatarMoeda(meta.valorDesejado - meta.valorAcumulado)} para completar.`,
          acao: 'Ver Metas',
          paginaDestino: 'metas'
        });
      }
    });

    return alertas;
  }
};
