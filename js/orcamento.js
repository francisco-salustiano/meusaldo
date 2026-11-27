/**
 * MEUSALDO 2.0 - PLANEJAMENTO FINANCEIRO E ORÇAMENTO MENSAL
 * Compara os gastos reais do mês com os limites definidos pelo usuário.
 */

const Orcamento = {
  renderizar(dados) {
    const grid = document.getElementById('grid-categorias-orcamento');
    const elTeto = document.getElementById('orcamento-teto-total');
    const elGasto = document.getElementById('orcamento-gasto-total');
    const elDisp = document.getElementById('orcamento-disponivel-total');

    if (!grid || !dados) return;

    const mesAtual = dados.config.mesReferencia || Utils.mesAtualIso();
    const orcamentos = dados.orcamentos || [];

    // 1. Agrupar todas as despesas do mês selecionado por categoria
    const gastosMesPorCategoria = {};
    let gastoTotalMes = 0;

    dados.despesas.forEach(d => {
      const data = d.dataCompra || d.dataVencimento || '';
      if (data.startsWith(mesAtual)) {
        gastosMesPorCategoria[d.categoria] = (gastosMesPorCategoria[d.categoria] || 0) + (d.valor || 0);
        gastoTotalMes += (d.valor || 0);
      }
    });

    // 2. Calcular totais globais
    const tetoTotal = orcamentos.reduce((acc, o) => acc + (o.limite || 0), 0);
    const disponivelTotal = tetoTotal - gastoTotalMes;

    if (elTeto) elTeto.textContent = Utils.formatarMoeda(tetoTotal);
    if (elGasto) elGasto.textContent = Utils.formatarMoeda(gastoTotalMes);
    if (elDisp) {
      elDisp.textContent = Utils.formatarMoeda(disponivelTotal);
      elDisp.className = `stat-card-value privacy-value ${disponivelTotal < 0 ? 'val-negative' : 'val-positive'}`;
    }

    if (orcamentos.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 2rem;">
          Nenhum limite de orçamento cadastrado. Clique em "+ Definir Limite de Categoria".
        </div>
      `;
      return;
    }

    // 3. Renderizar cada card de categoria
    grid.innerHTML = orcamentos.map(orc => {
      const gasto = gastosMesPorCategoria[orc.categoria] || 0;
      const perc = orc.limite > 0 ? Math.round((gasto / orc.limite) * 100) : 0;
      const sobra = orc.limite - gasto;

      let progressClass = 'success';
      let statusTexto = `Resta ${Utils.formatarMoeda(sobra)}`;

      if (perc >= 100) {
        progressClass = 'danger';
        statusTexto = `<span style="display: inline-flex; align-items: center; gap: 0.35rem;">${Utils.icone('alerta', 14)} Estourou em ${Utils.formatarMoeda(Math.abs(sobra))}!</span>`;
      } else if (perc >= 75) {
        progressClass = 'warning';
        statusTexto = `Atenção: ${perc}% do limite utilizado`;
      }

      return `
        <div class="panel" style="margin-bottom: 0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
            <div>
              <h4 style="font-size: 1.1rem; font-weight: 700;">${orc.categoria}</h4>
              <span style="font-size: 0.8rem; color: var(--text-muted);">Limite Mensal</span>
            </div>
            <span style="font-size: 1.1rem; font-weight: 800; color: ${perc >= 100 ? 'var(--danger)' : 'var(--text-primary)'};">
              ${perc}%
            </span>
          </div>

          <div class="progress-container" style="height: 10px;">
            <div class="progress-bar ${progressClass}" style="width: ${Math.min(perc, 100)}%;"></div>
          </div>

          <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-top: 0.75rem;">
            <div>
              <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">Gasto no Mês</span>
              <strong class="privacy-value ${perc >= 100 ? 'val-negative' : ''}">${Utils.formatarMoeda(gasto)}</strong>
            </div>
            <div style="text-align: right;">
              <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">Teto Máximo</span>
              <strong class="privacy-value">${Utils.formatarMoeda(orc.limite)}</strong>
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); margin-top: 1rem; padding-top: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.8rem; font-weight: 600; color: ${perc >= 100 ? 'var(--danger)' : 'var(--text-secondary)'};">
              ${statusTexto}
            </span>
            <button class="btn btn-secondary btn-sm" onclick="Orcamento.excluir('${orc.id}')" title="Remover Limite">${Utils.icone('lixeira', 15)}</button>
          </div>
        </div>
      `;
    }).join('');
  },

  excluir(id) {
    if (confirm('Deseja remover este limite de orçamento?')) {
      State.excluirOrcamento(id);
      Utils.notificar('Limite de orçamento removido.', 'info');
    }
  },

  abrirModalDefinirOrcamento() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Definir Limite de Gastos por Categoria';
    modalBody.innerHTML = `
      <form id="form-cadastrar-orcamento">
        <div class="form-group">
          <label class="form-label">Categoria *</label>
          <select id="orc-categoria" class="form-control" required>
            ${Despesas.gerarOpcoesCategoria('Mercado')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Limite Mensal Máximo (R$) *</label>
          <input type="number" step="0.01" id="orc-limite" class="form-control" placeholder="Ex: 800,00" required>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Limite</button>
        </div>
      </form>
    `;

    document.getElementById('form-cadastrar-orcamento').addEventListener('submit', (e) => {
      e.preventDefault();
      const categoria = document.getElementById('orc-categoria').value;
      const limite = Utils.paraCentavos(document.getElementById('orc-limite').value);

      if (limite <= 0) {
        alert('Informe um limite válido maior que zero.');
        return;
      }

      State.definirOrcamento(categoria, limite);
      Utils.notificar(`Orçamento de ${categoria} salvo com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnNovo = document.getElementById('btn-definir-orcamento');
    if (btnNovo) btnNovo.addEventListener('click', () => this.abrirModalDefinirOrcamento());
  }
};