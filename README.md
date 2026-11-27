MeuSaldo 2.0 — Plataforma de Organização e Previsão Financeira

Link da plataforma - https://meusaldo-system.netlify.app

"Organize hoje. Antecipe amanhã. Tenha controle sobre seu dinheiro."

Aplicação web progressiva (PWA) completa de gestão e planejamento financeiro pessoal com identidade visual Fintech Dark Theme (Glassmorphism), desenvolvida 100% em Vanilla JavaScript, HTML5 e CSS3. Projetada para rodar diretamente no navegador ou instalada como aplicativo no celular e no computador, com privacidade total e suporte offline sem dependência de servidores externos.

✨ Destaques do Projeto

PWA Instalável & Suporte Offline: Configurado com manifest.json e service-worker.js para instalação nativa em Android, iOS e Desktop, garantindo carregamento rápido e funcionamento mesmo sem conexão com a internet.

Identidade Visual de Fintech (Glassmorphism Dark): Interface responsiva otimizada para desktop e mobile (com rolagem isolada nas tabelas), ícones 100% padronizados em SVG inline (Utils.icone), favicon SVG customizado e seletor de mês interativo (◀ Mês/Ano ▶).

Perfil de Usuário Local: Personalização de nome e foto de avatar com redimensionamento automático via HTML5 Canvas e persistência direta no localStorage.

Arquitetura Modular em Vanilla JS: Separação limpa entre Estado Central (state.js), Regras de Negócio e Cálculos (calculations.js), Persistência (storage.js) e módulos visuais independentes.

Precisão Financeira em Centavos: Cálculos monetários processados internamente como números inteiros em centavos, eliminando erros de arredondamento de ponto flutuante em JavaScript (0.1 + 0.2).

Cartão Alimentação (VA/VR) Separado: Controle de saldo isolado para benefícios de alimentação/refeição com recarga rápida, sem distorcer o saldo disponível em conta corrente.

Previsão Financeira Futura (7 a 90 dias): Projeção da curva de fluxo de caixa baseada em receitas previstas, despesas pendentes, parcelas de dívidas e vencimentos de faturas de cartão, destacando picos de entrada/saída e alertas proativos de risco de saldo negativo.

Ciclo Completo de Cartões e Dívidas:

Compras no cartão consomem o limite sem subtrair indevidamente da conta corrente.

Suporte a despesas/assinaturas fixas no cartão sem comprometer indevidamente o limite anual.

Compras feitas após o dia de fechamento entram automaticamente na fatura do mês seguinte, com controle de parcelas por mês de competência.

Faturas em aberto integram Próximos Vencimentos, Contas Pendentes e o Saldo Projetado.

O pagamento da fatura debita da conta corrente, contabiliza nas despesas do mês e restabelece o limite disponível.

Controle de dívidas e financiamentos com amortização de parcelas e acompanhamento do saldo devedor.

Privacidade Instantânea: Botão na barra superior para ocultar/desfocar todos os valores sensíveis da tela com um clique.

Relatórios, Insights e Backup: Diagnósticos automáticos da carteira, gráficos interativos, exportação de extrato em CSV e backup/restauração completa em JSON.

🛠️ Tecnologias Utilizadas

HTML5 Semântico & Canvas API: Estrutura acessível e processamento local de imagem do perfil.

CSS3 Moderno: Design Tokens (:root), Flexbox, CSS Grid, Glassmorphism, animações suaves e responsividade dedicada (responsive.css).

JavaScript (ES6+ Vanilla):

Arquitetura modular sem frameworks externos.

Padrão Observer (Pub/Sub) para atualização reativa da interface.

Catálogo centralizado de ícones vetoriais SVG inline.

PWA (Web App Manifest & Service Worker): Cache inteligente e experiência standalone no celular e PC.

LocalStorage API: Persistência de dados 100% local e privada no dispositivo do usuário.

Chart.js: Renderização de gráficos de fluxo de caixa, balanço mensal e despesas por categoria.

📂 Estrutura de Arquivos

meusaldo/
│
├── index.html              # Estrutura base da SPA e registro do PWA
├── manifest.json           # Manifesto do aplicativo instalável (PWA)
├── service-worker.js       # Gerenciamento de cache e suporte offline
├── icon.svg                # Ícone vetorial do aplicativo
│
├── css/
│   ├── style.css           # Design Tokens, tema dark e layout principal
│   ├── components.css      # Cards, tabelas, seletor de mês, modais, badges e toasts
│   └── responsive.css      # Enquadramento e adaptações para celulares e tablets
│
├── js/
│   ├── utils.js            # Formatação de moeda, datas, notificações toast e ícones SVG
│   ├── storage.js          # Persistência no LocalStorage e backup/restauração JSON
│   ├── state.js            # Estado único da aplicação e notificação de mudanças
│   ├── calculations.js     # Regras financeiras (saldo atual, projetado, faturas, VA/VR)
│   ├── app.js              # Inicializador, roteador SPA e atalhos rápidos
│   ├── dashboard.js        # Visão geral, resumo inteligente, perfil e seletor de mês
│   ├── movimentacoes.js    # Extrato consolidado com busca em tempo real e filtros
│   ├── receitas.js         # Controle de entradas e confirmação de recebimento
│   ├── despesas.js         # Controle de saídas, recorrências e status de vencimento
│   ├── cartoes.js          # Cartões de crédito, parcelamentos e pagamento de faturas
│   ├── dividas.js          # Empréstimos, amortização de parcelas e saldo devedor
│   ├── orcamento.js        # Planejamento mensal de limites por categoria
│   ├── previsao.js         # Curva de fluxo de caixa futuro (7, 15, 30, 60 e 90 dias)
│   ├── calendario.js       # Grade mensal com inspeção de compromissos por data
│   ├── metas.js            # Objetivos financeiros e acompanhamento de progresso
│   ├── alertas.js          # Detecção automática de atrasos e estouro de orçamento
│   ├── insights.js         # Diagnósticos e inteligência financeira da carteira
│   ├── relatorios.js       # Gráficos analíticos e exportação em CSV
│   └── configuracoes.js    # Saldo inicial, dados de demonstração, reset e backup
│
└── README.md               # Documentação técnica do projeto


🚀 Como Executar e Instalar

Rodando localmente

Por ser uma aplicação 100% client-side:

Baixe o projeto e, caso esteja compactado (.zip), extraia a pasta inteira antes de abrir.

Abra o arquivo index.html diretamente no navegador (Chrome, Edge, Firefox, Brave ou Safari).

Para testar os recursos de PWA / Service Worker localmente, utilize um servidor local:

npx serve .
# ou
python -m http.server 8080


Instalando como Aplicativo (PWA)

Quando publicado em um endereço HTTPS (como Netlify, Vercel ou GitHub Pages):

PC (Chrome / Edge): clique no ícone de Instalar aplicativo na barra de endereço do navegador.

Android (Chrome): abra o menu (⋮) e toque em Instalar aplicativo.

iOS (Safari): toque no botão Compartilhar e selecione Adicionar à Tela de Início.

💡 Boas Práticas de Uso

Primeiro Acesso: O sistema inicia com dados de demonstração para facilitar o teste de todas as telas. Para começar do zero, acesse Configurações → Zerar Todos os Dados.

Privacidade e Armazenamento Local: Todos os dados financeiros ficam salvos exclusivamente no localStorage do seu dispositivo — nenhuma informação é enviada para servidores externos.

Backup e Portabilidade: Utilize Configurações → Baixar Backup JSON periodicamente para guardar uma cópia de segurança ou migrar seus dados entre o computador e o celular.

Atualização do Cache PWA: Ao publicar novas alterações no código, incremente a constante CACHE_NAME no topo do service-worker.js para garantir que os dispositivos instalados recebam a versão mais recente.