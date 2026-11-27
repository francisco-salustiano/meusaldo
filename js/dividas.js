/**
 * MEUSALDO 2.0 - CONTROLE DE DÍVIDAS E FINANCIAMENTOS
 */

const Dividas = {
  renderizar(dados) {
    const tbody = document.getElementById('tabela-dividas-corpo');
    const cardsGrid = document.getElementById('cards-dividas-grid');
    if (!tbody || !dados) return;

    const totalDevedor = Calculations.calcularTotalDividas(dados);
    const totalOriginal = dados.dividas.reduce((a, b) => a + (b.valorOriginal || 0), 0);
    const totalPago = Math.max(0, totalOriginal - totalDevedor);

    const dividasAtivas = (dados.dividas || []).filter(
      d => d.status === 'ativa' && (d.saldoDevedor || 0) > 0 && (d.parcelasPagas || 0) < (d.totalParcelas || 0)
    );

    let dataLiberdadeTexto = 'Livre de dívidas';
    let dataLiberdadeSub = 'Nenhuma obrigação pendente';

    if (dividasAtivas.length > 0) {
      const maiorPrazoRestante = Math.max(
        ...dividasAtivas.map(d => Math.max(1, (d.totalParcelas || 0) - (d.parcelasPagas || 0)))
      );
      const hoje = new Date();
      const dataAlvo = new Date(hoje.getFullYear(), hoje.getMonth() + maiorPrazoRestante, 1);
      const mesIsoAlvo = `${dataAlvo.getFullYear()}-${String(dataAlvo.getMonth() + 1).padStart(2, '0')}`;

      dataLiberdadeTexto = Utils.formatarNomeMes(mesIsoAlvo);
      dataLiberdadeSub = `Em ${maiorPrazoRestante} ${maiorPrazoRestante === 1 ? 'mês' : 'meses'} no ritmo atual`;
    }

    if (cardsGrid) {
      cardsGrid.innerHTML = `
        <div class="stat-card danger">
          <div class="stat-card-header">
            <span class="stat-card-title">Saldo Devedor Total</span>
            <div class="stat-card-icon">${Utils.icone('descer', 18)}</div>
          </div>
          <div class="stat-card-value privacy-value">${Utils.formatarMoeda(totalDevedor)}</div>
          <div class="stat-card-caption">Obrigação futura total</div>
        </div>

        <div class="stat-card success">
          <div class="stat-card-header">
            <span class="stat-card-title">Total já Amortizado</span>
            <div class="stat-card-icon">${Utils.icone('sucesso', 18)}</div>
          </div>
          <div class="stat-card-value privacy-value">${Utils.formatarMoeda(totalPago)}</div>
          <div class="stat-card-caption">Montante quitado</div>
        </div>

        <div class="stat-card info">
          <div class="stat-card-header">
            <span class="stat-card-title">Previsão de Quitação</span>
            <div class="stat-card-icon">${Utils.icone('bandeira', 18)}</div>
          </div>
          <div class="stat-card-value" style="font-size: 1.35rem;">${dataLiberdadeTexto}</div>
          <div class="stat-card-caption">${dataLiberdadeSub}</div>
        </div>
      `;

      this.renderizarEstrategiaQuitacao(cardsGrid, dividasAtivas);
    }

    if (dados.dividas.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhuma dívida ou financiamento registrado. Parabéns!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = dados.dividas.map(d => {
      const percPago = Math.min(100, Math.round((d.parcelasPagas / d.totalParcelas) * 100)) || 0;
      const isQuitada = d.saldoDevedor <= 0 || d.parcelasPagas >= d.totalParcelas;

      return `
        <tr>
          <td>
            <strong>${d.nome}</strong>
            ${isQuitada ? '<span class="badge badge-success" style="margin-left: 6px;">Quitada</span>' : ''}
          </td>
          <td style="color: var(--text-secondary);">${d.credor}</td>
          <td class="val-negative privacy-value" style="font-weight: 700;">
            ${isQuitada ? 'R$ 0,00' : Utils.formatarMoeda(d.saldoDevedor)}
          </td>
          <td>
            ${d.parcelasPagas} de ${d.totalParcelas} (${percPago}%)
            <div class="progress-container" style="height: 5px; max-width: 120px;">
              <div class="progress-bar ${isQuitada ? 'success' : 'primary'}" style="width: ${percPago}%"></div>
            </div>
          </td>
          <td class="privacy-value">${Utils.formatarMoeda(d.valorParcela)}</td>
          <td>Dia ${d.diaVencimento}</td>
          <td>
            <div style="display: flex; gap: 0.35rem;">
              ${!isQuitada ? `
                <button class="btn btn-success btn-sm" onclick="Dividas.pagarParcela('${d.id}')" title="Amortizar Parcela">
                  Amortizar
                </button>
              ` : ''}
              <button class="btn btn-secondary btn-sm" onclick="Dividas.abrirModalEdicao('${d.id}')" title="Editar Dívida">${Utils.icone('editar', 14)}</button>
              <button class="btn btn-secondary btn-sm" onclick="Dividas.excluir('${d.id}')" title="Excluir Dívida">${Utils.icone('excluir', 14)}</button>
              <button class="btn btn-secondary btn-sm" onclick="Dividas.abrirModalHistorico('${d.id}')" title="Ver Histórico">${Utils.icone('historico', 14)}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  renderizarEstrategiaQuitacao(cardsGrid, dividasAtivas) {
    let container = document.getElementById('estrategia-dividas-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'estrategia-dividas-container';
      cardsGrid.insertAdjacentElement('afterend', container);
    }

    if (!dividasAtivas || dividasAtivas.length === 0) {
      container.innerHTML = '';
      return;
    }

    const bolaDeNeve = [...dividasAtivas].sort((a, b) => (a.saldoDevedor || 0) - (b.saldoDevedor || 0))[0];

    const maiorAlivio = [...dividasAtivas].sort((a, b) => {
      if ((b.valorParcela || 0) !== (a.valorParcela || 0)) {
        return (b.valorParcela || 0) - (a.valorParcela || 0);
      }
      return (b.saldoDevedor || 0) - (a.saldoDevedor || 0);
    })[0];

    const parcelasRestBola = Math.max(0, (bolaDeNeve.totalParcelas || 0) - (bolaDeNeve.parcelasPagas || 0));

    if (dividasAtivas.length === 1) {
      container.innerHTML = `
        <div class="smart-summary" style="margin-bottom: 1.5rem;">
          <div class="smart-summary-icon">${Utils.icone('alvo', 20)}</div>
          <div class="smart-summary-text">
            <strong>Foco de Quitação:</strong> Concentre amortizações extras em <strong>${bolaDeNeve.nome}</strong>
            (restam <strong>${parcelasRestBola} parcela(s)</strong> / <strong class="privacy-value">${Utils.formatarMoeda(bolaDeNeve.saldoDevedor)}</strong>).
            Ao quitá-la, você libera <strong class="privacy-value">${Utils.formatarMoeda(bolaDeNeve.valorParcela)}/mês</strong> no seu orçamento.
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="smart-summary" style="margin-bottom: 0; border-color: rgba(6, 182, 212, 0.35);">
          <div class="smart-summary-icon" style="color: var(--info);">${Utils.icone('floco', 20)}</div>
          <div class="smart-summary-text">
            <strong>Bola de Neve (Alívio Rápido):</strong> Comece por <strong>${bolaDeNeve.nome}</strong> — é o menor saldo devedor
            (<strong class="privacy-value">${Utils.formatarMoeda(bolaDeNeve.saldoDevedor)}</strong>, faltam ${parcelasRestBola}x).
            Quitá-la primeiro reduz rapidamente o número de contas.
          </div>
        </div>

        <div class="smart-summary" style="margin-bottom: 0; border-color: rgba(245, 158, 11, 0.35);">
          <div class="smart-summary-icon" style="color: var(--warning);">${Utils.icone('raio', 20)}</div>
          <div class="smart-summary-text">
            <strong>Maior Alívio Mensal (Avalanche):</strong> Priorize <strong>${maiorAlivio.nome}</strong> — tem a maior parcela
            (<strong class="privacy-value">${Utils.formatarMoeda(maiorAlivio.valorParcela)}/mês</strong>).
            Eliminá-la gera o maior aumento imediato na sua sobra mensal.
          </div>
        </div>
      </div>
    `;
  },

  pagarParcela(id) {
    const divida = State.dados.dividas.find(d => d.id === id);
    if (!divida) return;

    if (divida.saldoDevedor <= 0 || divida.parcelasPagas >= divida.totalParcelas) {
      Utils.notificar('Esta dívida já foi completamente quitada!', 'info');
      return;
    }

    if (confirm(`Confirmar o pagamento de 1 parcela de ${Utils.formatarMoeda(divida.valorParcela)} para ${divida.nome}? Isso debitará o valor do seu saldo disponível.`)) {
      const novoSaldo = Math.max(0, divida.saldoDevedor - divida.valorParcela);
      const novasParcelasPagas = divida.parcelasPagas + 1;

      if (!State.dados.pagamentosDividas) State.dados.pagamentosDividas = [];
      State.dados.pagamentosDividas.push({
        id: Utils.gerarId('pag_div'),
        dividaId: id,
        valor: divida.valorParcela,
        data: Utils.hojeIso()
      });

      State.atualizarDivida(id, {
        saldoDevedor: novoSaldo,
        parcelasPagas: novasParcelasPagas,
        status: novoSaldo === 0 ? 'quitada' : 'ativa'
      });

      Utils.notificar(`Parcela de ${Utils.formatarMoeda(divida.valorParcela)} paga! Saldo atualizado.`, 'success');
    }
  },

  excluir(id) {
    if (confirm('Deseja realmente excluir este registro de dívida?')) {
      State.excluirDivida(id);
      Utils.notificar('Dívida excluída.', 'info');
    }
  },

  abrirModalEdicao(id) {
    const divida = State.dados.dividas.find(d => d.id === id);
    if (!divida) return;

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Editar Dívida ou Financiamento';
    modalBody.innerHTML = `
      <form id="form-editar-divida">
        <div class="form-group">
          <label class="form-label">Nome / Motivo *</label>
          <input type="text" id="edit-div-nome" class="form-control" value="${divida.nome}" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Credor / Banco *</label>
            <input type="text" id="edit-div-credor" class="form-control" value="${divida.credor}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Valor Original (R$) *</label>
            <input type="number" step="0.01" id="edit-div-original" class="form-control" value="${(divida.valorOriginal / 100).toFixed(2)}" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Total de Parcelas *</label>
            <input type="number" min="1" id="edit-div-total" class="form-control" value="${divida.totalParcelas}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Parcelas já Pagas *</label>
            <input type="number" min="0" id="edit-div-pagas" class="form-control" value="${divida.parcelasPagas}" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor da Parcela Mensal (R$) *</label>
            <input type="number" step="0.01" id="edit-div-valor-parcela" class="form-control" value="${(divida.valorParcela / 100).toFixed(2)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Dia de Vencimento *</label>
            <input type="number" min="1" max="31" id="edit-div-dia" class="form-control" value="${divida.diaVencimento}" required>
          </div>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;

    document.getElementById('form-editar-divida').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('edit-div-nome').value.trim();
      const credor = document.getElementById('edit-div-credor').value.trim();
      const valorOriginal = Utils.paraCentavos(document.getElementById('edit-div-original').value);
      const totalParcelas = parseInt(document.getElementById('edit-div-total').value, 10);
      const parcelasPagas = parseInt(document.getElementById('edit-div-pagas').value, 10);
      const valorParcela = Utils.paraCentavos(document.getElementById('edit-div-valor-parcela').value);
      const diaVencimento = parseInt(document.getElementById('edit-div-dia').value, 10);

      const parcelasRestantes = Math.max(0, totalParcelas - parcelasPagas);
      const saldoDevedor = valorParcela * parcelasRestantes;

      State.atualizarDivida(id, {
        nome,
        credor,
        valorOriginal,
        saldoDevedor,
        totalParcelas,
        parcelasPagas,
        valorParcela,
        diaVencimento,
        status: saldoDevedor === 0 ? 'quitada' : 'ativa'
      });

      Utils.notificar(`Dívida "${nome}" atualizada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  abrirModalHistorico(dividaId) {
    const pagamentos = (State.dados.pagamentosDividas || []).filter(p => p.dividaId === dividaId);
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Histórico de Pagamentos da Dívida';
    if (pagamentos.length === 0) {
      modalBody.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 1.5rem;">Nenhum pagamento registrado para esta dívida.</p>`;
    } else {
      const ordenado = pagamentos.slice().sort((a, b) => new Date(b.data) - new Date(a.data));
      let html = `<table class="data-table">
        <thead>
          <tr>
            <th>Data</th>
            <th>Valor</th>
          </tr>
        </thead>
        <tbody>`;
      ordenado.forEach(p => {
        html += `<tr>
          <td>${Utils.formatarDataBr(p.data)}</td>
          <td>${Utils.formatarMoeda(p.valor)}</td>
        </tr>`;
      });
      html += `</tbody></table>`;
      modalBody.innerHTML = html;
    }
    modalContainer.classList.add('active');
  },

  abrirModalDivida() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Registrar Nova Dívida ou Empréstimo';
    modalBody.innerHTML = `
      <form id="form-cadastrar-divida">
        <div class="form-group">
          <label class="form-label">Nome / Motivo da Dívida *</label>
          <input type="text" id="div-nome" class="form-control" placeholder="Ex: Empréstimo Reforma, Financiamento Carro" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Credor / Banco *</label>
            <input type="text" id="div-credor" class="form-control" placeholder="Ex: Santander, Caixa" required>
          </div>
          <div class="form-group">
            <label class="form-label">Valor Original (R$) *</label>
            <input type="number" step="0.01" id="div-original" class="form-control" placeholder="0,00" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Total de Parcelas *</label>
            <input type="number" min="1" id="div-total-parcelas" class="form-control" value="12" required>
          </div>
          <div class="form-group">
            <label class="form-label">Parcelas já Pagas</label>
            <input type="number" min="0" id="div-pagas" class="form-control" value="0" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor da Parcela Mensal (R$) *</label>
            <input type="number" step="0.01" id="div-valor-parcela" class="form-control" placeholder="0,00" required>
          </div>
          <div class="form-group">
            <label class="form-label">Dia de Vencimento Mensal *</label>
            <input type="number" min="1" max="31" id="div-dia-venc" class="form-control" value="10" required>
          </div>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Dívida</button>
        </div>
      </form>
    `;

    document.getElementById('form-cadastrar-divida').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('div-nome').value.trim();
      const credor = document.getElementById('div-credor').value.trim();
      const valorOriginal = Utils.paraCentavos(document.getElementById('div-original').value);
      const totalParcelas = parseInt(document.getElementById('div-total-parcelas').value, 10);
      const parcelasPagas = parseInt(document.getElementById('div-pagas').value, 10);
      const valorParcela = Utils.paraCentavos(document.getElementById('div-valor-parcela').value);
      const diaVencimento = parseInt(document.getElementById('div-dia-venc').value, 10);

      const parcelasRestantes = Math.max(0, totalParcelas - parcelasPagas);
      const saldoDevedor = valorParcela * parcelasRestantes;

      State.adicionarDivida({
        id: Utils.gerarId('div'),
        nome,
        credor,
        valorOriginal,
        saldoDevedor,
        totalParcelas,
        parcelasPagas,
        valorParcela,
        diaVencimento,
        status: saldoDevedor === 0 ? 'quitada' : 'ativa'
      });

      Utils.notificar(`Dívida "${nome}" cadastrada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnNovo = document.getElementById('btn-nova-divida');
    if (btnNovo) btnNovo.addEventListener('click', () => this.abrirModalDivida());
  }
};