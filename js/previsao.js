/**
 * MEUSALDO 2.0 - PREVISÃO FINANCEIRA (DIFERENCIAL DO SISTEMA)
 * Projeta a evolução do saldo futuro para 7, 15, 30, 60 e 90 dias,
 * identificando picos de entrada, dias de maior gasto e pontos críticos de caixa.
 */

const Previsao = {
  diasSelecionados: 30,
  graficoInstancia: null,

  renderizar(dados) {
    if (!dados) return;

    const alertaContainer = document.getElementById('alerta-previsao');
    const canvas = document.getElementById('chart-previsao');
    if (!canvas) return;

    let saldoCorrente = Calculations.calcularSaldoAtual(dados);
    const saldoInicialPrevisao = saldoCorrente;

    // Métricas de análise da projeção
    const labels = [];
    const dadosSaldo = [];
    let menorSaldo = saldoCorrente;
    let dataMenorSaldo = Utils.hojeIso();
    
    let maiorEntrada = 0;
    let dataMaiorEntrada = '-';
    let maiorSaida = 0;
    let dataMaiorSaida = '-';

    let totalEntradasPeriodo = 0;
    let totalSaidasPeriodo = 0;

    const hoje = new Date();

    for (let i = 0; i <= this.diasSelecionados; i++) {
      const dataCursor = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
      const ano = dataCursor.getFullYear();
      const mes = String(dataCursor.getMonth() + 1).padStart(2, '0');
      const dia = String(dataCursor.getDate()).padStart(2, '0');
      const mesIso = `${ano}-${mes}`;
      const dataIso = `${ano}-${mes}-${dia}`;

      // 1. Receitas previstas neste dia
      const receitasDoDia = dados.receitas
        .filter(r => r.status !== 'recebida' && r.dataPrevista === dataIso)
        .reduce((ac, r) => ac + (r.valor || 0), 0);

      // 2. Despesas pendentes neste dia
      const despesasDoDia = dados.despesas
        .filter(d => d.status !== 'paga' && d.dataVencimento === dataIso)
        .reduce((ac, d) => ac + (d.valor || 0), 0);

      // 3. Parcelas de dívidas com vencimento neste dia do mês
      const diaInt = parseInt(dia, 10);
      const dividasDoDia = (dados.dividas || [])
        .filter(div => div.status === 'ativa' && div.diaVencimento === diaInt)
        .reduce((ac, div) => ac + (div.valorParcela || 0), 0);

      // 4. Faturas de cartão com vencimento neste dia do mês
      const ultimoDiaMes = new Date(ano, dataCursor.getMonth() + 1, 0).getDate();
      const faturasDoDia = (dados.cartoes || [])
        .filter(c => Math.min(c.diaVencimento, ultimoDiaMes) === diaInt)
        .reduce((ac, c) => ac + Calculations.calcularFaturaCartaoMes(dados, c.id, mesIso), 0);

      const saidasTotaisDoDia = despesasDoDia + dividasDoDia + faturasDoDia;

      totalEntradasPeriodo += receitasDoDia;
      totalSaidasPeriodo += saidasTotaisDoDia;

      if (receitasDoDia > maiorEntrada) {
        maiorEntrada = receitasDoDia;
        dataMaiorEntrada = dataIso;
      }

      if (saidasTotaisDoDia > maiorSaida) {
        maiorSaida = saidasTotaisDoDia;
        dataMaiorSaida = dataIso;
      }

      saldoCorrente = saldoCorrente + receitasDoDia - saidasTotaisDoDia;

      if (saldoCorrente < menorSaldo) {
        menorSaldo = saldoCorrente;
        dataMenorSaldo = dataIso;
      }

      labels.push(`${dia}/${mes}`);
      dadosSaldo.push(saldoCorrente / 100);
    }

    // Exibir cards de destaques e alerta inteligente
    if (alertaContainer) {
      let alertaHtml = '';

      if (menorSaldo < 0) {
        alertaHtml = `
          <div class="smart-summary" style="background: rgba(239, 68, 68, 0.15); border-color: rgba(239, 68, 68, 0.4); margin-bottom: 1rem;">
            <div class="smart-summary-icon" style="color: var(--danger);">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
            </div>
            <div class="smart-summary-text">
              <strong>Atenção ao Fluxo de Caixa:</strong> Existe risco de saldo negativo estimado em 
              <span class="smart-summary-highlight" style="color: var(--danger);">${Utils.formatarMoeda(menorSaldo)}</span> 
              no dia <strong>${Utils.formatarDataBr(dataMenorSaldo)}</strong>. Considere adiar compromissos ou antecipar recebimentos.
            </div>
          </div>
        `;
      } else {
        alertaHtml = `
          <div class="smart-summary" style="background: rgba(16, 185, 129, 0.12); border-color: rgba(16, 185, 129, 0.3); margin-bottom: 1rem;">
            <div class="smart-summary-icon" style="color: var(--success);">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div class="smart-summary-text">
              <strong>Previsão Saudável:</strong> Seu saldo permanecerá positivo durante os próximos ${this.diasSelecionados} dias. 
              O ponto mínimo de segurança será de <span class="smart-summary-highlight">${Utils.formatarMoeda(menorSaldo)}</span> em ${Utils.formatarDataBr(dataMenorSaldo)}.
            </div>
          </div>
        `;
      }

      // Painel de métricas analíticas da previsão
      alertaHtml += `
        <div class="metrics-grid" style="margin-bottom: 1.25rem;">
          <div class="stat-card primary">
            <div class="stat-card-header">
              <span class="stat-card-title">Saldo Final Previsto</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
            </div>
            <div class="stat-card-value privacy-value ${saldoCorrente < 0 ? 'val-negative' : 'val-positive'}">
              ${Utils.formatarMoeda(saldoCorrente)}
            </div>
            <div class="stat-card-caption">Ao final de ${this.diasSelecionados} dias</div>
          </div>

          <div class="stat-card success">
            <div class="stat-card-header">
              <span class="stat-card-title">Pico de Entradas</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
              </div>
            </div>
            <div class="stat-card-value privacy-value">${Utils.formatarMoeda(maiorEntrada)}</div>
            <div class="stat-card-caption">Em ${dataMaiorEntrada !== '-' ? Utils.formatarDataBr(dataMaiorEntrada) : 'Sem entradas'}</div>
          </div>

          <div class="stat-card danger">
            <div class="stat-card-header">
              <span class="stat-card-title">Pico de Saídas</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>
              </div>
            </div>
            <div class="stat-card-value privacy-value">${Utils.formatarMoeda(maiorSaida)}</div>
            <div class="stat-card-caption">Em ${dataMaiorSaida !== '-' ? Utils.formatarDataBr(dataMaiorSaida) : 'Sem saídas'}</div>
          </div>

          <div class="stat-card ${menorSaldo < 0 ? 'danger' : 'info'}">
            <div class="stat-card-header">
              <span class="stat-card-title">Ponto Mais Baixo</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
            </div>
            <div class="stat-card-value privacy-value ${menorSaldo < 0 ? 'val-negative' : ''}">
              ${Utils.formatarMoeda(menorSaldo)}
            </div>
            <div class="stat-card-caption">Em ${Utils.formatarDataBr(dataMenorSaldo)}</div>
          </div>
        </div>
      `;

      alertaContainer.innerHTML = alertaHtml;
    }

    // Renderizar gráfico de linha da projeção
    if (this.graficoInstancia) {
      this.graficoInstancia.destroy();
    }

    const ctx = canvas.getContext('2d');
    this.graficoInstancia = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Saldo Projetado (R$)',
          data: dadosSaldo,
          borderColor: menorSaldo < 0 ? '#ef4444' : '#3b82f6',
          backgroundColor: menorSaldo < 0 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(59, 130, 246, 0.15)',
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointBackgroundColor: menorSaldo < 0 ? '#ef4444' : '#3b82f6'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `Saldo estimado: R$ ${context.parsed.y.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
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

  configurarEventos() {
    const botoes = document.querySelectorAll('.btn-periodo-prev');
    botoes.forEach(btn => {
      btn.addEventListener('click', (e) => {
        botoes.forEach(b => {
          b.classList.remove('btn-primary');
          b.classList.add('btn-secondary');
        });
        e.target.classList.remove('btn-secondary');
        e.target.classList.add('btn-primary');

        this.diasSelecionados = parseInt(e.target.dataset.dias, 10);
        this.renderizar(State.dados);
      });
    });
  }
};