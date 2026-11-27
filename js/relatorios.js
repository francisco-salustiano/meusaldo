/**
 * MEUSALDO 2.0 - RELATÓRIOS E EXPORTAÇÃO CSV
 * Renderiza gráficos de distribuição por categoria, balanço mensal e exportador de dados.
 */

const Relatorios = {
  graficoCategorias: null,
  graficoBalanco: null,

  renderizar(dados) {
    if (!dados) return;

    const mesAtual = dados.config.mesReferencia || Utils.mesAtualIso();

    // 1. Cálculos do Mês
    const receitasMes = Calculations.calcularReceitasMes(dados, mesAtual);
    const despesasMes = Calculations.calcularDespesasPagasMes(dados, mesAtual);
    const saldoLiquido = receitasMes - despesasMes;

    let taxaPoupanca = 0;
    if (receitasMes > 0 && saldoLiquido > 0) {
      taxaPoupanca = Math.round((saldoLiquido / receitasMes) * 100);
    }

    // 2. Atualizar Cards Analíticos
    const elPoupanca = document.getElementById('relatorio-taxa-poupanca');
    const elRec = document.getElementById('relatorio-total-receitas');
    const elDesp = document.getElementById('relatorio-total-despesas');
    const elSaldo = document.getElementById('relatorio-saldo-liquido');

    if (elPoupanca) elPoupanca.textContent = `${taxaPoupanca}%`;
    if (elRec) elRec.textContent = Utils.formatarMoeda(receitasMes);
    if (elDesp) elDesp.textContent = Utils.formatarMoeda(despesasMes);
    if (elSaldo) {
      elSaldo.textContent = Utils.formatarMoeda(saldoLiquido);
      elSaldo.className = `stat-card-value privacy-value ${saldoLiquido < 0 ? 'val-negative' : 'val-positive'}`;
    }

    // 3. Atualizar Diagnósticos e Insights
    Insights.renderizar(dados);

    // 4. Renderizar Gráfico de Despesas por Categoria (Rosquinha)
    this.renderizarGraficoCategorias(dados, mesAtual);

    // 5. Renderizar Gráfico de Balanço Mensal
    this.renderizarGraficoBalanco(receitasMes, despesasMes);
  },

  renderizarGraficoCategorias(dados, mesAtual) {
    const canvas = document.getElementById('chart-categorias');
    if (!canvas || typeof Chart === 'undefined') return;

    const categoriasAgrupadas = {};
    dados.despesas.forEach(d => {
      const data = d.dataCompra || d.dataVencimento || '';
      if (data.startsWith(mesAtual)) {
        categoriasAgrupadas[d.categoria] = (categoriasAgrupadas[d.categoria] || 0) + (d.valor || 0);
      }
    });

    const labels = Object.keys(categoriasAgrupadas);
    const valoresReais = Object.values(categoriasAgrupadas).map(v => v / 100);

    if (this.graficoCategorias) {
      this.graficoCategorias.destroy();
    }

    if (labels.length === 0) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d');
    this.graficoCategorias = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: valoresReais,
          backgroundColor: [
            '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
            '#06b6d4', '#ec4899', '#f97316', '#64748b'
          ],
          borderWidth: 2,
          borderColor: '#182235'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#f8fafc', font: { family: 'Inter', size: 11 }, boxWidth: 12 }
          },
          tooltip: {
            callbacks: {
              label: (item) => ` ${item.label}: R$ ${item.raw.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
            }
          }
        }
      }
    });
  },

  renderizarGraficoBalanco(receitas, despesas) {
    const canvas = document.getElementById('chart-balanco-mensal');
    if (!canvas || typeof Chart === 'undefined') return;

    if (this.graficoBalanco) {
      this.graficoBalanco.destroy();
    }

    const ctx = canvas.getContext('2d');
    this.graficoBalanco = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Receitas', 'Despesas'],
        datasets: [{
          data: [receitas / 100, despesas / 100],
          backgroundColor: ['rgba(16, 185, 129, 0.85)', 'rgba(239, 68, 68, 0.85)'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => ` Total: R$ ${item.raw.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8' }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#94a3b8',
              callback: (val) => `R$ ${val}`
            }
          }
        }
      }
    });
  },

  exportarCsv(dados) {
    if (!dados) return;

    let csvContent = "\uFEFF"; // Byte Order Mark para acentuação correta no Excel brasileiro
    csvContent += "Tipo;Descrição;Categoria;Valor (R$);Data;Status;Observações\n";

    dados.receitas.forEach(r => {
      const valor = (r.valor / 100).toFixed(2).replace('.', ',');
      csvContent += `Receita;${r.descricao};${r.categoria};${valor};${Utils.formatarDataBr(r.dataPrevista)};${r.status};${r.observacoes || ''}\n`;
    });

    dados.despesas.forEach(d => {
      const valor = (d.valor / 100).toFixed(2).replace('.', ',');
      csvContent += `Despesa;${d.descricao};${d.categoria};${valor};${Utils.formatarDataBr(d.dataVencimento)};${d.status};${d.observacoes || ''}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `meusaldo_extrato_${Utils.hojeIso()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    Utils.notificar('Extrato CSV exportado com sucesso!', 'success');
  },

  configurarEventos() {
    const btn = document.getElementById('btn-exportar-csv');
    if (btn) {
      btn.addEventListener('click', () => {
        this.exportarCsv(State.dados);
      });
    }
  }
};
