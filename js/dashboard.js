/**
 * MEUSALDO 2.0 - VISÃO GERAL (DASHBOARD)
 * Renderiza métricas, resumo inteligente, tabela de vencimentos, gráfico rápido, perfil e seletor de mês.
 */

const Dashboard = {
  graficoInstancia: null,
  anoDropdownMes: new Date().getFullYear(),
  _seletorMesEventosOk: false,

  /**
   * Renderiza todos os blocos do Dashboard com base nos dados do State
   */
  renderizar(dados) {
    if (!dados) return;

    this.renderizarPerfil(dados);
    this.renderizarSeletorMes(dados);

    const mesAtual = dados.config.mesReferencia || Utils.mesAtualIso();

    // 1. Calcular valores consolidados
    const saldoAtual = Calculations.calcularSaldoAtual(dados);
    const saldoVA = Calculations.calcularSaldoVA(dados);
    const receitasMes = Calculations.calcularReceitasMes(dados, mesAtual);
    const despesasPagas = Calculations.calcularDespesasPagasMes(dados, mesAtual);
    const pendencias = Calculations.calcularPendenciasMes(dados, mesAtual);
    const saldoProjetado = Calculations.calcularSaldoProjetado(dados, mesAtual);
    const totalDividas = Calculations.calcularTotalDividas(dados);

    // 2. Atualizar Cards Principais no DOM
    const elSaldoAtual = document.getElementById('card-saldo-atual');
    const elSaldoVA = document.getElementById('card-saldo-va');
    const elReceitas = document.getElementById('card-receitas-mes');
    const elDespesas = document.getElementById('card-despesas-mes');
    const elPendencias = document.getElementById('card-pendencias-mes');
    const elSaldoProjetado = document.getElementById('card-saldo-projetado');
    const elDividas = document.getElementById('card-dividas-total');

    if (elSaldoAtual) {
      elSaldoAtual.textContent = Utils.formatarMoeda(saldoAtual);
      elSaldoAtual.className = `stat-card-value privacy-value ${saldoAtual < 0 ? 'val-negative' : 'val-positive'}`;
    }

    if (elSaldoVA) {
      elSaldoVA.textContent = Utils.formatarMoeda(saldoVA);
      elSaldoVA.className = `stat-card-value privacy-value ${saldoVA < 0 ? 'val-negative' : 'val-positive'}`;
    }

    if (elReceitas) elReceitas.textContent = Utils.formatarMoeda(receitasMes);
    if (elDespesas) elDespesas.textContent = Utils.formatarMoeda(despesasPagas);
    if (elPendencias) elPendencias.textContent = Utils.formatarMoeda(pendencias);

    if (elSaldoProjetado) {
      elSaldoProjetado.textContent = Utils.formatarMoeda(saldoProjetado);
      elSaldoProjetado.className = `stat-card-value privacy-value ${saldoProjetado < 0 ? 'val-negative' : 'val-positive'}`;
    }

    if (elDividas) elDividas.textContent = Utils.formatarMoeda(totalDividas);

    // 3. Atualizar Resumo Inteligente Dinâmico
    const elSummaryText = document.getElementById('dashboard-summary-text');
    if (elSummaryText) {
      const formatRec = Utils.formatarMoeda(receitasMes);
      const formatDesp = Utils.formatarMoeda(despesasPagas);
      const formatPend = Utils.formatarMoeda(pendencias);
      const formatProj = Utils.formatarMoeda(saldoProjetado);

      let mensagem = `Você recebeu <span class="smart-summary-highlight">${formatRec}</span> neste mês e já pagou <span class="smart-summary-highlight">${formatDesp}</span> em despesas. `;
      
      if (pendencias > 0) {
        mensagem += `Existem <span class="smart-summary-highlight">${formatPend}</span> em compromissos pendentes. Seu saldo projetado é de <span class="smart-summary-highlight">${formatProj}</span>.`;
      } else {
        mensagem += `Você não tem contas pendentes para este mês. Parabéns pelo controle!`;
      }

      elSummaryText.innerHTML = mensagem;
    }

    // 4. Renderizar Tabela de Próximos Vencimentos
    this.renderizarProximosVencimentos(dados);

    // 5. Renderizar Gráfico Rápido
    this.renderizarGrafico(receitasMes, despesasPagas, pendencias);
  },

  /**
   * Modal para recarregar ou ajustar o saldo do Cartão Alimentação (VA/VR)
   */
  abrirModalSaldoVA() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');
    if (!modalTitle || !modalBody || !modalContainer) return;

    const saldoAtualVA = Calculations.calcularSaldoVA(State.dados);

    modalTitle.innerHTML = `${Utils.icone('talheres', 18)} Cartão Alimentação (VA/VR)`;
    modalBody.innerHTML = `
      <form id="form-saldo-va">
        <div style="background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.9rem; margin-bottom: 1.25rem; display: flex; justify-content: space-between; align-items: center;">
          <span style="color: var(--text-secondary); font-size: 0.875rem;">Saldo Disponível Atual:</span>
          <strong style="font-size: 1.15rem; color: var(--info);">${Utils.formatarMoeda(saldoAtualVA)}</strong>
        </div>

        <div class="form-group">
          <label class="form-label">O que deseja fazer? *</label>
          <select id="va-operacao" class="form-control" required>
            <option value="recarregar">Adicionar Recarga (+ somar ao saldo atual)</option>
            <option value="definir">Ajustar Saldo Exato (= definir quanto tem hoje)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" id="label-va-valor">Valor da Recarga (R$) *</label>
          <input type="number" step="0.01" id="va-valor" class="form-control" placeholder="Ex: 600,00" required>
        </div>

        <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.45rem;">
          <span style="color: var(--info);">${Utils.icone('info', 14)}</span>
          <span>Este saldo é 100% separado da sua conta bancária e só é descontado quando você lança despesas com a forma de pagamento <strong>Cartão Alimentação</strong>.</span>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Saldo VA/VR</button>
        </div>
      </form>
    `;

    const selectOp = document.getElementById('va-operacao');
    const labelVal = document.getElementById('label-va-valor');
    selectOp.addEventListener('change', () => {
      labelVal.textContent = selectOp.value === 'recarregar'
        ? 'Valor da Recarga (R$) *'
        : 'Novo Saldo Disponível (R$) *';
    });

    document.getElementById('form-saldo-va').addEventListener('submit', (e) => {
      e.preventDefault();
      const op = selectOp.value;
      const valorCentavos = Utils.paraCentavos(document.getElementById('va-valor').value);

      if (op === 'recarregar') {
        if (valorCentavos <= 0) {
          alert('Informe um valor de recarga maior que zero.');
          return;
        }
        State.recarregarSaldoVA(valorCentavos);
        Utils.notificar(`Recarga de ${Utils.formatarMoeda(valorCentavos)} adicionada ao VA/VR!`, 'success');
      } else {
        const gastosVA = (State.dados.despesas || [])
          .filter(d => d.status === 'paga' && d.formaPagamento === 'Cartão Alimentação')
          .reduce((acum, d) => acum + (d.valor || 0), 0);
        State.definirSaldoVA(valorCentavos + gastosVA);
        Utils.notificar(`Saldo VA/VR ajustado para ${Utils.formatarMoeda(valorCentavos)}!`, 'success');
      }

      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  /**
   * Atualiza o nome e a foto do usuário no canto superior direito
   */
  renderizarPerfil(dados) {
    const elNome = document.getElementById('topbar-user-name');
    const elAvatar = document.getElementById('topbar-user-avatar');
    if (!elNome || !elAvatar) return;

    const usuario = (dados.config && dados.config.usuario) || { nome: 'Usuário', foto: null };
    const nome = usuario.nome || 'Usuário';
    elNome.textContent = nome;

    if (usuario.foto) {
      elAvatar.innerHTML = `<img src="${usuario.foto}" alt="${nome}">`;
    } else {
      const partes = nome.trim().split(/\s+/);
      const iniciais = partes.length > 1
        ? (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
        : nome.substring(0, 2).toUpperCase();
      elAvatar.textContent = iniciais || 'US';
    }
  },

  /**
   * Abre o modal para editar Nome e Foto de Perfil (com redimensionamento automático)
   */
  abrirModalPerfil() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');
    if (!modalTitle || !modalBody || !modalContainer) return;

    const usuario = (State.dados.config && State.dados.config.usuario) || { nome: 'Usuário', foto: null };
    let fotoTemporaria = usuario.foto || null;

    modalTitle.textContent = 'Perfil do Usuário';
    modalBody.innerHTML = `
      <form id="form-perfil-usuario">
        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.75rem; margin-bottom: 1.25rem;">
          <div id="preview-perfil-avatar" class="user-avatar" style="width: 76px; height: 76px; font-size: 1.5rem;">
            ${fotoTemporaria ? `<img src="${fotoTemporaria}" alt="Foto de perfil">` : (usuario.nome || 'US').substring(0, 2).toUpperCase()}
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <label class="btn btn-secondary btn-sm" style="cursor: pointer;">
              Escolher Foto
              <input type="file" id="input-perfil-foto" accept="image/*" style="display: none;">
            </label>
            <button type="button" id="btn-remover-foto" class="btn btn-secondary btn-sm" style="display: ${fotoTemporaria ? 'inline-flex' : 'none'};">
              Remover Foto
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Seu Nome *</label>
          <input type="text" id="input-perfil-nome" class="form-control" value="${usuario.nome || ''}" placeholder="Ex: Francisco" maxlength="30" required>
        </div>

        <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
          <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Perfil</button>
        </div>
      </form>
    `;

    const inputFoto = document.getElementById('input-perfil-foto');
    const preview = document.getElementById('preview-perfil-avatar');
    const btnRemover = document.getElementById('btn-remover-foto');

    inputFoto.addEventListener('change', (e) => {
      const arquivo = e.target.files[0];
      if (!arquivo) return;

      const leitor = new FileReader();
      leitor.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const tamanho = 160;
          canvas.width = tamanho;
          canvas.height = tamanho;
          const ctx = canvas.getContext('2d');

          const lado = Math.min(img.width, img.height);
          const sx = (img.width - lado) / 2;
          const sy = (img.height - lado) / 2;
          ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tamanho, tamanho);

          fotoTemporaria = canvas.toDataURL('image/jpeg', 0.8);
          preview.innerHTML = `<img src="${fotoTemporaria}" alt="Foto de perfil">`;
          btnRemover.style.display = 'inline-flex';
        };
        img.src = ev.target.result;
      };
      leitor.readAsDataURL(arquivo);
    });

    btnRemover.addEventListener('click', () => {
      fotoTemporaria = null;
      const nomeAtual = document.getElementById('input-perfil-nome').value.trim() || 'US';
      preview.textContent = nomeAtual.substring(0, 2).toUpperCase();
      btnRemover.style.display = 'none';
      inputFoto.value = '';
    });

    document.getElementById('form-perfil-usuario').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('input-perfil-nome').value.trim();
      if (!nome) return;

      State.atualizarPerfil(nome, fotoTemporaria);
      Utils.notificar('Perfil atualizado com sucesso!', 'success');
      App.fecharModal();
    });

    modalContainer.classList.add('active');
  },

  /**
   * Seletor de Mês Customizado na Topbar
   */
  renderizarSeletorMes(dados) {
    const mesRef = (dados.config && dados.config.mesReferencia) || Utils.mesAtualIso();
    const label = document.getElementById('label-mes-atual-topbar');
    const hiddenInput = document.getElementById('select-mes-referencia');

    if (label) label.textContent = Utils.formatarNomeMes(mesRef);
    if (hiddenInput) hiddenInput.value = mesRef;

    if (!this._seletorMesEventosOk) {
      this._seletorMesEventosOk = true;
      document.addEventListener('click', (e) => {
        const picker = document.getElementById('custom-month-picker');
        const dropdown = document.getElementById('month-picker-dropdown');
        if (picker && dropdown && !picker.contains(e.target)) {
          dropdown.classList.remove('active');
        }
      });
    }
  },

  mudarMes(delta) {
    const mesRef = (State.dados.config && State.dados.config.mesReferencia) || Utils.mesAtualIso();
    const [ano, mes] = mesRef.split('-').map(Number);
    const novaData = new Date(ano, (mes - 1) + delta, 1);
    const novoMesIso = `${novaData.getFullYear()}-${String(novaData.getMonth() + 1).padStart(2, '0')}`;
    State.definirMesReferencia(novoMesIso);
  },

  toggleDropdownMes(e) {
    if (e) e.stopPropagation();
    const dropdown = document.getElementById('month-picker-dropdown');
    if (!dropdown) return;

    const vaiAbrir = !dropdown.classList.contains('active');
    if (vaiAbrir) {
      const mesRef = (State.dados.config && State.dados.config.mesReferencia) || Utils.mesAtualIso();
      this.anoDropdownMes = parseInt(mesRef.split('-')[0], 10);
      this.renderizarGradeMesesDropdown();
    }
    dropdown.classList.toggle('active');
  },

  mudarAnoDropdown(delta) {
    this.anoDropdownMes += delta;
    this.renderizarGradeMesesDropdown();
  },

  renderizarGradeMesesDropdown() {
    const elAno = document.getElementById('month-dropdown-ano');
    const grid = document.getElementById('month-dropdown-grid');
    if (!elAno || !grid) return;

    elAno.textContent = this.anoDropdownMes;
    const mesRefAtual = (State.dados.config && State.dados.config.mesReferencia) || Utils.mesAtualIso();
    const mesesCurtos = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    grid.innerHTML = mesesCurtos.map((nome, idx) => {
      const mesIso = `${this.anoDropdownMes}-${String(idx + 1).padStart(2, '0')}`;
      const ativo = mesIso === mesRefAtual ? 'active' : '';
      return `<button type="button" class="month-option-btn ${ativo}" onclick="Dashboard.selecionarMesDropdown('${mesIso}')">${nome}</button>`;
    }).join('');
  },

  selecionarMesDropdown(mesIso) {
    State.definirMesReferencia(mesIso);
    const dropdown = document.getElementById('month-picker-dropdown');
    if (dropdown) dropdown.classList.remove('active');
  },

  irParaMesAtual() {
    this.selecionarMesDropdown(Utils.mesAtualIso());
  },

  /**
   * Preenche a lista de próximos vencimentos
   */
  renderizarProximosVencimentos(dados) {
    const tbody = document.getElementById('lista-proximos-vencimentos');
    const badgeCount = document.getElementById('badge-vencimentos-count');
    if (!tbody) return;

    const vencimentos = Calculations.obterProximosVencimentos(dados, 5);

    if (badgeCount) {
      badgeCount.textContent = `${vencimentos.length} pendente${vencimentos.length === 1 ? '' : 's'}`;
    }

    if (vencimentos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhum compromisso pendente encontrado. Tudo em dia!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = vencimentos.map(item => {
      let badgeHtml = '';
      if (item.diasRestantes < 0) {
        badgeHtml = `<span class="badge badge-danger">Atrasada (${Math.abs(item.diasRestantes)}d)</span>`;
      } else if (item.diasRestantes === 0) {
        badgeHtml = `<span class="badge badge-warning">Vence Hoje!</span>`;
      } else {
        badgeHtml = `<span class="badge badge-info">Em ${item.diasRestantes} dias</span>`;
      }

      const acaoPagar = item.tipo === 'fatura'
        ? `Cartoes.pagarFatura('${item.cartaoId}', '${item.mesRef}')`
        : `Despesas.marcarComoPaga('${item.id}')`;

      return `
        <tr>
          <td>
            <strong>${item.nome}</strong>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${item.categoria}</div>
          </td>
          <td class="privacy-value" style="font-weight: 600;">${Utils.formatarMoeda(item.valor)}</td>
          <td>${Utils.formatarDataBr(item.vencimento)}</td>
          <td>${badgeHtml}</td>
          <td>
            <button class="btn btn-success btn-sm" onclick="${acaoPagar}" title="Marcar como Paga">
              Pagar
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  /**
   * Renderiza o gráfico de barra comparativo usando Chart.js
   */
  renderizarGrafico(receitas, despesas, pendencias) {
    const canvas = document.getElementById('chart-quick-overview');
    if (!canvas || typeof Chart === 'undefined') return;

    if (this.graficoInstancia) {
      this.graficoInstancia.destroy();
    }

    const ctx = canvas.getContext('2d');
    this.graficoInstancia = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Recebido', 'Pago', 'Pendente'],
        datasets: [{
          label: 'Valor (R$)',
          data: [receitas / 100, despesas / 100, pendencias / 100],
          backgroundColor: [
            'rgba(16, 185, 129, 0.85)',
            'rgba(239, 68, 68, 0.85)',
            'rgba(245, 158, 11, 0.85)'
          ],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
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
              callback: (valor) => `R$ ${valor}`
            }
          }
        }
      }
    });
  }
};