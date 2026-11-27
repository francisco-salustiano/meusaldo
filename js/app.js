/**
 * MEUSALDO 2.0 - APLICAÇÃO PRINCIPAL (APP.JS)
 * Roteamento SPA, inicialização dos módulos e controle global de interface.
 */

const App = {
  paginaAtual: 'dashboard',

  /**
   * Ponto de entrada da aplicação
   */
  iniciar() {
    console.log('Iniciando MeuSaldo 2.0...');

    // 1. Inicializar Estado Central a partir do Storage
    State.inicializar();

    // 2. Configurar Cabeçalho (Mês e Data)
    this.atualizarCabecalho();

    // 3. Configurar Navegação SPA
    this.configurarNavegacao();

    // 4. Configurar Privacidade (Ocultar Valores)
    this.configurarPrivacidade();

    // 5. Configurar Menu Mobile
    this.configurarMenuMobile();

    // 6. Configurar Fechamento do Modal
    this.configurarModal();

    // 7. Configurar Eventos dos Módulos Específicos
    Movimentacoes.configurarEventos();
    Receitas.configurarEventos();
    Despesas.configurarEventos();
    Cartoes.configurarEventos();
    Dividas.configurarEventos();
    Orcamento.configurarEventos();
    Previsao.configurarEventos();
    Calendario.configurarEventos();
    Metas.configurarEventos();
    Relatorios.configurarEventos();
    Configuracoes.configurarEventos();

    // Botão de atalho rápido na Topbar
    const btnQuick = document.getElementById('btn-quick-transaction');
    if (btnQuick) {
      btnQuick.addEventListener('click', () => {
        this.abrirModalNovoLancamento();
      });
    }

    // 8. Inscrever os módulos para re-renderizarem sempre que os dados mudarem
    State.inscrever((dados) => {
      this.renderizarTudo(dados);
    });

    // 9. Renderização inicial
    this.renderizarTudo(State.dados);
  },

  /**
   * Renderiza todos os módulos com os dados atuais
   * @param {Object} dados
   */
  renderizarTudo(dados) {
    Dashboard.renderizar(dados);
    Movimentacoes.renderizar(dados);
    Receitas.renderizar(dados);
    Despesas.renderizar(dados);
    Cartoes.renderizar(dados);
    Dividas.renderizar(dados);
    Orcamento.renderizar(dados);
    Previsao.renderizar(dados);
    Calendario.renderizar(dados);
    Metas.renderizar(dados);
    Relatorios.renderizar(dados);
    Configuracoes.renderizar(dados);
  },

  /**
   * Alterna a visualização para a página solicitada
   * @param {string} nomePagina
   */
  navegarPara(nomePagina) {
    this.paginaAtual = nomePagina;

    // Atualizar links ativos na sidebar
    document.querySelectorAll('.nav-item').forEach(link => {
      if (link.dataset.page === nomePagina) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Atualizar seções visíveis
    document.querySelectorAll('.page-section').forEach(sec => {
      sec.classList.remove('active');
    });

    const targetSection = document.getElementById(`page-${nomePagina}`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Atualizar título na Topbar
    const titulos = {
      dashboard: 'Visão Geral',
      movimentacoes: 'Extrato de Movimentações',
      receitas: 'Controle de Receitas',
      despesas: 'Controle de Despesas',
      cartoes: 'Cartões de Crédito',
      dividas: 'Dívidas & Empréstimos',
      orcamento: 'Planejamento e Orçamentos',
      previsao: 'Previsão Financeira Futura',
      calendario: 'Calendário de Compromissos',
      metas: 'Metas Financeiras',
      relatorios: 'Relatórios & Insights',
      configuracoes: 'Configurações'
    };

    const titleEl = document.getElementById('page-current-title');
    if (titleEl) {
      titleEl.textContent = titulos[nomePagina] || 'MeuSaldo';
    }

    // Fechar menu mobile caso esteja aberto
    this.fecharMenuMobile();

    // Re-renderizar gráficos específicos caso a página tenha mudado
    if (nomePagina === 'previsao') Previsao.renderizar(State.dados);
    if (nomePagina === 'relatorios') Relatorios.renderizar(State.dados);
    if (nomePagina === 'dashboard') Dashboard.renderizar(State.dados);
  },

  configurarNavegacao() {
    document.querySelectorAll('.nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        if (page) {
          this.navegarPara(page);
        }
      });
    });
  },

  atualizarCabecalho() {
    const inputMes = document.getElementById('select-mes-referencia');
    if (inputMes) {
      const mesAtual = State.dados.config.mesReferencia || Utils.mesAtualIso();
      inputMes.value = mesAtual;

      inputMes.addEventListener('change', (e) => {
        const novoMes = e.target.value;
        if (novoMes) {
          State.definirMesReferencia(novoMes);
          Utils.notificar(`Exibindo dados de ${Utils.formatarNomeMes(novoMes)}`, 'info');
        }
      });
    }
  },

  configurarPrivacidade() {
    const btnEye = document.getElementById('btn-toggle-privacy');
    if (!btnEye) return;

    btnEye.addEventListener('click', () => {
      State.alternarOcultarValores();
      this.aplicarPrivacidade();
    });

    this.aplicarPrivacidade();
  },

  aplicarPrivacidade() {
    const ocultar = State.dados.config.ocultarValores;
    if (ocultar) {
      document.body.classList.add('hide-values');
    } else {
      document.body.classList.remove('hide-values');
    }
  },

  configurarMenuMobile() {
    const btnToggle = document.getElementById('btn-toggle-menu');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');

    if (btnToggle && sidebar && backdrop) {
      btnToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        backdrop.classList.toggle('active');
      });

      backdrop.addEventListener('click', () => {
        this.fecharMenuMobile();
      });
    }
  },

  fecharMenuMobile() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
  },

  configurarModal() {
    const modalClose = document.getElementById('modal-close');
    const modalContainer = document.getElementById('modal-container');

    if (modalClose) {
      modalClose.addEventListener('click', () => this.fecharModal());
    }

    if (modalContainer) {
      modalContainer.addEventListener('click', (e) => {
        if (e.target === modalContainer) {
          this.fecharModal();
        }
      });
    }
  },

  abrirModalNovoLancamento() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    if (!modalTitle || !modalBody || !modalContainer) return;

    modalTitle.textContent = 'O que você deseja registrar?';
    modalBody.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 12px; padding: 0.5rem 0;">
        <button class="btn btn-danger" id="btn-quick-despesa" style="padding: 1rem; justify-content: flex-start; font-size: 1rem;">
          <span style="font-size: 1.4rem;">📉</span>
          <div style="text-align: left;">
            <div><strong>Nova Despesa</strong></div>
            <div style="font-size: 0.8rem; opacity: 0.85;">Conta de luz, aluguel, mercado, boleto</div>
          </div>
        </button>

        <button class="btn btn-success" id="btn-quick-receita" style="padding: 1rem; justify-content: flex-start; font-size: 1rem;">
          <span style="font-size: 1.4rem;">📈</span>
          <div style="text-align: left;">
            <div><strong>Nova Receita</strong></div>
            <div style="font-size: 0.8rem; opacity: 0.85;">Salário, freelance, rendimentos, comissões</div>
          </div>
        </button>

        <button class="btn btn-primary" id="btn-quick-cartao" style="padding: 1rem; justify-content: flex-start; font-size: 1rem;">
          <span style="font-size: 1.4rem;">💳</span>
          <div style="text-align: left;">
            <div><strong>Compra no Cartão</strong></div>
            <div style="font-size: 0.8rem; opacity: 0.85;">Compra parcelada ou à vista com fatura futura</div>
          </div>
        </button>
      </div>
      <div class="modal-footer" style="padding: 1rem 0 0; border-top: none;">
        <button type="button" class="btn btn-secondary" onclick="App.fecharModal()">Cancelar</button>
      </div>
    `;

    document.getElementById('btn-quick-despesa').addEventListener('click', () => {
      Despesas.abrirModalCadastro();
    });

    document.getElementById('btn-quick-receita').addEventListener('click', () => {
      Receitas.abrirModalCadastro();
    });

    document.getElementById('btn-quick-cartao').addEventListener('click', () => {
      Cartoes.abrirModalCompra();
    });

    modalContainer.classList.add('active');
  },

  fecharModal() {
    const modalContainer = document.getElementById('modal-container');
    if (modalContainer) {
      modalContainer.classList.remove('active');
    }
  }
};

// Iniciar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  App.iniciar();
});
