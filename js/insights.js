/**
 * MEUSALDO 2.0 - INSIGHTS FINANCEIROS BASEADOS EM DADOS REAIS
 * Análises estatísticas e comparativas produzidas puramente por lógica JavaScript.
 */

const Insights = {
  renderizar(dados) {
    const container = document.getElementById('container-insights');
    if (!container || !dados) return;

    const lista = [];
    const mesAtual = dados.config.mesReferencia || Utils.mesAtualIso();

    // 1. Categoria com maior gasto
    const gastosPorCategoria = {};
    dados.despesas.forEach(d => {
      const data = d.dataCompra || d.dataVencimento || '';
      if (data.startsWith(mesAtual)) {
        gastosPorCategoria[d.categoria] = (gastosPorCategoria[d.categoria] || 0) + (d.valor || 0);
      }
    });

    let maiorCategoria = null;
    let maiorGasto = 0;
    for (const [cat, val] of Object.entries(gastosPorCategoria)) {
      if (val > maiorGasto) {
        maiorGasto = val;
        maiorCategoria = cat;
      }
    }

    if (maiorCategoria) {
      lista.push({
        icone: Utils.icone('trofeu', 20),
        titulo: 'Maior Centro de Custo',
        texto: `Sua maior concentração de despesas neste mês está na categoria <strong>${maiorCategoria}</strong>, totalizando <strong>${Utils.formatarMoeda(maiorGasto)}</strong>.`
      });
    }

    // 2. Comprometimento da Renda Mensal
    const receitas = Calculations.calcularReceitasMes(dados, mesAtual);
    const despesas = Calculations.calcularDespesasPagasMes(dados, mesAtual) + Calculations.calcularPendenciasMes(dados, mesAtual);
    
    if (receitas > 0) {
      const percComprometimento = Math.round((despesas / receitas) * 100);
      let statusTexto = 'equilibrado e saudável';
      let tagColor = 'var(--success)';

      if (percComprometimento > 85) {
        statusTexto = 'crítico (acima de 85%) — pouca margem para imprevistos';
        tagColor = 'var(--danger)';
      } else if (percComprometimento > 65) {
        statusTexto = 'em nível de atenção moderada';
        tagColor = 'var(--warning)';
      }

      lista.push({
        icone: Utils.icone('grafico', 20),
        titulo: 'Comprometimento da Renda',
        texto: `Suas despesas totais representam <strong style="color: ${tagColor};">${percComprometimento}%</strong> da sua receita do mês. Este é um patamar ${statusTexto}.`
      });
    } else {
      lista.push({
        icone: Utils.icone('info', 20),
        titulo: 'Comprometimento da Renda',
        texto: `Nenhuma receita recebida foi registrada para o mês de ${Utils.formatarNomeMes(mesAtual)}. Cadastre entradas para calcular o índice de comprometimento.`
      });
    }

    // 3. Visão de Custo Anual: Assinaturas e Serviços
    const assinaturasDespesas = dados.despesas
      .filter(d => {
        const data = d.dataCompra || d.dataVencimento || '';
        return data.startsWith(mesAtual) && (d.categoria === 'Assinaturas' || d.categoria === 'Serviços');
      })
      .reduce((acum, d) => acum + (d.valor || 0), 0);

    const assinaturasCartao = (dados.comprasCartao || [])
      .filter(c => c.status === 'ativa' && (c.categoria === 'Assinaturas' || c.categoria === 'Serviços'))
      .reduce((acum, c) => acum + (c.valorParcela || 0), 0);

    const gastosAssinaturasMensal = assinaturasDespesas + assinaturasCartao;

    if (gastosAssinaturasMensal > 0) {
      const custoAnualAssinaturas = gastosAssinaturasMensal * 12;
      lista.push({
        icone: Utils.icone('recorrente', 20),
        titulo: 'Custo Anual de Assinaturas & Serviços',
        texto: `Seus gastos recorrentes somam <strong>${Utils.formatarMoeda(gastosAssinaturasMensal)}/mês</strong> — o que equivale a <strong>${Utils.formatarMoeda(custoAnualAssinaturas)} por ano</strong>. Vale revisar se todos ainda são utilizados.`
      });
    }

    // 4. Peso das Parcelas Ativas no Cartão
    const comprasAtivasCartao = (dados.comprasCartao || []).filter(c => c.status === 'ativa');
    if (comprasAtivasCartao.length > 0) {
      const totalParcelasMes = comprasAtivasCartao.reduce((acum, c) => acum + (c.valorParcela || 0), 0);
      const totalRestanteCartao = comprasAtivasCartao.reduce((acum, c) => {
        const restantes = Math.max(0, (c.totalParcelas || 1) - (c.parcelaAtual || 1) + 1);
        return acum + ((c.valorParcela || 0) * restantes);
      }, 0);

      let textoRenda = '';
      if (receitas > 0) {
        const percCartao = Math.round((totalParcelasMes / receitas) * 100);
        textoRenda = ` (${percCartao}% da sua receita do mês)`;
      }

      lista.push({
        icone: Utils.icone('cartao', 20),
        titulo: 'Peso das Parcelas no Cartão',
        texto: `Você tem <strong>${comprasAtivasCartao.length} compra(s) ativa(s)</strong> que consomem <strong>${Utils.formatarMoeda(totalParcelasMes)}/mês</strong>${textoRenda}, somando <strong>${Utils.formatarMoeda(totalRestanteCartao)}</strong> restantes até a quitação total.`
      });
    }

    // 5. Progresso Geral das Metas
    if (dados.metas && dados.metas.length > 0) {
      const concluidas = dados.metas.filter(m => m.valorAcumulado >= m.valorDesejado);
      const totalAcumuladoMetas = dados.metas.reduce((a, b) => a + (b.valorAcumulado || 0), 0);

      lista.push({
        icone: Utils.icone('alvo', 20),
        titulo: 'Patrimônio em Metas & Reservas',
        texto: `Você já possui um total de <strong>${Utils.formatarMoeda(totalAcumuladoMetas)}</strong> guardados em suas metas. Já foram alcançados <strong>${concluidas.length} de ${dados.metas.length} objetivos</strong>.`
      });
    }

    // 6. Progresso de Amortização de Dívidas
    if (dados.dividas && dados.dividas.length > 0) {
      const totalOriginal = dados.dividas.reduce((a, b) => a + (b.valorOriginal || 0), 0);
      const totalDevedor = Calculations.calcularTotalDividas(dados);
      const amortizado = Math.max(0, totalOriginal - totalDevedor);
      const percQuitado = totalOriginal > 0 ? Math.round((amortizado / totalOriginal) * 100) : 0;

      lista.push({
        icone: Utils.icone('escudo', 20),
        titulo: 'Desalavancagem Financeira',
        texto: `Você já liquidou <strong>${percQuitado}%</strong> do volume total das suas dívidas (${Utils.formatarMoeda(amortizado)} amortizados de ${Utils.formatarMoeda(totalOriginal)}).`
      });
    }

    // 7. Alertas da Central
    const alertas = Alertas.obterAlertas(dados);

    container.innerHTML = `
      ${alertas.length > 0 ? `<h4 style="font-size: 0.95rem; margin-bottom: 0.5rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.45rem;">${Utils.icone('sino', 16)} Avisos e Alertas do Sistema</h4>` : ''}
      ${alertas.map(a => `
        <div class="smart-summary" style="margin-bottom: 0.75rem; border-color: var(--${a.tipo}); justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
          <div style="display: flex; align-items: flex-start; gap: 1rem; flex: 1; min-width: 260px;">
            <div class="smart-summary-icon" style="color: var(--${a.tipo});">${Utils.icone('sino', 20)}</div>
            <div class="smart-summary-text">
              <strong>${a.titulo}:</strong> ${a.descricao}
            </div>
          </div>
          ${a.acao && a.paginaDestino ? `
            <button class="btn btn-secondary btn-sm" onclick="App.navegarPara('${a.paginaDestino}')" style="flex-shrink: 0;">
              ${a.acao} →
            </button>
          ` : ''}
        </div>
      `).join('')}

      <h4 style="font-size: 0.95rem; margin: 1rem 0 0.5rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.45rem;">${Utils.icone('lampada', 16)} Diagnóstico e Inteligência Financeira</h4>
      ${lista.map(ins => `
        <div class="smart-summary" style="margin-bottom: 0.75rem;">
          <div class="smart-summary-icon">${ins.icone}</div>
          <div class="smart-summary-text">
            <strong>${ins.titulo}:</strong> ${ins.texto}
          </div>
        </div>
      `).join('')}
    `;
  }
};