/**
 * MEUSALDO 2.0 - METAS E RESERVAS FINANCEIRAS
 * Permite estabelecer objetivos, registrar aportes, retiradas e acompanhar o progresso.
 */

const Metas = {
  renderizar(dados) {
    const grid = document.getElementById('grid-metas');
    if (!grid || !dados) return;

    if (dados.metas.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 2rem;">
          Nenhuma meta cadastrada. Defina seus objetivos clicando em "+ Nova Meta".
        </div>
      `;
      return;
    }

    grid.innerHTML = dados.metas.map(m => {
      const perc = Math.min(100, Math.round((m.valorAcumulado / m.valorDesejado) * 100)) || 0;
      const restante = Math.max(0, m.valorDesejado - m.valorAcumulado);
      const isConcluida = m.valorAcumulado >= m.valorDesejado;

      return `
        <div class="panel" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <div>
                <h4 style="font-size: 1.1rem; font-weight: 700;">${m.nome}</h4>
                <div style="display: flex; gap: 0.4rem; align-items: center; margin-top: 2px;">
                  <span class="badge badge-info">${m.categoria}</span>
                  ${isConcluida ? '<span class="badge badge-success">Concluída</span>' : ''}
                </div>
              </div>
              <div style="text-align: right;">
                <span style="font-size: 1.25rem; font-weight: 800; color: ${isConcluida ? 'var(--success)' : 'var(--primary)'};">${perc}%</span>
              </div>
            </div>

            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem;">
              ${m.descricao || 'Meta financeira planejada.'}
            </p>

            <div class="progress-container" style="height: 10px;">
              <div class="progress-bar ${isConcluida ? 'success' : 'primary'}" style="width: ${perc}%"></div>
            </div>

            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-top: 0.75rem;">
              <div>
                <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">Acumulado</span>
                <strong class="privacy-value val-positive">${Utils.formatarMoeda(m.valorAcumulado)}</strong>
              </div>
              <div style="text-align: right;">
                <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">Objetivo</span>
                <strong class="privacy-value">${Utils.formatarMoeda(m.valorDesejado)}</strong>
              </div>
            </div>

            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem;">
              Prazo limite: <strong>${Utils.formatarDataBr(m.dataLimite)}</strong>
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); margin-top: 1rem; padding-top: 0.75rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <span style="font-size: 0.8rem; font-weight: 600; color: ${isConcluida ? 'var(--success)' : 'var(--text-secondary)'};">
              ${restante > 0 ? `Faltam ${Utils.formatarMoeda(restante)}` : 'Objetivo Atingido!'}
            </span>
            <div style="display: flex; gap: 0.35rem;">
              <button class="btn btn-primary btn-sm" onclick="Metas.aportar('${m.id}')" title="Guardar Dinheiro">+ Guardar</button>
              ${m.valorAcumulado > 0 ? `
                <button class="btn btn-secondary btn-sm" onclick="Metas.retirar('${m.id}')" title="Resgatar Valor">- Retirar</button>
              ` : ''}
              <button class="btn btn-secondary btn-sm" onclick="Metas.abrirModalEdicao('${m.id}')" title="Editar Meta">${Utils.icone('editar', 14)}</button>
              <button class="btn btn-secondary btn-sm" onclick="Metas.excluir('${m.id}')" title="Excluir Meta">${Utils.icone('excluir', 14)}</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  aportar(id) {
    const meta = State.dados.metas.find(m => m.id === id);
    if (!meta) return;

    const valorStr = prompt(`Quanto deseja guardar para a meta "${meta.nome}"? (R$)`);
    if (!valorStr) return;

    const valorCentavos = Utils.paraCentavos(valorStr);
    if (valorCentavos <= 0) {
      alert('Informe um valor válido maior que zero.');
      return;
    }

    State.atualizarMeta(id, {
      valorAcumulado: meta.valorAcumulado + valorCentavos
    });
    Utils.notificar(`Aporte de ${Utils.formatarMoeda(valorCentavos)} registrado em "${meta.nome}"!`, 'success');
  },

  retirar(id) {
    const meta = State.dados.metas.find(m => m.id === id);
    if (!meta) return;

    const valorStr = prompt(`Quanto deseja retirar da meta "${meta.nome}"? Disponível: ${Utils.formatarMoeda(meta.valorAcumulado)}`);
    if (!valorStr) return;

    const valorCentavos = Utils.paraCentavos(valorStr);
    if (valorCentavos <= 0) {
      alert('Informe um valor válido.');
      return;
    }

    if (valorCentavos > meta.valorAcumulado) {
      alert('Você não pode retirar um valor superior ao montante já acumulado nesta meta.');
      return;
    }

    State.atualizarMeta(id, {
      valorAcumulado: meta.valorAcumulado - valorCentavos
    });
    Utils.notificar(`Retirada de ${Utils.formatarMoeda(valorCentavos)} efetuada em "${meta.nome}".`, 'info');
  },

  excluir(id) {
    if (confirm('Deseja excluir esta meta?')) {
      State.excluirMeta(id);
      Utils.notificar('Meta excluída.', 'info');
    }
  },

  abrirModalEdicao(id) {
    const meta = State.dados.metas.find(m => m.id === id);
    if (!meta) return;

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Editar Meta Financeira';
    modalBody.innerHTML = `
      <form id="form-editar-meta">
        <div class="form-group">
          <label class="form-label">Nome do Objetivo *</label>
          <input type="text" id="edit-meta-nome" class="form-control" value="${meta.nome}" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor Alvo (R$) *</label>
            <input type="number" step="0.01" id="edit-meta-desejado" class="form-control" value="${(meta.valorDesejado / 100).toFixed(2)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Valor Já Acumulado (R$) *</label>
            <input type="number" step="0.01" id="edit-meta-acumulado" class="form-control" value="${(meta.valorAcumulado / 100).toFixed(2)}" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select id="edit-meta-categoria" class="form-control" required>
              <option value="Segurança" ${meta.categoria === 'Segurança' ? 'selected' : ''}>Reserva de Emergência / Segurança</option>
              <option value="Bens" ${meta.categoria === 'Bens' ? 'selected' : ''}>Bens Materiais</option>
              <option value="Viagem" ${meta.categoria === 'Viagem' ? 'selected' : ''}>Viagem</option>
              <option value="Carreira" ${meta.categoria === 'Carreira' ? 'selected' : ''}>Carreira / Educação</option>
              <option value="Investimento" ${meta.categoria === 'Investimento' ? 'selected' : ''}>Investimentos</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Data Limite Desejada *</label>
            <input type="date" id="edit-meta-data" class="form-control" value="${meta.dataLimite}" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Descrição (Opcional)</label>
          <input type="text" id="edit-meta-desc" class="form-control" value="${meta.descricao || ''}">
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;

    document.getElementById('form-editar-meta').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('edit-meta-nome').value.trim();
      const valorDesejado = Utils.paraCentavos(document.getElementById('edit-meta-desejado').value);
      const valorAcumulado = Utils.paraCentavos(document.getElementById('edit-meta-acumulado').value);
      const categoria = document.getElementById('edit-meta-categoria').value;
      const dataLimite = document.getElementById('edit-meta-data').value;
      const descricao = document.getElementById('edit-meta-desc').value.trim();

      State.atualizarMeta(id, {
        nome,
        valorDesejado,
        valorAcumulado,
        categoria,
        dataLimite,
        descricao
      });

      Utils.notificar(`Meta "${nome}" atualizada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  abrirModalMeta() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Criar Nova Meta Financeira';
    modalBody.innerHTML = `
      <form id="form-cadastrar-meta">
        <div class="form-group">
          <label class="form-label">Nome do Objetivo *</label>
          <input type="text" id="meta-nome" class="form-control" placeholder="Ex: Viagem, Comprar Moto, Reserva" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor Alvo (R$) *</label>
            <input type="number" step="0.01" id="meta-desejado" class="form-control" placeholder="0,00" required>
          </div>
          <div class="form-group">
            <label class="form-label">Valor Já Acumulado (R$)</label>
            <input type="number" step="0.01" id="meta-acumulado" class="form-control" value="0.00" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select id="meta-categoria" class="form-control" required>
              <option value="Segurança">Reserva de Emergência / Segurança</option>
              <option value="Bens">Bens Materiais</option>
              <option value="Viagem">Viagem</option>
              <option value="Carreira">Carreira / Educação</option>
              <option value="Investimento">Investimentos</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Data Limite Desejada *</label>
            <input type="date" id="meta-data" class="form-control" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Descrição (Opcional)</label>
          <input type="text" id="meta-desc" class="form-control" placeholder="Por que essa meta é importante?">
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Meta</button>
        </div>
      </form>
    `;

    document.getElementById('form-cadastrar-meta').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('meta-nome').value.trim();
      const valorDesejado = Utils.paraCentavos(document.getElementById('meta-desejado').value);
      const valorAcumulado = Utils.paraCentavos(document.getElementById('meta-acumulado').value);
      const categoria = document.getElementById('meta-categoria').value;
      const dataLimite = document.getElementById('meta-data').value;
      const descricao = document.getElementById('meta-desc').value.trim();

      State.adicionarMeta({
        id: Utils.gerarId('meta'),
        nome,
        valorDesejado,
        valorAcumulado,
        categoria,
        dataLimite,
        descricao
      });

      Utils.notificar(`Meta "${nome}" cadastrada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnNovo = document.getElementById('btn-nova-meta');
    if (btnNovo) btnNovo.addEventListener('click', () => this.abrirModalMeta());
  }
};