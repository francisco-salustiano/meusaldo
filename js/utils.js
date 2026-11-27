/**
 * MEUSALDO 2.0 - UTILITÁRIOS
 * Funções auxiliares para formatação de moeda, datas, ícones SVG e geração de IDs.
 */

const Utils = {
  /**
   * Catálogo central de ícones SVG minimalistas (100% offline)
   * @param {string} nome - Nome do ícone
   * @param {number} tamanho - Tamanho em pixels (padrão: 15)
   * @returns {string} - Markup SVG inline
   */
  icone(nome, tamanho = 15) {
    const paths = {
      editar: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
      excluir: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
      recorrente: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
      cartao: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
      subir: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
      descer: '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
      relogio: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>',
      sucesso: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
      erro: '<circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/>',
      info: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/>',
      bandeira: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
      historico: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/>',
      alvo: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
      floco: '<line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
      raio: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      grafico: '<line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/>',
      escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
      sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
      lampada: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
      talheres: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'
    };

    const conteudo = paths[nome] || paths.info;
    return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; flex-shrink: 0;">${conteudo}</svg>`;
  },

  /**
   * Converte centavos inteiros para formato monetário brasileiro (R$ 1.250,00)
   * @param {number} centavos - Valor em centavos (ex: 15050)
   * @returns {string} - Ex: "R$ 150,50"
   */
  formatarMoeda(centavos) {
    if (centavos === null || centavos === undefined || isNaN(centavos)) {
      centavos = 0;
    }
    const reais = centavos / 100;
    return reais.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    });
  },

  /**
   * Converte um valor em float/string de formulário (ex: 150.50 ou "150,50") para centavos inteiros
   * @param {number|string} valor - Valor em reais
   * @returns {number} - Centavos inteiros (ex: 15050)
   */
  paraCentavos(valor) {
    if (valor === null || valor === undefined || valor === '') return 0;
    if (typeof valor === 'string') {
      valor = valor.trim();
      if (valor.includes(',')) {
        valor = valor.replace(/\./g, '').replace(',', '.');
      }
    }
    const floatVal = parseFloat(valor);
    if (isNaN(floatVal)) return 0;
    return Math.round(floatVal * 100);
  },

  /**
   * Formata data YYYY-MM-DD para DD/MM/AAAA sem distorção de fuso horário
   * @param {string} dataIso - "2026-11-25"
   * @returns {string} - "25/11/2026"
   */
  formatarDataBr(dataIso) {
    if (!dataIso) return '-';
    const partes = dataIso.split('-');
    if (partes.length !== 3) return dataIso;
    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
  },

  /**
   * Retorna a data de hoje no formato YYYY-MM-DD local
   * @returns {string}
   */
  hojeIso() {
    const d = new Date();
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  },

  /**
   * Retorna o ano-mês atual (ex: "2026-11")
   * @returns {string}
   */
  mesAtualIso() {
    return this.hojeIso().substring(0, 7);
  },

  /**
   * Retorna o nome por extenso do mês e ano (ex: "Novembro de 2026")
   * @param {string} mesIso - "2026-11"
   * @returns {string}
   */
  formatarNomeMes(mesIso) {
    if (!mesIso) mesIso = this.mesAtualIso();
    const [ano, mes] = mesIso.split('-');
    const nomesMeses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const indice = parseInt(mes, 10) - 1;
    return `${nomesMeses[indice] || mes} de ${ano}`;
  },

  /**
   * Calcula a diferença em dias entre hoje e uma data futura
   * @param {string} dataIso - "2026-11-28"
   * @returns {number} - Diferença em dias (negativo se já venceu)
   */
  diasAteVencimento(dataIso) {
    if (!dataIso) return 0;
    const [ano, mes, dia] = dataIso.split('-').map(Number);
    const alvo = new Date(ano, mes - 1, dia);
    
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    
    const diffMs = alvo - inicioHoje;
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  },

  /**
   * Gera um ID único simples e legível
   * @param {string} prefixo - Ex: "rec", "desp", "cart"
   * @returns {string} - Ex: "rec_1700812399123_45"
   */
  gerarId(prefixo = 'id') {
    return `${prefixo}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  },

  /**
   * Exibe uma notificação moderna toast na tela
   * @param {string} mensagem - Texto a ser exibido
   * @param {'success'|'danger'|'warning'|'info'} tipo
   */
  notificar(mensagem, tipo = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    
    let icone = this.icone('sucesso', 16);
    if (tipo === 'danger') icone = this.icone('erro', 16);
    else if (tipo === 'warning') icone = this.icone('alerta', 16);
    else if (tipo === 'info') icone = this.icone('info', 16);

    toast.innerHTML = `<span style="display: flex; align-items: center;">${icone}</span> <div>${mensagem}</div>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }
};