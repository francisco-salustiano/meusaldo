/**
 * MEUSALDO 2.0 - CONTROLE DE CARTÕES DE CRÉDITO E FATURAS
 */

const Cartoes = {
  // Helper: retorna a referência do mês corrente (YYYY-MM)
  obterMesReferencia() {
    return State.dados.config.mesReferencia || Utils.mesAtualIso().substring(0, 7);
  },

  // Helper: verifica se a compra pertence à fatura do mês informado
  compraPertenceFaturaCorrente(comp, cartao, mesRef) {
    return Calculations.compraPertenceFaturaMes(comp, cartao, mesRef);
  },

  renderizar(dados) {
    const grid = document.getElementById('cards-cartoes-grid');
    if (!grid || !dados) return;

    if (dados.cartoes.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 2rem;">
          Nenhum cartão cadastrado ainda. Clique em "+ Cadastrar Cartão".
        </div>
      `;
      return;
    }

    grid.innerHTML = dados.cartoes.map(c => {
      // Filtrar compras ativas vinculadas a este cartão
      const comprasAtivas = (dados.comprasCartao || []).filter(comp => comp.cartaoId === c.id && comp.status === 'ativa');
      const mesRef = this.obterMesReferencia();
      const comprasFaturaCorrente = comprasAtivas.filter(comp => this.compraPertenceFaturaCorrente(comp, c, mesRef));
      
      // Calcular comprometimento total (assinaturas fixas consomem apenas 1 mês do limite)
      const limiteUtilizado = comprasAtivas.reduce((acum, comp) => {
        if (comp.fixa) return acum + (comp.valorParcela || 0);
        const parcelasRestantes = (comp.totalParcelas - comp.parcelaAtual + 1);
        return acum + (comp.valorParcela * parcelasRestantes);
      }, 0);

      // Valor da fatura atual do mês (apenas a parcela daquele mês)
      const valorFaturaAtual = comprasFaturaCorrente.reduce((acum, comp) => acum + comp.valorParcela, 0);

      const limiteDisponivel = Math.max(0, c.limiteTotal - limiteUtilizado);
      const percUtilizado = Math.min(100, Math.round((limiteUtilizado / c.limiteTotal) * 100));

      let progressClass = 'success';
      if (percUtilizado > 80) progressClass = 'danger';
      else if (percUtilizado > 50) progressClass = 'warning';

      return `
        <div class="panel" style="border-top: 4px solid ${c.cor || 'var(--primary)'}; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
              <div>
                <h4 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 2px;">${c.nome}</h4>
                <span style="font-size: 0.8rem; color: var(--text-muted);">${c.instituicao}</span>
              </div>
              <div style="display: flex; gap: 0.35rem;">
                <button class="btn btn-secondary btn-sm" onclick="Cartoes.abrirModalEdicaoCartao('${c.id}')" title="Editar Cartão">${Utils.icone('editar', 14)}</button>
                <button class="btn btn-secondary btn-sm" onclick="Cartoes.excluirCartao('${c.id}')" title="Excluir Cartão">${Utils.icone('excluir', 14)}</button>
              </div>
            </div>

            <div style="margin-bottom: 0.75rem;">
              <span class="badge badge-info" style="font-size: 0.75rem;">Fecha dia ${c.diaFechamento} • Vence dia ${c.diaVencimento}</span>
            </div>

            <div style="margin-bottom: 1rem;">
              <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 4px;">
                <span style="color: var(--text-secondary);">Limite Comprometido</span>
                <strong class="privacy-value">${Utils.formatarMoeda(limiteUtilizado)} (${percUtilizado}%)</strong>
              </div>
              <div class="progress-container">
                <div class="progress-bar ${progressClass}" style="width: ${percUtilizado}%"></div>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted);">
                <span>Disponível: <strong class="privacy-value" style="color: var(--text-primary);">${Utils.formatarMoeda(limiteDisponivel)}</strong></span>
                <span>Total: <span class="privacy-value">${Utils.formatarMoeda(c.limiteTotal)}</span></span>
              </div>
            </div>

            <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);">Compras Ativas (${comprasAtivas.length}):</div>
                <button class="btn btn-secondary btn-sm" style="font-size: 0.75rem; padding: 0.2rem 0.5rem;" onclick="Cartoes.abrirModalHistoricoCompras('${c.id}')">Ver Todas</button>
              </div>
              ${comprasAtivas.length === 0 ? '<div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">Nenhuma compra em aberto.</div>' : ''}
              <div style="display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 0.85rem;">
                ${comprasAtivas.slice(0, 3).map(comp => `
                  <div style="display: flex; justify-content: space-between; font-size: 0.8rem; padding: 0.2rem 0; border-bottom: 1px dashed var(--border-subtle);">
                    <span>${comp.descricao} ${comp.fixa ? `<span style="color: var(--info);">${Utils.icone('recorrente', 12)}</span>` : ''} (${comp.parcelaAtual}/${comp.totalParcelas}x)</span>
                    <span class="privacy-value" style="font-weight: 600;">${Utils.formatarMoeda(comp.valorParcela)}/mês</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.75rem; margin-top: 0.5rem;">
            ${valorFaturaAtual > 0 ? `
              <button class="btn btn-primary btn-sm" style="width: 100%;" onclick="Cartoes.pagarFatura('${c.id}')">
                ${Utils.icone('cartao', 15)} Pagar Fatura do Mês (${Utils.formatarMoeda(valorFaturaAtual)})
              </button>
            ` : `
              <div style="text-align: center; font-size: 0.8rem; color: var(--success); font-weight: 600; padding: 0.35rem 0; display: flex; align-items: center; justify-content: center; gap: 0.35rem;">
                ${Utils.icone('sucesso', 14)} Nenhuma fatura pendente
              </div>
            `}
          </div>
        </div>
      `;
    }).join('');
  },

  pagarFatura(cartaoId, mesRefOpcional) {
    const cartao = State.dados.cartoes.find(c => c.id === cartaoId);
    if (!cartao) return;

    const mesRef = mesRefOpcional || this.obterMesReferencia();
    const comprasAtivas = (State.dados.comprasCartao || []).filter(comp => comp.cartaoId === cartaoId && comp.status === 'ativa');
    const comprasFaturaCorrente = comprasAtivas.filter(comp => this.compraPertenceFaturaCorrente(comp, cartao, mesRef));
    const totalFatura = comprasFaturaCorrente.reduce((acum, comp) => acum + comp.valorParcela, 0);

    if (totalFatura <= 0) {
      Utils.notificar('Este cartão não possui fatura em aberto.', 'info');
      return;
    }

    if (confirm(`Confirmar o pagamento da fatura de ${Utils.formatarMoeda(totalFatura)} do ${cartao.nome}? Isso debitará o valor do seu saldo atual disponível.`)) {
      if (!State.dados.faturasPagas) State.dados.faturasPagas = [];

      State.dados.faturasPagas.push({
        id: Utils.gerarId('fat_paga'),
        cartaoId,
        valor: totalFatura,
        data: Utils.hojeIso(),
        mesReferencia: mesRef
      });

      comprasFaturaCorrente.forEach(comp => {
        if (comp.parcelaAtual >= comp.totalParcelas) {
          comp.status = 'quitada';
        } else {
          comp.parcelaAtual += 1;
        }
      });

      State.notificar();
      Utils.notificar(`Fatura do ${cartao.nome} paga com sucesso! Limite restaurado.`, 'success');
    }
  },

  abrirModalHistoricoCompras(cartaoId) {
    const cartao = State.dados.cartoes.find(c => c.id === cartaoId);
    if (!cartao) return;

    const compras = (State.dados.comprasCartao || []).filter(comp => comp.cartaoId === cartaoId);

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = `Compras no ${cartao.nome}`;
    
    let html = '';
    if (compras.length === 0) {
      html = '<p style="color: var(--text-muted); text-align: center; padding: 1.5rem;">Nenhuma compra cadastrada neste cartão.</p>';
    } else {
      html = `
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Parcelas</th>
                <th>Valor Parcela</th>
                <th>Total</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${compras.map(comp => `
                <tr>
                  <td>
                    <strong>${comp.descricao}</strong>
                    ${comp.fixa ? `<span class="badge badge-info" style="margin-left: 6px; font-size: 0.7rem;">${Utils.icone('recorrente', 11)} Fixa</span>` : ''}
                  </td>
                  <td>${comp.parcelaAtual}/${comp.totalParcelas}</td>
                  <td>${Utils.formatarMoeda(comp.valorParcela)}</td>
                  <td>${comp.fixa ? `${Utils.formatarMoeda(comp.valorParcela)}/mês` : Utils.formatarMoeda(comp.valorTotal)}</td>
                  <td><span class="badge ${comp.status === 'quitada' ? 'badge-success' : 'badge-warning'}">${comp.status}</span></td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="Cartoes.excluirCompra('${comp.id}')" title="Excluir Compra">${Utils.icone('excluir', 14)}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    html += `
      <div class="modal-footer" style="padding: 1rem 0 0; border-top: none; margin-top: 1rem;">
        <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Fechar</button>
      </div>
    `;

    modalBody.innerHTML = html;
    modalContainer.classList.add('active');
  },

  excluirCompra(id) {
    if (confirm('Deseja realmente excluir esta compra do cartão?')) {
      const compra = State.dados.comprasCartao?.find(c => c.id === id);
      const cartaoId = compra?.cartaoId;
      State.excluirCompraCartao(id);
      if (cartaoId) {
        Cartoes.abrirModalHistoricoCompras(cartaoId);
      }
      Utils.notificar('Compra removida do cartão.', 'info');
    }
  },

  excluirCartao(id) {
    if (confirm('Deseja realmente excluir este cartão e todas as compras associadas?')) {
      State.excluirCartao(id);
      Utils.notificar('Cartão excluído com sucesso.', 'info');
    }
  },

  abrirModalEdicaoCartao(id) {
    const cartao = State.dados.cartoes.find(c => c.id === id);
    if (!cartao) return;

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Editar Cartão de Crédito';
    modalBody.innerHTML = `
      <form id="form-editar-cartao">
        <div class="form-group">
          <label class="form-label">Nome do Cartão *</label>
          <input type="text" id="edit-cart-nome" class="form-control" value="${cartao.nome}" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Banco / Instituição *</label>
            <input type="text" id="edit-cart-banco" class="form-control" value="${cartao.instituicao}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Limite Total (R$) *</label>
            <input type="number" step="0.01" id="edit-cart-limite" class="form-control" value="${(cartao.limiteTotal / 100).toFixed(2)}" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Dia de Fechamento *</label>
            <input type="number" min="1" max="31" id="edit-cart-fechamento" class="form-control" value="${cartao.diaFechamento}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Dia de Vencimento *</label>
            <input type="number" min="1" max="31" id="edit-cart-vencimento" class="form-control" value="${cartao.diaVencimento}" required>
          </div>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;

    document.getElementById('form-editar-cartao').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('edit-cart-nome').value.trim();
      const instituicao = document.getElementById('edit-cart-banco').value.trim();
      const limiteTotal = Utils.paraCentavos(document.getElementById('edit-cart-limite').value);
      const diaFechamento = parseInt(document.getElementById('edit-cart-fechamento').value, 10);
      const diaVencimento = parseInt(document.getElementById('edit-cart-vencimento').value, 10);

      State.atualizarCartao(id, {
        nome,
        instituicao,
        limiteTotal,
        diaFechamento,
        diaVencimento
      });

      Utils.notificar(`Cartão "${nome}" atualizado com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  abrirModalCartao() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    if (!modalTitle || !modalBody || !modalContainer) return;

    modalTitle.textContent = 'Cadastrar Cartão de Crédito';
    modalBody.innerHTML = `
      <form id="form-cadastrar-cartao">
        <div class="form-group">
          <label class="form-label">Nome do Cartão *</label>
          <input type="text" id="cart-nome" class="form-control" placeholder="Ex: Nubank Roxinho, C6 Platinum" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Banco / Instituição *</label>
            <input type="text" id="cart-banco" class="form-control" placeholder="Ex: Nubank, Itaú" required>
          </div>
          <div class="form-group">
            <label class="form-label">Limite Total (R$) *</label>
            <input type="number" step="0.01" id="cart-limite" class="form-control" placeholder="0,00" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Dia de Fechamento *</label>
            <input type="number" min="1" max="31" id="cart-fechamento" class="form-control" placeholder="Ex: 20" required>
          </div>
          <div class="form-group">
            <label class="form-label">Dia de Vencimento *</label>
            <input type="number" min="1" max="31" id="cart-vencimento" class="form-control" placeholder="Ex: 27" required>
          </div>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Cartão</button>
        </div>
      </form>
    `;

    document.getElementById('form-cadastrar-cartao').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('cart-nome').value.trim();
      const instituicao = document.getElementById('cart-banco').value.trim();
      const limiteTotal = Utils.paraCentavos(document.getElementById('cart-limite').value);
      const diaFechamento = parseInt(document.getElementById('cart-fechamento').value, 10);
      const diaVencimento = parseInt(document.getElementById('cart-vencimento').value, 10);

      State.adicionarCartao({
        id: Utils.gerarId('cart'),
        nome,
        instituicao,
        limiteTotal,
        diaFechamento,
        diaVencimento,
        cor: '#3b82f6'
      });

      Utils.notificar(`Cartão "${nome}" cadastrado com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  abrirModalCompra() {
    if (State.dados.cartoes.length === 0) {
      alert('Cadastre um cartão de crédito antes de lançar compras.');
      return;
    }

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Lançar Compra no Cartão';
    modalBody.innerHTML = `
      <form id="form-cadastrar-compra-cartao">
        <div class="form-group">
          <label class="form-label">Cartão *</label>
          <select id="comp-cartao-id" class="form-control" required>
            ${State.dados.cartoes.map(c => `<option value="${c.id}">${c.nome} (${c.instituicao})</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Descrição da Compra *</label>
          <input type="text" id="comp-descricao" class="form-control" placeholder="Ex: Monitor Gamer, Passagem Aérea" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor Total (R$) *</label>
            <input type="number" step="0.01" id="comp-valor-total" class="form-control" placeholder="0,00" required>
          </div>
          <div class="form-group">
            <label class="form-label">Número de Parcelas *</label>
            <input type="number" min="1" max="36" id="comp-parcelas" class="form-control" value="1" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Categoria *</label>
          <select id="comp-categoria" class="form-control" required>
            ${Despesas.gerarOpcoesCategoria('Mercado')}
          </select>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Registrar Compra</button>
        </div>
      </form>
    `;

    document.getElementById('form-cadastrar-compra-cartao').addEventListener('submit', (e) => {
      e.preventDefault();
      const cartaoId = document.getElementById('comp-cartao-id').value;
      const descricao = document.getElementById('comp-descricao').value.trim();
      const valorTotal = Utils.paraCentavos(document.getElementById('comp-valor-total').value);
      const totalParcelas = parseInt(document.getElementById('comp-parcelas').value, 10);
      const categoria = document.getElementById('comp-categoria').value;

      const valorParcela = Math.round(valorTotal / totalParcelas);

      State.adicionarCompraCartao({
        id: Utils.gerarId('comp'),
        cartaoId,
        descricao,
        valorTotal,
        totalParcelas,
        parcelaAtual: 1,
        valorParcela,
        categoria,
        dataCompra: Utils.hojeIso(),
        status: 'ativa'
      });

      Utils.notificar(`Compra "${descricao}" registrada no cartão!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnNovo = document.getElementById('btn-novo-cartao');
    const btnCompra = document.getElementById('btn-nova-compra-cartao');
    if (btnNovo) btnNovo.addEventListener('click', () => this.abrirModalCartao());
    if (btnCompra) btnCompra.addEventListener('click', () => this.abrirModalCompra());
  }
};