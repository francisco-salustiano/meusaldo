/**
 * MEUSALDO 2.0 - GERENCIADOR DE ARMAZENAMENTO (LOCALSTORAGE & BACKUP)
 */

const Storage = {
  CHAVE_STORAGE: 'meusaldo_app_dados_v2',

  /**
   * Retorna a estrutura de dados inicial vazia caso o usuário queira começar do zero
   */
  criarDadosVazios() {
    return {
      versao: '2.0.0',
      config: {
        saldoInicial: 0, // em centavos
        saldoVA: 0, // saldo base do Cartão Alimentação (VA/VR) em centavos
        limiteAlertaSaldo: 20000, // alerta se saldo < R$ 200,00
        ocultarValores: false,
        mesReferencia: Utils.mesAtualIso()
      },
      receitas: [],
      despesas: [],
      cartoes: [],
      comprasCartao: [],
      faturasPagas: [], // registros de pagamento de faturas de cartão
      dividas: [],
      pagamentosDividas: [],
      metas: [],
      orcamentos: [] // limites por categoria { categoria: 'Alimentação', limite: 80000 }
    };
  },

  /**
   * Retorna dados de demonstração realistas e consistentes para testes
   */
  criarDadosDemonstracao() {
    const mesAtual = Utils.mesAtualIso();
    const ano = mesAtual.split('-')[0];
    const mes = mesAtual.split('-')[1];

    return {
      versao: '2.0.0',
      config: {
        saldoInicial: 150000, // R$ 1.500,00 de saldo inicial
        saldoVA: 60000, // R$ 600,00 de saldo inicial VA/VR
        limiteAlertaSaldo: 30000, // Alerta em R$ 300,00
        ocultarValores: false,
        mesReferencia: mesAtual
      },
      receitas: [
        {
          id: 'rec_demo_1',
          descricao: 'Salário Mensal',
          valor: 350000, // R$ 3.500,00
          categoria: 'Salário',
          tipo: 'Salário Fixo',
          dataPrevista: `${ano}-${mes}-05`,
          dataRecebimento: `${ano}-${mes}-05`,
          status: 'recebida',
          observacoes: 'Depósito em conta corrente'
        },
        {
          id: 'rec_demo_2',
          descricao: 'Projeto Freelance Website',
          valor: 85000, // R$ 850,00
          categoria: 'Freelance',
          tipo: 'Renda Extra',
          dataPrevista: `${ano}-${mes}-28`,
          dataRecebimento: null,
          status: 'prevista',
          observacoes: 'A receber após entrega final'
        }
      ],
      despesas: [
        {
          id: 'desp_demo_1',
          descricao: 'Aluguel do Apartamento',
          valor: 95000, // R$ 950,00
          categoria: 'Moradia',
          dataCompra: `${ano}-${mes}-01`,
          dataVencimento: `${ano}-${mes}-10`,
          formaPagamento: 'PIX',
          status: 'paga',
          observacoes: 'Pago com comprovante arquivado'
        },
        {
          id: 'desp_demo_2',
          descricao: 'Supermercado Mensal',
          valor: 52000, // R$ 520,00
          categoria: 'Alimentação',
          dataCompra: `${ano}-${mes}-08`,
          dataVencimento: `${ano}-${mes}-08`,
          formaPagamento: 'Débito',
          status: 'paga',
          observacoes: 'Compras essenciais'
        },
        {
          id: 'desp_demo_3',
          descricao: 'Conta de Energia Elétrica',
          valor: 18500, // R$ 185,00
          categoria: 'Moradia',
          dataCompra: `${ano}-${mes}-05`,
          dataVencimento: `${ano}-${mes}-25`,
          formaPagamento: 'Boleto',
          status: 'pendente',
          observacoes: 'Vence no fim do mês'
        },
        {
          id: 'desp_demo_4',
          descricao: 'Internet Fibra Óptica',
          valor: 11990, // R$ 119,90
          categoria: 'Serviços',
          dataCompra: `${ano}-${mes}-02`,
          dataVencimento: `${ano}-${mes}-27`,
          formaPagamento: 'Boleto',
          status: 'pendente',
          observacoes: 'Plano 500 Mega'
        }
      ],
      cartoes: [
        {
          id: 'cart_demo_1',
          nome: 'Nubank Ultravioleta',
          instituicao: 'Nubank',
          limiteTotal: 400000, // R$ 4.000,00
          diaFechamento: 20,
          diaVencimento: 27,
          cor: '#820ad1'
        }
      ],
      comprasCartao: [
        {
          id: 'comp_demo_1',
          cartaoId: 'cart_demo_1',
          descricao: 'Cadeira Ergonômica Home Office',
          valorTotal: 60000, // R$ 600,00
          categoria: 'Compras',
          dataCompra: `${ano}-${mes}-12`,
          totalParcelas: 3,
          valorParcela: 20000, // 3x de R$ 200,00
          parcelaAtual: 1,
          status: 'ativa'
        },
        {
          id: 'comp_demo_2',
          cartaoId: 'cart_demo_1',
          descricao: 'Assinatura Streaming & Músicas',
          valorTotal: 5590, // R$ 55,90
          categoria: 'Assinaturas',
          dataCompra: `${ano}-${mes}-05`,
          totalParcelas: 1,
          valorParcela: 5590,
          parcelaAtual: 1,
          status: 'ativa'
        }
      ],
      faturasPagas: [],
      dividas: [
        {
          id: 'div_demo_1',
          nome: 'Empréstimo Pessoal Reforma',
          credor: 'Banco Santander',
          valorOriginal: 500000, // R$ 5.000,00
          saldoDevedor: 250000,  // R$ 2.500,00 restante
          totalParcelas: 10,
          parcelasPagas: 5,
          valorParcela: 50000,   // R$ 500,00 / mês
          diaVencimento: 15,
          taxaJuros: '1.9% a.m.',
          status: 'ativa'
        }
      ],
      pagamentosDividas: [],
      metas: [
        {
          id: 'meta_demo_1',
          nome: 'Reserva de Emergência (6 Meses)',
          valorDesejado: 1200000, // R$ 12.000,00
          valorAcumulado: 450000,  // R$ 4.500,00
          dataLimite: `${parseInt(ano) + 1}-12-31`,
          categoria: 'Segurança',
          descricao: 'Fundo para cobrir 6 meses de custo de vida essencial.'
        },
        {
          id: 'meta_demo_2',
          nome: 'Novo Notebook de Desenvolvimento',
          valorDesejado: 450000, // R$ 4.500,00
          valorAcumulado: 300000, // R$ 3.000,00
          dataLimite: `${ano}-${mes}-30`,
          categoria: 'Carreira',
          descricao: 'Upgrade de equipamento para estudos de programação.'
        }
      ],
      orcamentos: [
        { id: 'orc_1', categoria: 'Alimentação', limite: 80000 }, // R$ 800,00
        { id: 'orc_2', categoria: 'Moradia', limite: 120000 },    // R$ 1.200,00
        { id: 'orc_3', categoria: 'Serviços', limite: 25000 },    // R$ 250,00
        { id: 'orc_4', categoria: 'Lazer', limite: 30000 }        // R$ 300,00
      ]
    };
  },

  /**
   * Salva o estado atual no LocalStorage
   * @param {Object} estado
   */
  salvar(estado) {
    try {
      const json = JSON.stringify(estado);
      localStorage.setItem(this.CHAVE_STORAGE, json);
      return true;
    } catch (e) {
      console.error('Erro ao salvar no LocalStorage:', e);
      return false;
    }
  },

  /**
   * Carrega os dados do LocalStorage ou inicializa com a demonstração se for o primeiro acesso
   * @returns {Object}
   */
  carregar() {
    try {
      const salvo = localStorage.getItem(this.CHAVE_STORAGE);
      if (salvo) {
        return JSON.parse(salvo);
      }
    } catch (e) {
      console.error('Erro ao ler LocalStorage:', e);
    }
    // Se for o primeiro acesso, entrega os dados de demonstração
    const demo = this.criarDadosDemonstracao();
    this.salvar(demo);
    return demo;
  },

  /**
   * Exporta os dados como arquivo JSON baixável pelo navegador
   * @param {Object} estado
   */
  exportarBackupJson(estado) {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(estado, null, 2));
    const downloadAnchor = document.createElement('a');
    const nomeArquivo = `meusaldo_backup_${Utils.hojeIso()}.json`;
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", nomeArquivo);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  /**
   * Valida um objeto importado para verificar se ele tem a estrutura do MeuSaldo
   * @param {Object} obj
   * @returns {boolean}
   */
  validarEstrutura(obj) {
    return Boolean(
      obj &&
      typeof obj === 'object' &&
      Array.isArray(obj.receitas) &&
      Array.isArray(obj.despesas) &&
      Array.isArray(obj.cartoes) &&
      Array.isArray(obj.dividas) &&
      Array.isArray(obj.metas)
    );
  }
};