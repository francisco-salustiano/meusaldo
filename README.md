# MeuSaldo 2.0 — Plataforma de Organização e Previsão Financeira

> *"Organize hoje. Antecipe amanhã. Tenha controle sobre seu dinheiro."*

🔗 **Demonstração online:** [meusaldo-system.netlify.app](https://meusaldo-system.netlify.app)

Aplicação web progressiva (PWA) de gestão e planejamento financeiro pessoal, com identidade visual de fintech em tema escuro (Glassmorphism). Desenvolvida em **Vanilla JavaScript, HTML5 e CSS3**, sem frameworks. Roda direto no navegador ou pode ser instalada como aplicativo. Os dados financeiros ficam salvos no próprio dispositivo (`localStorage`), sem backend e sem envio de informações para servidores.

---

## 📸 Capturas de Tela

### Dashboard
![Dashboard do MeuSaldo](screenshots/dashboard.png)

### Movimentações
![Movimentações financeiras](screenshots/movimentacoes.png)

### Cartões e Dívidas
![Cartões e dívidas](screenshots/cartoes.png)

### Previsão Financeira
![Previsão financeira](screenshots/previsao.png)

### Relatórios
![Relatórios e gráficos](screenshots/relatorios.png)

---

## ✨ Principais Funcionalidades

- **Previsão financeira (7 a 90 dias):** projeção do fluxo de caixa com base em receitas previstas, despesas pendentes, parcelas de dívidas e vencimentos de faturas, com alertas de risco de saldo negativo.
- **Cartões de crédito:** compras consomem o limite sem debitar a conta corrente. Compras após o dia de fechamento entram na fatura do mês seguinte, com controle de parcelas por mês de competência. O pagamento da fatura debita a conta, entra nas despesas do mês e restabelece o limite.
- **Dívidas e financiamentos:** amortização de parcelas e acompanhamento do saldo devedor.
- **Cartão Alimentação (VA/VR) separado:** saldo isolado, com recarga rápida, sem distorcer o saldo da conta corrente.
- **Simulador "Posso comprar isso?":** mostra o impacto de uma compra no fluxo de caixa dos próximos 30 dias e no orçamento da categoria.
- **Orçamento, metas e calendário:** limites mensais por categoria, objetivos com acompanhamento de progresso e grade mensal de compromissos.
- **Alertas e insights:** detecção automática de atrasos e estouro de orçamento, além de diagnósticos da carteira.
- **Relatórios e backup:** gráficos interativos, exportação de extrato em CSV e backup/restauração completa em JSON.
- **Privacidade instantânea:** botão na barra superior para ocultar/desfocar os valores da tela.
- **Perfil local:** nome e foto de avatar, com redimensionamento via Canvas e persistência no `localStorage`.
- **Precisão em centavos:** cálculos monetários feitos com números inteiros, evitando erros de ponto flutuante (`0.1 + 0.2`).

---

## 🛠️ Tecnologias Utilizadas

| Área | Tecnologia |
|---|---|
| Estrutura | HTML5 semântico e Canvas API |
| Estilo | CSS3 (Design Tokens em `:root`, Flexbox, Grid, Glassmorphism, responsividade dedicada) |
| Lógica | JavaScript ES6+ Vanilla, arquitetura modular, padrão Observer (Pub/Sub) para atualizar a interface |
| Ícones | Catálogo centralizado de SVG inline |
| PWA | Web App Manifest e Service Worker |
| Persistência | `localStorage` |
| Gráficos | [Chart.js](https://www.chartjs.org/) (carregado via CDN) |
| Fonte | Inter (Google Fonts) |

---

## 📂 Estrutura de Arquivos

```
meusaldo/
│
├── index.html              # Estrutura base da SPA e registro do PWA
├── manifest.json           # Manifesto do aplicativo instalável (PWA)
├── service-worker.js       # Cache e suporte offline
├── icon.svg                # Ícone vetorial do aplicativo
│
├── css/
│   ├── style.css           # Design Tokens, tema dark e layout principal
│   ├── components.css      # Cards, tabelas, seletor de mês, modais, badges e toasts
│   └── responsive.css      # Adaptações para celulares e tablets
│
├── js/
│   ├── utils.js            # Formatação de moeda, datas, toasts e ícones SVG
│   ├── storage.js          # Persistência no localStorage e backup/restauração JSON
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
│   ├── configuracoes.js    # Saldo inicial, dados de demonstração, reset e backup
│   ├── simulador.js        # Simulador "Posso comprar isso?"
│   └── onboarding.js       # Mini tour de 3 passos no primeiro acesso
│
├── screenshots/            # Imagens usadas neste README
└── README.md
```

---

## 🚀 Como Executar

Por ser uma aplicação client-side, não há instalação de dependências nem etapa de build.

1. Baixe o projeto (se vier em `.zip`, extraia a pasta inteira antes de abrir).
2. Abra o `index.html` no navegador.

Para testar os recursos de PWA e Service Worker localmente, use um servidor local:

```bash
npx serve .
# ou
python -m http.server 8080
```

---

## 📱 Instalando como Aplicativo (PWA)

Com o site publicado em HTTPS (como no link da demonstração):

- **PC (Chrome / Edge):** clique no ícone de instalar na barra de endereço.
- **Android (Chrome):** menu (⋮) → *Instalar aplicativo*.
- **iOS (Safari):** botão *Compartilhar* → *Adicionar à Tela de Início*.

> A instalação e alguns recursos de PWA variam conforme o navegador e o dispositivo.

---

## 🔒 Privacidade, Armazenamento e Offline

- Todos os dados financeiros ficam no `localStorage` do seu dispositivo. O app não possui backend e não envia esses dados a servidores.
- O Service Worker guarda os arquivos do app em cache, então ele pode abrir sem internet depois do primeiro acesso online.
- **Dependências externas:** os gráficos (Chart.js) e a fonte Inter são carregados de CDNs (jsDelivr e Google Fonts). Sem conexão, o app continua abrindo a partir do cache, mas os gráficos só aparecem se esses arquivos já tiverem sido salvos durante um acesso anterior.

---

## 💡 Boas Práticas de Uso

- **Primeiro acesso:** o sistema inicia com dados de demonstração. Para começar do zero, acesse *Configurações → Zerar Todos os Dados*.
- **Backup:** use *Configurações → Baixar Backup JSON* periodicamente, ou para migrar seus dados entre computador e celular.
- **Atualização do cache (para quem desenvolve):** ao publicar alterações, incremente a constante `CACHE_NAME` no topo do `service-worker.js` para que os dispositivos instalados recebam a versão mais recente.

---

## 🧭 Status e Próximos Passos

Projeto em evolução. Ideias para as próximas versões:

- Servir o Chart.js e a fonte localmente, para o modo offline não depender de CDN.
- Testes automatizados para as regras de `calculations.js`.
- Validar a instalação do PWA em mais dispositivos.