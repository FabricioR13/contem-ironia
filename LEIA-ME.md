# Contém Ironia — catálogo (demonstração TF Solutions)

Abrir: dois cliques em `index.html` (ou publicar a pasta numa hospedagem).

## O que tem
- Categorias no topo, busca, fotos e preços (tirados do catálogo do WhatsApp da loja).
- "Monte sua personalização": camiseta, caneca e almofada, com tamanho, cor, ml da caneca,
  envio da arte, texto, prévia ao vivo e download em PNG e PDF com marca d'água.
- Carrinho com retirada na loja ou tele em Cachoeirinha, pedido pronto no WhatsApp da loja
  com link para a loja ver o design (`design.html`).
- Link de cada produto (`#produto/...`), prévia do link (Open Graph) e rodapé TF Solutions.

## A confirmar com a cliente (palpites no `js/dados.js`)
- Preço das almofadas (R$ 49,90 / 40x40 R$ 64,90) e das camisetas de bandas (R$ 59,90).
- Caneca 450 ml (+R$ 10), camiseta XG (+R$ 10), cores disponíveis de cada peça.
- Frente e verso: camiseta +R$ 15, almofada +R$ 10, caneca sem custo extra (palpites).
- Taxa da tele em Cachoeirinha (R$ 10,00).
- Entrega para o Brasil todo: por enquanto o site fala só de tele em Cachoeirinha.
- Prazo de produção dos personalizados e horário de funcionamento.
- Fotos melhores: as atuais foram recortadas dos prints e estão em baixa resolução.

## Antes de usar de verdade
- Modo demonstração: o link do design só abre no aparelho em que o pedido foi feito.
  Para abrir em qualquer celular, configurar o Firebase (`FIREBASE_CONFIG` em `js/dados.js`,
  Firestore coleção `pedidos` + Storage `pedidos/`).
- Trocar `SEU-DOMINIO` nas tags og do `index.html` pelo endereço final.
- Painel: hoje guarda tudo no navegador (localStorage) e a senha é de demonstração.
  Na versão final, levar para o Firebase (Auth + Firestore com regras isAdmin(), e-mail de
  suporte da TF na lista de admins) para funcionar entre aparelhos.

## Painel da loja (`painel/`, senha de demonstração: ironia)
- Início: botão Loja ABERTA/FECHADA (fechada = catálogo avisa e não envia pedido), recado
  para clientes, vendas, despesas e saldo do mês, estoque baixo, resumo do mês no WhatsApp.
- Pedidos: pedidos feitos pelo site; "Confirmar venda" lança no caixa e baixa o estoque.
- Produtos: preço, preço antigo (promo), "a partir de", estoque e peso POR TAMANHO (camisetas P–XG,
  almofadas 30×30/40×40, canecas 325/450 ml; toque em "Tamanhos ▾"), medidas/metragem,
  tamanhos, categorias, ocultar, foto com "Ajustar foto" (Foto inteira / Recortar).
- Caixa: entradas e saídas com categoria, forma de pagamento e data, por mês.
- Loja: taxa da tele, preço base da personalização, senha.
