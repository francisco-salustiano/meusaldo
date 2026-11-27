/**
 * MEUSALDO 2.0 - MÓDULO DE CONFIGURAÇÕES E BACKUP
 */

const Configuracoes = {
  renderizar(dados) {
    if (!dados) return;

    const inputSaldoInicial = document.getElementById('config-saldo-inicial');
    const inputLimiteAlerta = document.getElementById('config-limite-alerta');

    if (inputSaldoInicial) {
      inputSaldoInicial.value = ((dados.config.saldoInicial || 0) / 100).toFixed(2);
    }

    if (inputLimiteAlerta) {
      inputLimiteAlerta.value = ((dados.config.limiteAlertaSaldo || 20000) / 100).toFixed(2);
    }
  },

  configurarEventos() {
    const btnSalvar = document.getElementById('btn-salvar-config');
    const btnDemo = document.getElementById('btn-carregar-demo');
    const btnLimpar = document.getElementById('btn-limpar-dados');
    const btnExportar = document.getElementById('btn-exportar-backup');
    const inputImportar = document.getElementById('input-importar-backup');

    if (btnSalvar) {
      btnSalvar.addEventListener('click', () => {
        const inputSaldo = document.getElementById('config-saldo-inicial');
        const inputAlerta = document.getElementById('config-limite-alerta');

        const valorSaldoCentavos = Utils.paraCentavos(inputSaldo.value);
        const valorAlertaCentavos = Utils.paraCentavos(inputAlerta.value);

        State.dados.config.saldoInicial = valorSaldoCentavos;
        State.dados.config.limiteAlertaSaldo = valorAlertaCentavos;
        State.notificar();

        Utils.notificar('Parâmetros salvos com sucesso!', 'success');
      });
    }

    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        if (confirm('Deseja restaurar os dados de demonstração? Isso substituirá seus dados atuais.')) {
          State.restaurarDemonstracao();
          Utils.notificar('Carteira de demonstração restaurada!', 'success');
        }
      });
    }

    if (btnLimpar) {
      btnLimpar.addEventListener('click', () => {
        if (confirm('ATENÇÃO: Deseja apagar permanentemente todas as receitas, despesas, cartões e metas? Essa ação não pode ser desfeita.')) {
          if (confirm('Confirmação final: Tem certeza absoluta?')) {
            State.limparTudo();
            Utils.notificar('Todos os dados foram apagados.', 'info');
          }
        }
      });
    }

    if (btnExportar) {
      btnExportar.addEventListener('click', () => {
        Storage.exportarBackupJson(State.dados);
        Utils.notificar('Backup JSON baixado com sucesso!', 'success');
      });
    }

    if (inputImportar) {
      inputImportar.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const dadosImportados = JSON.parse(event.target.result);
            if (Storage.validarEstrutura(dadosImportados)) {
              State.substituirDados(dadosImportados);
              Utils.notificar('Backup importado e restaurado com sucesso!', 'success');
            } else {
              alert('Arquivo de backup inválido ou incompatível com o formato do MeuSaldo.');
            }
          } catch (err) {
            alert('Erro ao processar o arquivo JSON. Certifique-se de que é um arquivo válido.');
          }
        };
        reader.readAsText(file);
      });
    }
  }
};
