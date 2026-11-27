/**
 * MEUSALDO 2.0 - CALENDÁRIO FINANCEIRO INTERATIVO
 * Mapeia receitas, despesas, vencimentos de faturas e parcelas de dívidas no grid mensal.
 */

const Calendario = {
  anoAtual: new Date().getFullYear(),
  mesAtual: new Date().getMonth(), // 0 a 11

  renderizar(dados) {
    const grid = document.getElementById('grid-calendario');
    const labelMes = document.getElementById('label-calendario-mes');
    if (!grid || !dados) return;

    const nomesMeses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    if (labelMes) {
      labelMes.textContent = `${nomesMeses[this.mesAtual]} de ${this.anoAtual}`;
    }

    const mesIso = `${this.anoAtual}-${String(this.mesAtual + 1).padStart(2, '0')}`;
    this.renderizarResumoMes(dados, grid, mesIso);

    grid.innerHTML = '';

    let legendaContainer = document.getElementById('calendario-legenda');
    if (!legendaContainer) {
      legendaContainer = document.createElement('div');
      legendaContainer.id = 'calendario-legenda';
      legendaContainer.style.gridColumn = '1 / -1';
      legendaContainer.style.display = 'flex';
      legendaContainer.style.gap = '1.25rem';
      legendaContainer.style.flexWrap = 'wrap';
      legendaContainer.style.marginBottom = '0.75rem';
      legendaContainer.style.fontSize = '0.8rem';
      legendaContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--success); display: inline-block;"></span> Receitas
        </div>
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--danger); display: inline-block;"></span> Despesas
        </div>
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <span style="width: 10px; height: 10px; border-radius: 50%; background: #8b5cf6; display: inline-block;"></span> Cartões
        </div>
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <span style="width: 10px; height: 10px; border-radius: 50%; background: #06b6d4; display: inline-block;"></span> Dívidas
        </div>
      `;
      grid.parentNode.insertBefore(legendaContainer, grid);
    }

    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    diasSemana.forEach(d => {
      const header = document.createElement('div');
      header.style.textAlign = 'center';
      header.style.fontWeight = '700';
      header.style.fontSize = '0.75rem';
      header.style.color = 'var(--text-muted)';
      header.style.padding = '0.5rem 0';
      header.textContent = d;
      grid.appendChild(header);
    });

    const primeiroDiaSemana = new Date(this.anoAtual, this.mesAtual, 1).getDay();
    const totalDiasNoMes = new Date(this.anoAtual, this.mesAtual + 1, 0).getDate();

    for (let i = 0; i < primeiroDiaSemana; i++) {
      const empty = document.createElement('div');
      empty.style.minHeight = '75px';
      empty.style.opacity = '0.2';
      grid.appendChild(empty);
    }

    for (let dia = 1; dia <= totalDiasNoMes; dia++) {
      const mesFormatado = String(this.mesAtual + 1).padStart(2, '0');
      const diaFormatado = String(dia).padStart(2, '0');
      const dataIso = `${this.anoAtual}-${mesFormatado}-${diaFormatado}`;

      const receitasDoDia = dados.receitas.filter(r => (r.dataPrevista === dataIso || r.dataRecebimento === dataIso));
      const despesasDoDia = dados.despesas.filter(d => (d.dataVencimento === dataIso || d.dataCompra === dataIso));
      const cartoesDoDia = (dados.cartoes || []).filter(c => c.diaVencimento === dia);
      const dividasDoDia = (dados.dividas || []).filter(d => d.status === 'ativa' && d.diaVencimento === dia);

      const celula = document.createElement('div');
      celula.style.minHeight = '75px';
      celula.style.background = 'var(--bg-card)';
      celula.style.border = '1px solid var(--border-subtle)';
      celula.style.borderRadius = 'var(--radius-sm)';
      celula.style.padding = '0.4rem';
      celula.style.cursor = 'pointer';
      celula.style.display = 'flex';
      celula.style.flexDirection = 'column';
      celula.style.justifyContent = 'space-between';
      celula.style.transition = 'var(--transition)';

      const isHoje = dataIso === Utils.hojeIso();
      if (isHoje) {
        celula.style.borderColor = 'var(--primary)';
        celula.style.boxShadow = '0 0 10px rgba(59, 130, 246, 0.2)';
      }

      celula.onmouseover = () => { celula.style.borderColor = 'var(--primary)'; celula.style.background = 'var(--bg-card-hover)'; };
      celula.onmouseout = () => { 
        celula.style.borderColor = isHoje ? 'var(--primary)' : 'var(--border-subtle)'; 
        celula.style.background = 'var(--bg-card)';
      };

      let badgesHtml = '';
      if (receitasDoDia.length > 0) {
        badgesHtml += `<div style="font-size: 0.68rem; color: var(--success); font-weight: 600;">● ${receitasDoDia.length} Rec</div>`;
      }
      if (despesasDoDia.length > 0) {
        badgesHtml += `<div style="font-size: 0.68rem; color: var(--danger); font-weight: 600;">● ${despesasDoDia.length} Desp</div>`;
      }
      if (cartoesDoDia.length > 0) {
        badgesHtml += `<div style="font-size: 0.68rem; color: #8b5cf6; font-weight: 600;">● Fatura</div>`;
      }
      if (dividasDoDia.length > 0) {
        badgesHtml += `<div style="font-size: 0.68rem; color: #06b6d4; font-weight: 600;">● Dívida</div>`;
      }

      celula.innerHTML = `
        <div style="font-size: 0.8rem; font-weight: 700; color: ${isHoje ? 'var(--primary)' : 'var(--text-secondary)'};">
          ${dia} ${isHoje ? '•' : ''}
        </div>
        <div>${badgesHtml}</div>
      `;

      celula.addEventListener('click', () => {
        this.exibirDetalhesDia(dataIso, receitasDoDia, despesasDoDia, cartoesDoDia, dividasDoDia);
      });

      grid.appendChild(celula);
    }
  },

  renderizarResumoMes(dados, grid, mesIso) {
    let resumoContainer = document.getElementById('calendario-resumo-mes');
    if (!resumoContainer) {
      resumoContainer = document.createElement('div');
      resumoContainer.id = 'calendario-resumo-mes';
      resumoContainer.className = 'metrics-grid';
      resumoContainer.style.marginBottom = '1.25rem';
      const referencia = document.getElementById('calendario-legenda') || grid;
      grid.parentNode.insertBefore(resumoContainer, referencia);
    }

    const receitasRecebidas = Calculations.calcularReceitasMes(dados, mesIso);
    const receitasPrevistas = Calculations.calcularReceitasPrevistasMes(dados, mesIso);
    const totalEntradas = receitasRecebidas + receitasPrevistas;

    const despesasPagas = Calculations.calcularDespesasPagasMes(dados, mesIso);
    const pendencias = Calculations.calcularPendenciasMes(dados, mesIso);

    const pagamentosDividasMes = (dados.pagamentosDividas || []).filter(p => (p.data || '').startsWith(mesIso));
    const dividasPagasMes = pagamentosDividasMes.reduce((acum, p) => acum + (p.valor || 0), 0);

    const mesAtualIso = Utils.mesAtualIso();
    let dividasPendentesMes = 0;
    if (mesIso >= mesAtualIso) {
      (dados.dividas || [])
        .filter(d => d.status === 'ativa' && (d.saldoDevedor || 0) > 0)
        .forEach(d => {
          const jaPagaNoMes = pagamentosDividasMes.some(p => p.dividaId === d.id);
          if (!jaPagaNoMes) {
            dividasPendentesMes += (d.valorParcela || 0);
          }
        });
    }

    const totalSaidas = despesasPagas + pendencias + dividasPagasMes + dividasPendentesMes;
    const aindaAPagar = pendencias + dividasPendentesMes;
    const resultadoMes = totalEntradas - totalSaidas;

    const classeResultado = resultadoMes < 0 ? 'danger' : 'success';
    const classeValorResultado = resultadoMes < 0 ? 'val-negative' : 'val-positive';
    const textoSituacao = resultadoMes < 0
      ? 'Mês no vermelho'
      : (resultadoMes === 0 ? 'Mês equilibrado' : 'Mês no azul');

    resumoContainer.innerHTML = `
      <div class="stat-card success">
        <div class="stat-card-header">
          <span class="stat-card-title">Entradas do Mês</span>
          <div class="stat-card-icon">${Utils.icone('subir', 18)}</div>
        </div>
        <div class="stat-card-value privacy-value val-positive">${Utils.formatarMoeda(totalEntradas)}</div>
        <div class="stat-card-caption">Recebidas + previstas</div>
      </div>

      <div class="stat-card danger">
        <div class="stat-card-header">
          <span class="stat-card-title">Saídas do Mês</span>
          <div class="stat-card-icon">${Utils.icone('descer', 18)}</div>
        </div>
        <div class="stat-card-value privacy-value val-negative">${Utils.formatarMoeda(totalSaidas)}</div>
        <div class="stat-card-caption">Despesas, faturas e dívidas</div>
      </div>

      <div class="stat-card warning">
        <div class="stat-card-header">
          <span class="stat-card-title">Ainda a Pagar</span>
          <div class="stat-card-icon">${Utils.icone('relogio', 18)}</div>
        </div>
        <div class="stat-card-value privacy-value">${Utils.formatarMoeda(aindaAPagar)}</div>
        <div class="stat-card-caption">Compromissos pendentes</div>
      </div>

      <div class="stat-card ${classeResultado}">
        <div class="stat-card-header">
          <span class="stat-card-title">Resultado do Mês</span>
          <div class="stat-card-icon">${resultadoMes < 0 ? Utils.icone('alerta', 18) : Utils.icone('sucesso', 18)}</div>
        </div>
        <div class="stat-card-value privacy-value ${classeValorResultado}">${Utils.formatarMoeda(resultadoMes)}</div>
        <div class="stat-card-caption">${textoSituacao}</div>
      </div>
    `;
  },

  exibirDetalhesDia(dataIso, receitas, despesas, cartoes, dividas) {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = `Compromissos de ${Utils.formatarDataBr(dataIso)}`;
    
    let html = '';
    const semLancamentos = receitas.length === 0 && despesas.length === 0 && cartoes.length === 0 && dividas.length === 0;

    if (semLancamentos) {
      html = '<p style="color: var(--text-muted); text-align: center; padding: 1.5rem;">Nenhum lançamento previsto ou registrado nesta data.</p>';
    } else {
      if (receitas.length > 0) {
        html += `<h4 style="color: var(--success); font-size: 0.95rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">${Utils.icone('subir', 15)} Receitas</h4><div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem;">`;
        receitas.forEach(r => {
          const isRec = r.status === 'recebida';
          html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-card); border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <div>
                <strong>${r.descricao}</strong>
                <span class="badge ${isRec ? 'badge-success' : 'badge-warning'}" style="margin-left: 6px;">${r.status}</span>
              </div>
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <strong class="val-positive">${Utils.formatarMoeda(r.valor)}</strong>
                ${!isRec ? `<button class="btn btn-success btn-sm" onclick="Receitas.marcarComoRecebida('${r.id}'); App.fecharModal();">Receber</button>` : ''}
              </div>
            </div>
          `;
        });
        html += '</div>';
      }

      if (despesas.length > 0) {
        html += `<h4 style="color: var(--danger); font-size: 0.95rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">${Utils.icone('descer', 15)} Despesas</h4><div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem;">`;
        despesas.forEach(d => {
          const isPaga = d.status === 'paga';
          html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-card); border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <div>
                <strong>${d.descricao}</strong>
                <span class="badge ${isPaga ? 'badge-success' : 'badge-warning'}" style="margin-left: 6px;">${d.status}</span>
              </div>
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <strong class="val-negative">${Utils.formatarMoeda(d.valor)}</strong>
                ${!isPaga ? `<button class="btn btn-success btn-sm" onclick="Despesas.marcarComoPaga('${d.id}'); App.fecharModal();">Pagar</button>` : ''}
              </div>
            </div>
          `;
        });
        html += '</div>';
      }

      if (cartoes.length > 0) {
        html += `<h4 style="color: #8b5cf6; font-size: 0.95rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">${Utils.icone('cartao', 15)} Vencimento de Fatura</h4><div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem;">`;
        cartoes.forEach(c => {
          html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-card); border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <div>
                <strong>${c.nome}</strong> (${c.instituicao})
              </div>
              <span class="badge badge-info">Vencimento da Fatura</span>
            </div>
          `;
        });
        html += '</div>';
      }

      if (dividas.length > 0) {
        html += `<h4 style="color: #06b6d4; font-size: 0.95rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">${Utils.icone('alerta', 15)} Parcela de Dívida / Financiamento</h4><div style="display: flex; flex-direction: column; gap: 6px;">`;
        dividas.forEach(d => {
          html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-card); border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <div>
                <strong>${d.nome}</strong> (${d.credor})
              </div>
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <strong class="val-negative">${Utils.formatarMoeda(d.valorParcela)}</strong>
                <button class="btn btn-success btn-sm" onclick="Dividas.pagarParcela('${d.id}'); App.fecharModal();">Amortizar</button>
              </div>
            </div>
          `;
        });
        html += '</div>';
      }
    }

    html += `
      <div class="modal-footer" style="padding: 1rem 0 0; border-top: none; margin-top: 1rem;">
        <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Fechar</button>
      </div>
    `;

    modalBody.innerHTML = html;
    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnPrev = document.getElementById('btn-cal-prev');
    const btnNext = document.getElementById('btn-cal-next');

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        this.mesAtual--;
        if (this.mesAtual < 0) {
          this.mesAtual = 11;
          this.anoAtual--;
        }
        this.renderizar(State.dados);
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        this.mesAtual++;
        if (this.mesAtual > 11) {
          this.mesAtual = 0;
          this.anoAtual++;
        }
        this.renderizar(State.dados);
      });
    }
  }
};