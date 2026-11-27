/**
 * MEUSALDO 2.0 - SIMULADOR "POSSO COMPRAR ISSO?"
 * Simula o impacto de uma compra no fluxo de caixa (30 dias) e no orçamento da categoria.
 */

const Simulador = {
  abrirModal() {
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');
    if (!modalTitle || !modalBody || !modalContainer) return;

    const opcoesCategoria = (typeof Despesas !== 'undefined' && Despesas.gerarOpcoesCategoria)
      ? Despesas.gerarOpcoesCategoria('Eletrônicos')
      : '<option value="Eletrônicos">Eletrônicos</option><option value="Lazer">Lazer</option><option value="Compras">Compras</option><option value="Outros">Outros</option>';

    modalTitle.textContent = 'Simulador: Posso comprar isso?';
    modalBody.innerHTML = `
      <form id="form-simulador-compra">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem;">
          <div class="form-group" style="margin-bottom: 0.75rem;">
            <label class="form-label">Valor total (R$) *</label>
            <input type="number" step="0.01" min="0.01" id="sim-valor" class="form-control" placeholder="Ex: 1200,00" required>
          </div>

          <div class="form-group" style="margin-bottom: 0.75rem;">
            <label class="form-label">Parcelas</label>
            <select id="sim-parcelas" class="form-control">
              <option value="1">À vista (1x)</option>
              <option value="2">2x sem juros</option>
              <option value="3">3x sem juros</option>
              <option value="4">4x sem juros</option>
              <option value="6">6x sem juros</option>
              <option value="10">10x sem juros</option>
              <option value="12">12x sem juros</option>
            </select>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem;">
          <div class="form-group" style="margin-bottom: 0.75rem;">
            <label class="form-label">Categoria</label>
            <select id="sim-categoria" class="form-control">
              ${opcoesCategoria}
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0.75rem;">
            <label class="form-label">Data da compra / 1ª parcela</label>
            <input type="date" id="sim-data" class="form-control" value="${Utils.hojeIso()}" required>
          </div>
        </div>

        <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 0.25rem;">
          Simular Impacto Financeiro
        </button>
      </form>

      <div id="sim-resultado" style="margin-top: 1.25rem;"></div>
    `;

    document.getElementById('form-simulador-compra').addEventListener('submit', (e) => {
      e.preventDefault();
      this.simular();
    });

    modalContainer.classList.add('active');
    setTimeout(() => document.getElementById('sim-valor')?.focus(), 100);
  },

  simular() {
    const dados = State.dados;
    const container = document.getElementById('sim-resultado');
    if (!dados || !container) return;

    const valorTotal = Utils.paraCentavos(document.getElementById('sim-valor').value);
    const parcelas = parseInt(document.getElementById('sim-parcelas').value, 10) || 1;
    const categoria = document.getElementById('sim-categoria').value;
    const dataCompra = document.getElementById('sim-data').value || Utils.hojeIso();

    if (valorTotal <= 0) {
      container.innerHTML = `<p style="color: var(--danger); font-size: 0.85rem;">Informe um valor maior que zero.</p>`;
      return;
    }

    const valorParcela = Math.round(valorTotal / parcelas);
    const limiteSeguranca = (dados.config && dados.config.limiteAlerta) ? dados.config.limiteAlerta : 20000;

    // 1. Simular fluxo de caixa dos próximos 30 dias (antes vs depois)
    let saldoSem = Calculations.calcularSaldoAtual(dados);
    let saldoCom = saldoSem;
    let menorSaldoSem = saldoSem;
    let menorSaldoCom = saldoCom;
    let dataCritica = Utils.hojeIso();

    const hoje = new Date();
    const impactoAplicado = dataCompra <= Utils.hojeIso();
    if (impactoAplicado) {
      saldoCom -= valorParcela;
      menorSaldoCom = saldoCom;
    }

    for (let i = 0; i <= 30; i++) {
      const dataCursor = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
      const ano = dataCursor.getFullYear();
      const mes = String(dataCursor.getMonth() + 1).padStart(2, '0');
      const dia = String(dataCursor.getDate()).padStart(2, '0');
      const mesIso = `${ano}-${mes}`;
      const dataIso = `${ano}-${mes}-${dia}`;
      const diaInt = parseInt(dia, 10);

      const receitasDia = (dados.receitas || [])
        .filter(r => r.status !== 'recebida' && r.dataPrevista === dataIso)
        .reduce((ac, r) => ac + (r.valor || 0), 0);

      const despesasDia = (dados.despesas || [])
        .filter(d => d.status !== 'paga' && d.dataVencimento === dataIso)
        .reduce((ac, d) => ac + (d.valor || 0), 0);

      const dividasDia = (dados.dividas || [])
        .filter(div => div.status === 'ativa' && div.diaVencimento === diaInt)
        .reduce((ac, div) => ac + (div.valorParcela || 0), 0);

      const ultimoDiaMes = new Date(ano, dataCursor.getMonth() + 1, 0).getDate();
      const faturasDia = (dados.cartoes || [])
        .filter(c => Math.min(c.diaVencimento, ultimoDiaMes) === diaInt)
        .reduce((ac, c) => ac + Calculations.calcularFaturaCartaoMes(dados, c.id, mesIso), 0);

      const fluxoDia = receitasDia - (despesasDia + dividasDia + faturasDia);
      saldoSem += fluxoDia;
      saldoCom += fluxoDia;

      if (!impactoAplicado && dataIso === dataCompra) {
        saldoCom -= valorParcela;
      }

      if (saldoSem < menorSaldoSem) menorSaldoSem = saldoSem;
      if (saldoCom < menorSaldoCom) {
        menorSaldoCom = saldoCom;
        dataCritica = dataIso;
      }
    }

    // 2. Verificar impacto no orçamento mensal da categoria
    const mesRef = dados.config.mesReferencia || Utils.mesAtualIso();
    const orcamentoCat = (dados.orcamentos || []).find(o => o.categoria === categoria);
    let orcamentoHtml = '';
    let estouraOrcamento = false;

    if (orcamentoCat && orcamentoCat.limite > 0) {
      const gastoAtualCat = (dados.despesas || [])
        .filter(d => d.categoria === categoria && (d.dataCompra || d.dataVencimento || '').startsWith(mesRef))
        .reduce((ac, d) => ac + (d.valor || 0), 0);

      const gastoDepoisCat = gastoAtualCat + valorParcela;
      const percDepois = Math.round((gastoDepoisCat / orcamentoCat.limite) * 100);
      estouraOrcamento = percDepois > 100;

      orcamentoHtml = `
        <div style="margin-top: 0.75rem; padding: 0.75rem; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle);">
          <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.4rem;">
            <span>Orçamento de <strong>${categoria}</strong></span>
            <strong style="color: ${estouraOrcamento ? 'var(--danger)' : 'var(--text-primary)'};">${percDepois}% do limite</strong>
          </div>
          <div class="progress-container" style="height: 8px;">
            <div class="progress-bar ${estouraOrcamento ? 'danger' : percDepois >= 75 ? 'warning' : 'success'}" style="width: ${Math.min(percDepois, 100)}%;"></div>
          </div>
          <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 0.35rem;">
            Passaria de ${Utils.formatarMoeda(gastoAtualCat)} para <strong>${Utils.formatarMoeda(gastoDepoisCat)}</strong> (teto: ${Utils.formatarMoeda(orcamentoCat.limite)}).
          </div>
        </div>
      `;
    }

    // 3. Definir veredito inteligente
    let cor, bg, borda, tituloVeredito, descVeredito, iconeVeredito;

    if (menorSaldoCom < 0) {
      cor = 'var(--danger)';
      bg = 'rgba(239, 68, 68, 0.14)';
      borda = 'rgba(239, 68, 68, 0.4)';
      tituloVeredito = 'Risco no Fluxo de Caixa';
      descVeredito = `Esta compra deixaria seu saldo negativo em <strong>${Utils.formatarMoeda(menorSaldoCom)}</strong> no dia ${Utils.formatarDataBr(dataCritica)}.`;
      iconeVeredito = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`;
    } else if (menorSaldoCom < limiteSeguranca || estouraOrcamento) {
      cor = 'var(--warning)';
      bg = 'rgba(245, 158, 11, 0.14)';
      borda = 'rgba(245, 158, 11, 0.4)';
      tituloVeredito = 'Atenção: Compra Apertada';
      descVeredito = estouraOrcamento
        ? `Seu caixa aguenta, mas a compra ultrapassa o limite mensal planejado para <strong>${categoria}</strong>.`
        : `Seu saldo fica positivo, mas abaixo da sua margem de segurança (${Utils.formatarMoeda(limiteSeguranca)}).`;
      iconeVeredito = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`;
    } else {
      cor = 'var(--success)';
      bg = 'rgba(16, 185, 129, 0.14)';
      borda = 'rgba(16, 185, 129, 0.4)';
      tituloVeredito = 'Compra Segura!';
      descVeredito = `Cabe no seu bolso. Seu menor saldo nos próximos 30 dias continuaria saudável em <strong>${Utils.formatarMoeda(menorSaldoCom)}</strong>.`;
      iconeVeredito = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
    }

    container.innerHTML = `
      <div style="padding: 0.9rem 1rem; border-radius: 12px; background: ${bg}; border: 1px solid ${borda}; display: flex; gap: 0.75rem; align-items: flex-start;">
        <div style="color: ${cor}; flex-shrink: 0; margin-top: 2px;">${iconeVeredito}</div>
        <div style="font-size: 0.86rem; line-height: 1.45;">
          <strong style="color: ${cor}; display: block; margin-bottom: 2px;">${tituloVeredito}</strong>
          <span>${descVeredito}</span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-top: 0.75rem;">
        <div style="padding: 0.75rem; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle);">
          <span style="font-size: 0.72rem; color: var(--text-muted); display: block;">Impacto Mensal</span>
          <strong style="font-size: 1rem;">${parcelas}x de ${Utils.formatarMoeda(valorParcela)}</strong>
        </div>
        <div style="padding: 0.75rem; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle);">
          <span style="font-size: 0.72rem; color: var(--text-muted); display: block;">Saldo Projetado (30d)</span>
          <strong class="${saldoCom < 0 ? 'val-negative' : 'val-positive'}" style="font-size: 1rem;">${Utils.formatarMoeda(saldoCom)}</strong>
        </div>
      </div>

      ${orcamentoHtml}
    `;
  },

  configurarEventos() {
    const btn = document.getElementById('btn-simulador-compra');
    if (btn) btn.addEventListener('click', () => this.abrirModal());
  }
};

document.addEventListener('DOMContentLoaded', () => Simulador.configurarEventos());