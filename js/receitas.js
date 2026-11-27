/**
 * MEUSALDO 2.0 - MÓDULO DE RECEITAS
 */

const Receitas = {
  filtroCategoria: 'todas',
  filtroStatus: 'todos',

  renderizar(dados) {
    const tbody = document.getElementById('tabela-receitas-corpo');
    if (!tbody || !dados) return;

    let lista = dados.receitas;

    // Aplicar filtros
    if (this.filtroCategoria !== 'todas') {
      lista = lista.filter(r => r.categoria === this.filtroCategoria);
    }
    if (this.filtroStatus !== 'todos') {
      lista = lista.filter(r => r.status === this.filtroStatus);
    }

    if (lista.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhuma receita encontrada para os filtros aplicados.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = lista.map(r => {
      const isRecebida = r.status === 'recebida';
      const badgeClass = isRecebida ? 'badge-success' : 'badge-warning';

      return `
        <tr>
          <td>
            <strong>${r.descricao}</strong>
            ${r.observacoes ? `<div style="font-size: 0.75rem; color: var(--text-muted);">${r.observacoes}</div>` : ''}
          </td>
          <td class="val-positive privacy-value" style="font-weight: 700;">${Utils.formatarMoeda(r.valor)}</td>
          <td><span class="badge badge-info">${r.categoria}</span></td>
          <td>${Utils.formatarDataBr(r.dataPrevista)}</td>
          <td><span class="badge ${badgeClass}">${r.status}</span></td>
          <td>
            <div style="display: flex; gap: 0.35rem;">
              ${!isRecebida ? `
                <button class="btn btn-success btn-sm" onclick="Receitas.marcarComoRecebida('${r.id}')" title="Marcar como Recebida">Receber</button>
              ` : ''}
              <button class="btn btn-secondary btn-sm" onclick="Receitas.abrirModalEdicao('${r.id}')" title="Editar">${Utils.icone('editar', 14)}</button>
              <button class="btn btn-secondary btn-sm" onclick="Receitas.excluir('${r.id}')" title="Excluir">${Utils.icone('excluir', 14)}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  marcarComoRecebida(id) {
    State.atualizarReceita(id, {
      status: 'recebida',
      dataRecebimento: Utils.hojeIso()
    });
    Utils.notificar('Receita marcada como recebida! Saldo atualizado.', 'success');
  },

  excluir(id) {
    if (confirm('Deseja realmente excluir esta receita?')) {
      State.excluirReceita(id);
      Utils.notificar('Receita excluída.', 'info');
    }
  },

  abrirModalEdicao(id) {
    const receita = State.dados.receitas.find(r => r.id === id);
    if (!receita) return;

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Editar Receita';
    modalBody.innerHTML = `
      <form id="form-editar-receita">
        <div class="form-group">
          <label class="form-label">Descrição *</label>
          <input type="text" id="edit-rec-descricao" class="form-control" value="${receita.descricao}" required>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor (R$) *</label>
            <input type="number" step="0.01" id="edit-rec-valor" class="form-control" value="${(receita.valor / 100).toFixed(2)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select id="edit-rec-categoria" class="form-control" required>
              <option value="Salário" ${receita.categoria === 'Salário' ? 'selected' : ''}>Salário</option>
              <option value="Freelance" ${receita.categoria === 'Freelance' ? 'selected' : ''}>Freelance</option>
              <option value="Comissão" ${receita.categoria === 'Comissão' ? 'selected' : ''}>Comissão</option>
              <option value="Renda extra" ${receita.categoria === 'Renda extra' ? 'selected' : ''}>Renda extra</option>
              <option value="Investimentos" ${receita.categoria === 'Investimentos' ? 'selected' : ''}>Investimentos</option>
              <option value="Outros" ${receita.categoria === 'Outros' ? 'selected' : ''}>Outros</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data Prevista *</label>
            <input type="date" id="edit-rec-data" class="form-control" value="${receita.dataPrevista}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Status *</label>
            <select id="edit-rec-status" class="form-control" required>
              <option value="prevista" ${receita.status === 'prevista' ? 'selected' : ''}>Prevista</option>
              <option value="recebida" ${receita.status === 'recebida' ? 'selected' : ''}>Já Recebida</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Observações (Opcional)</label>
          <input type="text" id="edit-rec-obs" class="form-control" value="${receita.observacoes || ''}">
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;

    document.getElementById('form-editar-receita').addEventListener('submit', (e) => {
      e.preventDefault();
      const descricao = document.getElementById('edit-rec-descricao').value.trim();
      const valor = Utils.paraCentavos(document.getElementById('edit-rec-valor').value);
      const categoria = document.getElementById('edit-rec-categoria').value;
      const dataPrevista = document.getElementById('edit-rec-data').value;
      const status = document.getElementById('edit-rec-status').value;
      const observacoes = document.getElementById('edit-rec-obs').value.trim();

      if (!descricao || valor <= 0) {
        alert('Informe uma descrição válida e um valor maior que zero.');
        return;
      }

      State.atualizarReceita(id, {
        descricao,
        valor,
        categoria,
        tipo: categoria,
        dataPrevista,
        dataRecebimento: status === 'recebida' ? dataPrevista : null,
        status,
        observacoes
      });

      Utils.notificar(`Receita "${descricao}" atualizada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  abrirModalCadastro() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    if (!modalTitle || !modalBody || !modalContainer) return;

    modalTitle.textContent = 'Adicionar Nova Receita';
    modalBody.innerHTML = `
      <form id="form-cadastrar-receita">
        <div class="form-group">
          <label class="form-label">Descrição *</label>
          <input type="text" id="rec-descricao" class="form-control" placeholder="Ex: Salário, Freelance, Rendimentos" required>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor (R$) *</label>
            <input type="number" step="0.01" id="rec-valor" class="form-control" placeholder="0,00" required>
          </div>
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select id="rec-categoria" class="form-control" required>
              <option value="Salário">Salário</option>
              <option value="Freelance">Freelance</option>
              <option value="Comissão">Comissão</option>
              <option value="Renda extra">Renda extra</option>
              <option value="Investimentos">Investimentos</option>
              <option value="Outros">Outros</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data Prevista *</label>
            <input type="date" id="rec-data" class="form-control" value="${Utils.hojeIso()}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Status *</label>
            <select id="rec-status" class="form-control" required>
              <option value="prevista">Prevista</option>
              <option value="recebida">Já Recebida</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Observações (Opcional)</label>
          <input type="text" id="rec-obs" class="form-control" placeholder="Detalhes adicionais">
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-success">Salvar Receita</button>
        </div>
      </form>
    `;

    document.getElementById('form-cadastrar-receita').addEventListener('submit', (e) => {
      e.preventDefault();
      const descricao = document.getElementById('rec-descricao').value.trim();
      const valor = Utils.paraCentavos(document.getElementById('rec-valor').value);
      const categoria = document.getElementById('rec-categoria').value;
      const dataPrevista = document.getElementById('rec-data').value;
      const status = document.getElementById('rec-status').value;
      const observacoes = document.getElementById('rec-obs').value.trim();

      if (!descricao || valor <= 0) {
        alert('Por favor, informe uma descrição válida e um valor maior que zero.');
        return;
      }

      State.adicionarReceita({
        id: Utils.gerarId('rec'),
        descricao,
        valor,
        categoria,
        tipo: categoria,
        dataPrevista,
        dataRecebimento: status === 'recebida' ? dataPrevista : null,
        status,
        observacoes
      });

      Utils.notificar(`Receita "${descricao}" cadastrada!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnNovo = document.getElementById('btn-nova-receita');
    const selectCat = document.getElementById('filtro-rec-categoria');
    const selectStatus = document.getElementById('filtro-rec-status');

    if (btnNovo) {
      btnNovo.addEventListener('click', () => this.abrirModalCadastro());
    }

    if (selectCat) {
      selectCat.addEventListener('change', (e) => {
        this.filtroCategoria = e.target.value;
        this.renderizar(State.dados);
      });
    }

    if (selectStatus) {
      selectStatus.addEventListener('change', (e) => {
        this.filtroStatus = e.target.value;
        this.renderizar(State.dados);
      });
    }
  }
};