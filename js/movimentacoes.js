/**
 * MEUSALDO 2.0 - EXTRATO DE MOVIMENTAÇÕES CONSOLIDADO
 */

const Movimentacoes = {
  filtroAtual: 'todas', // 'todas', 'receitas', 'despesas'
  termoBusca: '',

  renderizar(dados) {
    const tbody = document.getElementById('tabela-movimentacoes-corpo');
    if (!tbody || !dados) return;

    // Unificar receitas e despesas em uma única lista cronológica
    let lista = [];

    dados.receitas.forEach(r => {
      lista.push({
        id: r.id,
        tipo: 'receita',
        descricao: r.descricao,
        categoria: r.categoria,
        data: r.dataRecebimento || r.dataPrevista,
        forma: r.tipo || 'Crédito em Conta',
        status: r.status,
        valor: r.valor
      });
    });

    dados.despesas.forEach(d => {
      lista.push({
        id: d.id,
        tipo: 'despesa',
        descricao: d.descricao,
        categoria: d.categoria,
        data: d.dataCompra || d.dataVencimento,
        forma: d.formaPagamento,
        status: d.status,
        valor: d.valor
      });
    });

    // Aplicar filtro de mês (mesReferencia no formato YYYY-MM)
    const mesRef = State.dados?.config?.mesReferencia;
    if (mesRef) {
      lista = lista.filter(item => item.data && item.data.startsWith(mesRef));
    }
    // Ordenar por data decrescente (mais recente primeiro)
    lista.sort((a, b) => (a.data < b.data ? 1 : -1));

    // Aplicar filtro de tipo e busca por texto
    const filtradas = lista.filter(item => {
      // Filtro por tipo
      if (this.filtroAtual === 'receitas' && item.tipo !== 'receita') return false;
      if (this.filtroAtual === 'despesas' && item.tipo !== 'despesa') return false;

      // Filtro por busca de texto (descrição ou categoria)
      if (this.termoBusca.trim() !== '') {
        const termo = this.termoBusca.toLowerCase();
        const coincideDescricao = (item.descricao || '').toLowerCase().includes(termo);
        const coincideCategoria = (item.categoria || '').toLowerCase().includes(termo);
        return coincideDescricao || coincideCategoria;
      }

      return true;
    });

    if (filtradas.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhuma movimentação encontrada para o filtro selecionado.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtradas.map(m => {
      const isReceita = m.tipo === 'receita';
      const valorClass = isReceita ? 'val-positive' : 'val-negative';
      const sinal = isReceita ? '+' : '-';
      
      let badgeStatus = '';
      if (m.status === 'recebida' || m.status === 'paga') {
        badgeStatus = `<span class="badge badge-success">${m.status}</span>`;
      } else if (m.status === 'atrasada') {
        badgeStatus = `<span class="badge badge-danger">Atrasada</span>`;
      } else {
        badgeStatus = `<span class="badge badge-warning">Pendente</span>`;
      }

      return `
        <tr>
          <td>${Utils.formatarDataBr(m.data)}</td>
          <td><strong>${m.descricao}</strong></td>
          <td><span class="badge badge-info">${m.categoria}</span></td>
          <td style="color: var(--text-secondary);">${m.forma}</td>
          <td>${badgeStatus}</td>
          <td class="privacy-value ${valorClass}">${sinal} ${Utils.formatarMoeda(m.valor)}</td>
          <td>
            <div style="display: flex; gap: 0.35rem;">
              <button class="btn btn-secondary btn-sm" onclick="Movimentacoes.editarItem('${m.tipo}', '${m.id}')" title="Editar">✏️</button>
              <button class="btn btn-secondary btn-sm" onclick="Movimentacoes.excluirItem('${m.tipo}', '${m.id}')" title="Excluir">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  editarItem(tipo, id) {
    if (tipo === 'receita') {
      Receitas.abrirModalEdicao(id);
    } else {
      Despesas.abrirModalEdicao(id);
    }
  },

  excluirItem(tipo, id) {
    if (confirm('Tem certeza de que deseja excluir este registro?')) {
      if (tipo === 'receita') {
        State.excluirReceita(id);
      } else {
        State.excluirDespesa(id);
      }
      Utils.notificar('Lançamento excluído com sucesso.', 'info');
    }
  },

  configurarEventos() {
    const btnTodas = document.getElementById('btn-filtro-todas');
    const btnRec = document.getElementById('btn-filtro-receitas');
    const btnDesp = document.getElementById('btn-filtro-despesas');
    const inputBusca = document.getElementById('input-busca-movimentacoes');
    const mesSelector = document.getElementById('select-mes-referencia');

    const atualizarBotoes = (ativo) => {
      [btnTodas, btnRec, btnDesp].forEach(b => {
        if (!b) return;
        b.classList.remove('btn-primary');
        b.classList.add('btn-secondary');
      });
      if (ativo) {
        ativo.classList.remove('btn-secondary');
        ativo.classList.add('btn-primary');
      }
    };

    // filtros por tipo
    if (btnTodas) {
      btnTodas.addEventListener('click', () => {
        this.filtroAtual = 'todas';
        atualizarBotoes(btnTodas);
        this.renderizar(State.dados);
      });
    }
    if (btnRec) {
      btnRec.addEventListener('click', () => {
        this.filtroAtual = 'receitas';
        atualizarBotoes(btnRec);
        this.renderizar(State.dados);
      });
    }
    if (btnDesp) {
      btnDesp.addEventListener('click', () => {
        this.filtroAtual = 'despesas';
        atualizarBotoes(btnDesp);
        this.renderizar(State.dados);
      });
    }

    // selector de mês
    if (mesSelector) {
      const mesAtual = State.dados?.config?.mesReferencia;
      if (mesAtual) mesSelector.value = mesAtual;

      // prevenir múltiplos listeners
      if (!mesSelector._listenerAdded) {
        mesSelector.addEventListener('change', (e) => {
          const novoMes = e.target.value; // YYYY-MM
          if (novoMes) {
            State.definirMesReferencia(novoMes);
            this.renderizar(State.dados);
          }
        });
        mesSelector._listenerAdded = true;
      }
    }

    // busca por texto
    if (inputBusca) {
      inputBusca.addEventListener('input', (e) => {
        this.termoBusca = e.target.value;
        this.renderizar(State.dados);
      });
    }
  } // fim configurarEventos
}; // fim Movimentacoes

