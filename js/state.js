/**
 * MEUSALDO 2.0 - ESTADO CENTRAL (STATE MANAGEMENT)
 * Gerencia os dados da sessão e notifica a interface sobre atualizações.
 */

const State = {
  // Objeto de dados em memória
  dados: null,

  // Lista de funções a serem executadas sempre que o estado mudar
  ouvintes: [],

  /**
   * Inicializa o estado carregando os dados do storage
   */
  inicializar() {
    this.dados = Storage.carregar();
  },

  /**
   * Registra uma função para ser chamada sempre que houver alteração nos dados
   * @param {Function} callback
   */
  inscrever(callback) {
    if (typeof callback === 'function') {
      this.ouvintes.push(callback);
    }
  },

  /**
   * Notifica todos os módulos registrados e salva no LocalStorage
   */
  notificar() {
    Storage.salvar(this.dados);
    this.ouvintes.forEach(fn => {
      try {
        fn(this.dados);
      } catch (e) {
        console.error('Erro ao executar ouvinte do State:', e);
      }
    });
  },

  // --- MÉTODOS DE MANIPULAÇÃO DE RECEITAS ---
  adicionarReceita(receita) {
    this.dados.receitas.unshift(receita);
    this.notificar();
  },

  atualizarReceita(id, dadosAtualizados) {
    const idx = this.dados.receitas.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.dados.receitas[idx] = { ...this.dados.receitas[idx], ...dadosAtualizados };
      this.notificar();
    }
  },

  excluirReceita(id) {
    this.dados.receitas = this.dados.receitas.filter(r => r.id !== id);
    this.notificar();
  },

  // --- MÉTODOS DE MANIPULAÇÃO DE DESPESAS ---
  adicionarDespesa(despesa) {
    this.dados.despesas.unshift(despesa);
    this.notificar();
  },

  atualizarDespesa(id, dadosAtualizados) {
    const idx = this.dados.despesas.findIndex(d => d.id === id);
    if (idx !== -1) {
      this.dados.despesas[idx] = { ...this.dados.despesas[idx], ...dadosAtualizados };
      this.notificar();
    }
  },

  excluirDespesa(id) {
    this.dados.despesas = this.dados.despesas.filter(d => d.id !== id);
    this.notificar();
  },

  // --- MÉTODOS DE CARTÕES & COMPRAS ---
  adicionarCartao(cartao) {
    this.dados.cartoes.push(cartao);
    this.notificar();
  },

  atualizarCartao(id, dadosAtualizados) {
    const idx = this.dados.cartoes.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.dados.cartoes[idx] = { ...this.dados.cartoes[idx], ...dadosAtualizados };
      this.notificar();
    }
  },

  excluirCartao(id) {
    this.dados.cartoes = this.dados.cartoes.filter(c => c.id !== id);
    // Remover também as compras associadas a esse cartão
    this.dados.comprasCartao = (this.dados.comprasCartao || []).filter(comp => comp.cartaoId !== id);
    this.notificar();
  },

  adicionarCompraCartao(compra) {
    if (!this.dados.comprasCartao) this.dados.comprasCartao = [];
    this.dados.comprasCartao.unshift(compra);
    this.notificar();
  },

  excluirCompraCartao(id) {
    if (!this.dados.comprasCartao) return;
    this.dados.comprasCartao = this.dados.comprasCartao.filter(c => c.id !== id);
    this.notificar();
  },

  // --- MÉTODOS DE DÍVIDAS ---
  adicionarDivida(divida) {
    this.dados.dividas.push(divida);
    this.notificar();
  },

  atualizarDivida(id, dadosAtualizados) {
    const idx = this.dados.dividas.findIndex(d => d.id === id);
    if (idx !== -1) {
      this.dados.dividas[idx] = { ...this.dados.dividas[idx], ...dadosAtualizados };
      this.notificar();
    }
  },

  excluirDivida(id) {
    this.dados.dividas = this.dados.dividas.filter(d => d.id !== id);
    this.notificar();
  },

  // --- MÉTODOS DE METAS ---
  adicionarMeta(meta) {
    this.dados.metas.push(meta);
    this.notificar();
  },

  atualizarMeta(id, dadosAtualizados) {
    const idx = this.dados.metas.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.dados.metas[idx] = { ...this.dados.metas[idx], ...dadosAtualizados };
      this.notificar();
    }
  },

  excluirMeta(id) {
    this.dados.metas = this.dados.metas.filter(m => m.id !== id);
    this.notificar();
  },

  // --- MÉTODOS DE ORÇAMENTO ---
  definirOrcamento(categoria, limite) {
    if (!this.dados.orcamentos) this.dados.orcamentos = [];
    const idx = this.dados.orcamentos.findIndex(o => o.categoria === categoria);
    if (idx !== -1) {
      this.dados.orcamentos[idx].limite = limite;
    } else {
      this.dados.orcamentos.push({
        id: Utils.gerarId('orc'),
        categoria,
        limite
      });
    }
    this.notificar();
  },

  excluirOrcamento(id) {
    if (!this.dados.orcamentos) return;
    this.dados.orcamentos = this.dados.orcamentos.filter(o => o.id !== id);
    this.notificar();
  },

  definirMesReferencia(mesIso) {
    this.dados.config.mesReferencia = mesIso;
    this.notificar();
  },

  // --- CONFIGURAÇÕES GERAIS ---
  definirSaldoInicial(valorCentavos) {
    this.dados.config.saldoInicial = valorCentavos;
    this.notificar();
  },

  definirSaldoVA(valorCentavos) {
    this.dados.config.saldoVA = valorCentavos;
    this.notificar();
  },

  recarregarSaldoVA(valorCentavos) {
    this.dados.config.saldoVA = (this.dados.config.saldoVA || 0) + valorCentavos;
    this.notificar();
  },
  atualizarPerfil(nome, fotoBase64) {
    this.dados.config.usuario = {
      nome: nome || 'Usuário',
      foto: fotoBase64 || null
    };
    this.notificar();
  },

  alternarOcultarValores() {
    this.dados.config.ocultarValores = !this.dados.config.ocultarValores;
    this.notificar();
  },

  restaurarDemonstracao() {
    this.dados = Storage.criarDadosDemonstracao();
    this.notificar();
  },

  limparTudo() {
    this.dados = Storage.criarDadosVazios();
    this.notificar();
  },

  substituirDados(novosDados) {
    this.dados = novosDados;
    this.notificar();
  }
};