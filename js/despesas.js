/**
 * MEUSALDO 2.0 - MÓDULO DE DESPESAS
 */

const Despesas = {
  filtroCategoria: 'todas',
  filtroStatus: 'todos',

  CATEGORIAS: [
    'Mercado',
    'IFood/restaurante',
    'Moradia',
    'Uber/transporte',
    'Necessidades',
    'Saúde',
    'Assinaturas',
    'Lazer',
    'Roupa',
    'Beleza',
    'Eletrônicos',
    'Presentes',
    'Desenvolvimento',
    'Despesas eventuais',
    'Alimentação',
    'Transporte',
    'Educação',
    'Compras',
    'Serviços',
    'Outros'
  ],

  gerarOpcoesCategoria(selecionada = '') {
    return this.CATEGORIAS.map(cat =>
      `<option value="${cat}" ${cat === selecionada ? 'selected' : ''}>${cat}</option>`
    ).join('');
  },

  somarMesesData(dataIso, mesesAdicionar) {
    const [ano, mes, dia] = dataIso.split('-').map(Number);
    const indiceMesAlvo = (mes - 1) + mesesAdicionar;
    const anoAlvo = ano + Math.floor(indiceMesAlvo / 12);
    const mesAlvo = (indiceMesAlvo % 12) + 1;
    const ultimoDiaMesAlvo = new Date(anoAlvo, mesAlvo, 0).getDate();
    const diaAlvo = Math.min(dia, ultimoDiaMesAlvo);

    return `${anoAlvo}-${String(mesAlvo).padStart(2, '0')}-${String(diaAlvo).padStart(2, '0')}`;
  },

  renderizar(dados) {
    const tbody = document.getElementById('tabela-despesas-corpo');
    if (!tbody || !dados) return;

    let lista = dados.despesas;

    if (this.filtroCategoria !== 'todas') {
      lista = lista.filter(d => d.categoria === this.filtroCategoria);
    }

    if (this.filtroStatus !== 'todos') {
      if (this.filtroStatus === 'paga') {
        lista = lista.filter(d => d.status === 'paga');
      } else if (this.filtroStatus === 'pendente') {
        lista = lista.filter(d => d.status !== 'paga' && Utils.diasAteVencimento(d.dataVencimento) >= 0);
      } else if (this.filtroStatus === 'atrasada') {
        lista = lista.filter(d => d.status !== 'paga' && Utils.diasAteVencimento(d.dataVencimento) < 0);
      }
    }

    if (lista.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhuma despesa encontrada para os filtros aplicados.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = lista.map(d => {
      const isPaga = d.status === 'paga';
      const dias = Utils.diasAteVencimento(d.dataVencimento);
      
      let badgeHtml = '';
      if (isPaga) {
        badgeHtml = '<span class="badge badge-success">Paga</span>';
      } else if (dias < 0) {
        badgeHtml = `<span class="badge badge-danger">Atrasada (${Math.abs(dias)}d)</span>`;
      } else if (dias === 0) {
        badgeHtml = '<span class="badge badge-warning">Vence Hoje</span>';
      } else {
        badgeHtml = '<span class="badge badge-warning">Pendente</span>';
      }

      return `
        <tr>
          <td>
            <strong>${d.descricao}</strong>
            ${d.fixa ? `<span class="badge badge-info" style="margin-left: 6px; font-size: 0.7rem;">${Utils.icone('recorrente', 11)} Fixa</span>` : ''}
            ${d.observacoes ? `<div style="font-size: 0.75rem; color: var(--text-muted);">${d.observacoes}</div>` : ''}
          </td>
          <td class="val-negative privacy-value" style="font-weight: 700;">${Utils.formatarMoeda(d.valor)}</td>
          <td><span class="badge badge-info">${d.categoria}</span></td>
          <td>${Utils.formatarDataBr(d.dataVencimento)}</td>
          <td style="color: var(--text-secondary);">${d.formaPagamento}</td>
          <td>${badgeHtml}</td>
          <td>
            <div style="display: flex; gap: 0.35rem;">
              ${!isPaga ? `
                <button class="btn btn-success btn-sm" onclick="Despesas.marcarComoPaga('${d.id}')" title="Marcar como Paga">Pagar</button>
              ` : ''}
              <button class="btn btn-secondary btn-sm" onclick="Despesas.abrirModalEdicao('${d.id}')" title="Editar">${Utils.icone('editar', 14)}</button>
              <button class="btn btn-secondary btn-sm" onclick="Despesas.excluir('${d.id}')" title="Excluir">${Utils.icone('excluir', 14)}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  marcarComoPaga(id) {
    State.atualizarDespesa(id, { status: 'paga' });
    Utils.notificar('Despesa marcada como paga! Saldo atualizado.', 'success');
  },

  excluir(id) {
    if (confirm('Deseja realmente excluir esta despesa?')) {
      State.excluirDespesa(id);
      Utils.notificar('Despesa excluída.', 'info');
    }
  },

  abrirModalEdicao(id) {
    const despesa = State.dados.despesas.find(d => d.id === id);
    if (!despesa) return;

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    modalTitle.textContent = 'Editar Despesa';
    modalBody.innerHTML = `
      <form id="form-editar-despesa">
        <div class="form-group">
          <label class="form-label">Descrição *</label>
          <input type="text" id="edit-desp-descricao" class="form-control" value="${despesa.descricao}" required>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor (R$) *</label>
            <input type="number" step="0.01" id="edit-desp-valor" class="form-control" value="${(despesa.valor / 100).toFixed(2)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select id="edit-desp-categoria" class="form-control" required>
              ${this.gerarOpcoesCategoria(despesa.categoria)}
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data de Vencimento *</label>
            <input type="date" id="edit-desp-vencimento" class="form-control" value="${despesa.dataVencimento}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Forma de Pagamento *</label>
            <select id="edit-desp-forma" class="form-control" required>
              <option value="PIX" ${despesa.formaPagamento === 'PIX' ? 'selected' : ''}>PIX</option>
              <option value="Boleto" ${despesa.formaPagamento === 'Boleto' ? 'selected' : ''}>Boleto</option>
              <option value="Débito" ${despesa.formaPagamento === 'Débito' ? 'selected' : ''}>Débito em Conta</option>
              <option value="Dinheiro" ${despesa.formaPagamento === 'Dinheiro' ? 'selected' : ''}>Dinheiro em Espécie</option>
              <option value="Cartão Alimentação" ${despesa.formaPagamento === 'Cartão Alimentação' ? 'selected' : ''}>Cartão Alimentação (VA/VR)</option>
              <option value="Outro" ${despesa.formaPagamento === 'Outro' ? 'selected' : ''}>Outro</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Status *</label>
          <select id="edit-desp-status" class="form-control" required>
            <option value="pendente" ${despesa.status === 'pendente' ? 'selected' : ''}>Pendente (Ainda não paga)</option>
            <option value="paga" ${despesa.status === 'paga' ? 'selected' : ''}>Já Paga (Debitar do Saldo)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Observações (Opcional)</label>
          <input type="text" id="edit-desp-obs" class="form-control" value="${despesa.observacoes || ''}">
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;

    document.getElementById('form-editar-despesa').addEventListener('submit', (e) => {
      e.preventDefault();
      const descricao = document.getElementById('edit-desp-descricao').value.trim();
      const valor = Utils.paraCentavos(document.getElementById('edit-desp-valor').value);
      const categoria = document.getElementById('edit-desp-categoria').value;
      const dataVencimento = document.getElementById('edit-desp-vencimento').value;
      const formaPagamento = document.getElementById('edit-desp-forma').value;
      const status = document.getElementById('edit-desp-status').value;
      const observacoes = document.getElementById('edit-desp-obs').value.trim();

      if (!descricao || valor <= 0) {
        alert('Informe uma descrição válida e um valor maior que zero.');
        return;
      }

      State.atualizarDespesa(id, {
        descricao,
        valor,
        categoria,
        dataVencimento,
        formaPagamento,
        status,
        observacoes
      });

      Utils.notificar(`Despesa "${descricao}" atualizada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  abrirModalCadastro() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    if (!modalTitle || !modalBody || !modalContainer) return;

    const cartoes = State.dados.cartoes || [];
    const opcoesCartoes = cartoes.length > 0
      ? cartoes.map(c => `<option value="${c.id}">${c.nome} (${c.instituicao})</option>`).join('')
      : '<option value="">Nenhum cartão cadastrado</option>';

    modalTitle.textContent = 'Adicionar Nova Despesa';
    modalBody.innerHTML = `
      <form id="form-cadastrar-despesa">
        <div class="form-group">
          <label class="form-label">Descrição *</label>
          <input type="text" id="desp-descricao" class="form-control" placeholder="Ex: Academia, Supermercado, Internet" required>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Valor (R$) *</label>
            <input type="number" step="0.01" id="desp-valor" class="form-control" placeholder="0,00" required>
          </div>
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select id="desp-categoria" class="form-control" required>
              ${this.gerarOpcoesCategoria('Mercado')}
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" id="label-desp-data">Data de Vencimento *</label>
            <input type="date" id="desp-vencimento" class="form-control" value="${Utils.hojeIso()}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Forma de Pagamento *</label>
            <select id="desp-forma" class="form-control" required>
              <option value="PIX">PIX</option>
              <option value="Boleto">Boleto</option>
              <option value="Débito">Débito em Conta</option>
              <option value="Dinheiro">Dinheiro em Espécie</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Cartão Alimentação">Cartão Alimentação (VA/VR)</option>
              <option value="Outro">Outro</option>
            </select>
          </div>
        </div>

        <div id="grupo-desp-cartao" style="display: none; background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.85rem; margin-bottom: 1.25rem;">
          <div class="form-row">
            <div class="form-group" style="margin-bottom: 0.5rem;">
              <label class="form-label">Cartão de Crédito *</label>
              <select id="desp-cartao-id" class="form-control">
                ${opcoesCartoes}
              </select>
            </div>
            <div class="form-group" style="margin-bottom: 0.5rem;">
              <label class="form-label">Parcelas *</label>
              <input type="number" min="1" max="36" id="desp-cartao-parcelas" class="form-control" value="1">
            </div>
          </div>
          <div style="font-size: 0.78rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.4rem;">
            ${Utils.icone('cartao', 14)} A compra entrará na fatura do cartão escolhido (sem descontar do saldo em dinheiro).
          </div>
        </div>

        <div class="form-group" id="grupo-desp-status">
          <label class="form-label">Status *</label>
          <select id="desp-status" class="form-control" required>
            <option value="pendente">Pendente (Ainda não paga)</option>
            <option value="paga">Já Paga (Debitar do Saldo)</option>
          </select>
        </div>

        <div id="grupo-desp-fixa-wrapper" class="form-group" style="background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem 0.9rem;">
          <label style="display: flex; align-items: center; gap: 0.55rem; cursor: pointer; font-size: 0.875rem; color: var(--text-primary); font-weight: 500;">
            <input type="checkbox" id="desp-fixa" style="width: 16px; height: 16px; cursor: pointer;">
            ${Utils.icone('recorrente', 14)} Despesa fixa (repetir todo mês no mesmo dia)
          </label>
          <div id="grupo-desp-fixa-meses" style="display: none; margin-top: 0.75rem;">
            <label class="form-label">Repetir por quantos meses?</label>
            <input type="number" min="2" max="60" id="desp-meses-repeticao" class="form-control" value="12">
            <div id="texto-ajuda-fixa" style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.35rem;">
              Os próximos meses serão criados automaticamente como pendentes.
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Observações (Opcional)</label>
          <input type="text" id="desp-obs" class="form-control" placeholder="Detalhes da despesa">
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-danger">Salvar Despesa</button>
        </div>
      </form>
    `;

    const selectForma = document.getElementById('desp-forma');
    const grupoCartao = document.getElementById('grupo-desp-cartao');
    const grupoStatus = document.getElementById('grupo-desp-status');
    const labelData = document.getElementById('label-desp-data');
    const checkFixa = document.getElementById('desp-fixa');
    const grupoFixaMeses = document.getElementById('grupo-desp-fixa-meses');
    const inputParcelas = document.getElementById('desp-cartao-parcelas');
    const textoAjudaFixa = document.getElementById('texto-ajuda-fixa');

    const atualizarCamposFormulario = () => {
      const isCartao = selectForma.value === 'Cartão de Crédito';
      const isFixa = checkFixa.checked;

      grupoCartao.style.display = isCartao ? 'block' : 'none';
      grupoStatus.style.display = isCartao ? 'none' : 'block';
      labelData.textContent = isCartao ? 'Data da Compra *' : 'Data de Vencimento *';
      grupoFixaMeses.style.display = isFixa ? 'block' : 'none';

      if (isCartao && isFixa) {
        inputParcelas.value = 1;
        inputParcelas.disabled = true;
        textoAjudaFixa.textContent = 'Entrará como assinatura fixa na fatura de cada mês (sem duplicar linhas).';
      } else {
        inputParcelas.disabled = false;
        textoAjudaFixa.textContent = 'Os próximos meses serão criados automaticamente como pendentes.';
      }
    };

    selectForma.addEventListener('change', atualizarCamposFormulario);
    checkFixa.addEventListener('change', atualizarCamposFormulario);

    document.getElementById('form-cadastrar-despesa').addEventListener('submit', (e) => {
      e.preventDefault();
      const descricao = document.getElementById('desp-descricao').value.trim();
      const valor = Utils.paraCentavos(document.getElementById('desp-valor').value);
      const categoria = document.getElementById('desp-categoria').value;
      const dataVencimento = document.getElementById('desp-vencimento').value;
      const formaPagamento = document.getElementById('desp-forma').value;
      const status = document.getElementById('desp-status').value;
      const observacoes = document.getElementById('desp-obs').value.trim();
      const isFixa = checkFixa.checked;

      if (!descricao || valor <= 0) {
        alert('Por favor, informe uma descrição válida e um valor maior que zero.');
        return;
      }

      if (formaPagamento === 'Cartão de Crédito') {
        const cartaoId = document.getElementById('desp-cartao-id').value;

        if (!cartaoId) {
          alert('Cadastre um cartão de crédito na aba Cartões antes de lançar compras no crédito.');
          return;
        }

        if (isFixa) {
          const meses = Math.min(60, Math.max(2, parseInt(document.getElementById('desp-meses-repeticao').value, 10) || 12));

          State.adicionarCompraCartao({
            id: Utils.gerarId('comp'),
            cartaoId,
            descricao,
            valorTotal: valor * meses,
            totalParcelas: meses,
            parcelaAtual: 1,
            valorParcela: valor,
            categoria,
            dataCompra: dataVencimento,
            status: 'ativa',
            fixa: true
          });

          Utils.notificar(`Assinatura fixa "${descricao}" lançada no cartão por ${meses} meses!`, 'success');
          App.fecharModal();
          return;
        }

        const totalParcelas = Math.max(1, parseInt(inputParcelas.value, 10) || 1);
        const valorParcela = Math.round(valor / totalParcelas);
        State.adicionarCompraCartao({
          id: Utils.gerarId('comp'),
          cartaoId,
          descricao,
          valorTotal: valor,
          totalParcelas,
          parcelaAtual: 1,
          valorParcela,
          categoria,
          dataCompra: dataVencimento,
          status: 'ativa'
        });

        Utils.notificar(`Compra "${descricao}" lançada no cartão em ${totalParcelas}x!`, 'success');
        App.fecharModal();
        return;
      }

      if (isFixa) {
        const meses = Math.min(60, Math.max(2, parseInt(document.getElementById('desp-meses-repeticao').value, 10) || 12));
        const grupoRecorrenciaId = Utils.gerarId('rec');

        for (let i = 0; i < meses; i++) {
          const dataVencItem = this.somarMesesData(dataVencimento, i);
          State.adicionarDespesa({
            id: Utils.gerarId('desp'),
            descricao,
            valor,
            categoria,
            dataCompra: i === 0 ? Utils.hojeIso() : dataVencItem,
            dataVencimento: dataVencItem,
            formaPagamento,
            status: i === 0 ? status : 'pendente',
            observacoes,
            fixa: true,
            grupoRecorrenciaId
          });
        }

        Utils.notificar(`Despesa fixa "${descricao}" agendada para os próximos ${meses} meses!`, 'success');
        App.fecharModal();
        return;
      }

      State.adicionarDespesa({
        id: Utils.gerarId('desp'),
        descricao,
        valor,
        categoria,
        dataCompra: Utils.hojeIso(),
        dataVencimento,
        formaPagamento,
        status,
        observacoes
      });

      Utils.notificar(`Despesa "${descricao}" cadastrada com sucesso!`, 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  configurarEventos() {
    const btnNovo = document.getElementById('btn-nova-despesa');
    const selectCat = document.getElementById('filtro-desp-categoria');
    const selectStatus = document.getElementById('filtro-desp-status');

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