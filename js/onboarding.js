/**
 * MEUSALDO 2.0 - ONBOARDING RÁPIDO (3 PASSOS)
 * Mini tour exibido no primeiro acesso para orientar novos visitantes.
 */

const Onboarding = {
  STORAGE_KEY: 'meusaldo_onboarding_visto',
  passoAtual: 0,

  passos: [
    {
      icone: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20m5-17H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
      cor: 'var(--info)',
      titulo: 'Bem-vindo ao MeuSaldo',
      texto: 'Você está vendo uma carteira de <strong>demonstração</strong> preenchida com dados fictícios para explorar gráficos, cartões, metas e a previsão financeira sem precisar criar conta.'
    },
    {
      icone: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
      cor: 'var(--success)',
      titulo: '100% Privado e Offline (PWA)',
      texto: 'Nenhum dado financeiro sai do seu aparelho. Tudo fica salvo apenas no navegador (<code>localStorage</code>) e você pode instalar o MeuSaldo no celular ou PC como aplicativo.'
    },
    {
      icone: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      cor: 'var(--primary)',
      titulo: 'Quer usar com suas finanças?',
      texto: 'Quando quiser começar do zero, acesse <strong>Configurações → Zerar Todos os Dados</strong>. Você também pode baixar um <strong>Backup JSON</strong> a qualquer momento para migrar entre dispositivos.'
    }
  ],

  iniciar() {
    if (localStorage.getItem(this.STORAGE_KEY)) return;
    setTimeout(() => {
      this.passoAtual = 0;
      this.abrir();
    }, 350);
  },

  abrir() {
    let overlay = document.getElementById('onboarding-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'onboarding-overlay';
      overlay.className = 'modal-overlay';
      overlay.style.zIndex = '1100';
      document.body.appendChild(overlay);
    }

    this.renderizarPasso(overlay);
    overlay.classList.add('active');
  },

  renderizarPasso(overlay) {
    const passo = this.passos[this.passoAtual];
    const ehPrimeiro = this.passoAtual === 0;
    const ehUltimo = this.passoAtual === this.passos.length - 1;

    const indicadores = this.passos.map((_, idx) => `
      <span style="
        width: ${idx === this.passoAtual ? '24px' : '8px'};
        height: 8px;
        border-radius: 999px;
        background: ${idx === this.passoAtual ? 'var(--primary)' : 'rgba(255,255,255,0.18)'};
        transition: all 0.25s ease;
        display: inline-block;
      "></span>
    `).join('');

    overlay.innerHTML = `
      <div class="modal-card" style="max-width: 440px; text-align: center; padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">
            Passo ${this.passoAtual + 1} de ${this.passos.length}
          </span>
          <button type="button" class="btn-icon" style="width: 30px; height: 30px; font-size: 0.85rem;" onclick="Onboarding.concluir()" title="Pular tour">✕</button>
        </div>

        <div style="
          width: 60px; height: 60px; margin: 0 auto 1rem;
          border-radius: 16px; display: flex; align-items: center; justify-content: center;
          background: rgba(56, 189, 248, 0.12); color: ${passo.cor};
          border: 1px solid rgba(255,255,255,0.08);
        ">
          ${passo.icone}
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.6rem;">${passo.titulo}</h3>
        <p style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.55; margin-bottom: 1.5rem;">
          ${passo.texto}
        </p>

        <div style="display: flex; justify-content: center; gap: 6px; margin-bottom: 1.5rem;">
          ${indicadores}
        </div>

        <div style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
          ${!ehPrimeiro ? `<button type="button" class="btn btn-secondary btn-sm" onclick="Onboarding.voltar()">Voltar</button>` : `<button type="button" class="btn btn-secondary btn-sm" onclick="Onboarding.concluir()">Pular</button>`}

          ${ehUltimo
            ? `
              <button type="button" class="btn btn-secondary btn-sm" onclick="Onboarding.irParaConfiguracoes()">Ir para Configurações</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="Onboarding.concluir()">Explorar Demonstração</button>
            `
            : `<button type="button" class="btn btn-primary btn-sm" onclick="Onboarding.avancar()">Próximo</button>`
          }
        </div>
      </div>
    `;
  },

  avancar() {
    if (this.passoAtual < this.passos.length - 1) {
      this.passoAtual++;
      this.renderizarPasso(document.getElementById('onboarding-overlay'));
    }
  },

  voltar() {
    if (this.passoAtual > 0) {
      this.passoAtual--;
      this.renderizarPasso(document.getElementById('onboarding-overlay'));
    }
  },

  irParaConfiguracoes() {
    this.concluir();
    const linkConfig = document.querySelector('.nav-item[data-page="configuracoes"]');
    if (linkConfig) linkConfig.click();
  },

  concluir() {
    localStorage.setItem(this.STORAGE_KEY, 'true');
    const overlay = document.getElementById('onboarding-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      setTimeout(() => overlay.remove(), 200);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => Onboarding.iniciar());