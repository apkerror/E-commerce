const carrinho = carregarCarrinho();

/* Recupera os produtos armazenados no navegador */
function carregarCarrinho() {

    try {

        // Busca os dados salvos no localStorage
        const dados = localStorage.getItem("carrinho");

        // Converte os dados armazenados em um array
        const produtos = JSON.parse(dados);

        // Verifica se os dados recuperados são válidos
        return Array.isArray(produtos) ? produtos : [];

    } catch (erro) {

        console.error("Erro ao recuperar o carrinho:", erro);

        return [];
    }
}

/* Salva os produtos do carrinho no navegador */
function salvarCarrinho() {

    try {

        // Converte o array em texto e armazena os dados
        localStorage.setItem(
            "carrinho",
            JSON.stringify(carrinho)
        );

    } catch (erro) {

        console.error("Erro ao salvar o carrinho:", erro);

    }
}

/* Adiciona um produto ao carrinho de compras */
function adicionarAoCarrinho(produto) {

    // Verifica se o produto já existe no carrinho
    const produtoExistente = carrinho.find(
        item => item.id === produto.id
    );

    if (produtoExistente) {

        // Aumenta a quantidade do produto existente
        produtoExistente.quantidade++;

    } else {

        // Adiciona um novo produto ao carrinho
        carrinho.push({
            id: produto.id,
            title: produto.title,
            price: produto.price,
            thumbnail: produto.thumbnail,
            quantidade: 1
        });

    }

    // Atualiza a interface do carrinho
    renderizarCarrinho();
}

/* Altera a quantidade de um produto no carrinho */
function alterarQuantidade(id, valor) {

    // Localiza o produto no carrinho
    const produto = carrinho.find(item => item.id === id);

    // Verifica se o produto existe
    if (!produto) {
        return;
    }

    // Impede que a quantidade seja menor que 1
    if (produto.quantidade + valor < 1) {
        return;
    }

    // Atualiza a quantidade do produto
    produto.quantidade += valor;

    // Atualiza a interface do carrinho
    renderizarCarrinho();
}

/* Remove um produto do carrinho de compras */
function removerProduto(id) {

    // Localiza a posição do produto no array
    const indice = carrinho.findIndex(
        item => item.id === id
    );

    // Verifica se o produto existe no carrinho
    if (indice === -1) {
        return;
    }

    // Remove o produto do array
    carrinho.splice(indice, 1);

    // Atualiza a interface do carrinho
    renderizarCarrinho();
}


/* Calcula e atualiza o resumo do pedido */
function calcularTotal() {

    // Calcula o valor dos produtos
    const total = carrinho.reduce((acumulador, produto) => {
        return acumulador + (produto.price * produto.quantidade);
    }, 0);

    // Calcula a quantidade total de unidades
    const quantidade = carrinho.reduce((acumulador, produto) => {
        return acumulador + produto.quantidade;
    }, 0);

    // Formata o valor em reais
    const valorFormatado = total.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    // Localiza os elementos do resumo
    const totalCarrinho = document.getElementById("total-carrinho");
    const subtotalCarrinho = document.getElementById("subtotal-carrinho");
    const quantidadeCarrinho = document.getElementById("quantidade-carrinho");
    const botaoFinalizar = document.getElementById("btn-finalizar");

    // Atualiza o valor total
    if (totalCarrinho) {
        totalCarrinho.textContent = valorFormatado;
    }

    // Atualiza o subtotal
    if (subtotalCarrinho) {
        subtotalCarrinho.textContent = valorFormatado;
    }

    // Atualiza a quantidade de itens
    if (quantidadeCarrinho) {
        quantidadeCarrinho.textContent = quantidade;
    }

    // Desabilita a finalização quando o carrinho estiver vazio
    if (botaoFinalizar) {
        botaoFinalizar.disabled = carrinho.length === 0;
    }
}


/* Atualiza o contador de produtos do carrinho */
function atualizarContadorCarrinho() {

    // Localiza o contador na página
    const contador = document.getElementById("contador-carrinho");

    // Verifica se o contador existe
    if (!contador) {
        return;
    }

    // Soma as quantidades de todos os produtos
    const quantidadeTotal = carrinho.reduce((total, produto) => {

        return total + produto.quantidade;

    }, 0);

    // Atualiza o contador na interface
    contador.textContent = quantidadeTotal;
}

function renderizarCarrinho() {

  // Salva os produtos no navegador
  salvarCarrinho();

  // Atualiza o contador de produtos
  atualizarContadorCarrinho();

  // Localiza os elementos do carrinho
  const listaCarrinho = document.getElementById("lista-carrinho");
  const totalCarrinho = document.getElementById("total-carrinho");

  // Verifica se a página possui a interface do carrinho
  if (!listaCarrinho || !totalCarrinho) {
      return;
  }

  // Atualiza o resumo do pedido
  calcularTotal();

    // Exibe uma mensagem caso o carrinho esteja vazio
    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = `
            <p>Seu carrinho está vazio.</p>
        `;
        return;
    }

    // Cria a estrutura HTML dos produtos adicionados
    listaCarrinho.innerHTML = carrinho.map(produto => {

        return `
            <div class="item-carrinho">

                <img
                    src="${produto.thumbnail}"
                    alt="${produto.title}"
                    class="imagem-carrinho"
                    width="80"
                >

                <div class="info-carrinho">

                    <h3>${produto.title}</h3>

                    <p>Preço unitário: R$ ${produto.price.toFixed(2)}</p>

                    <p class="subtotal-produto">
                        Subtotal: ${(produto.price * produto.quantidade).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })}
                    </p>

                    <!-- Controle de quantidade do produto -->
                    <div class="controle-quantidade">

                        <button onclick="alterarQuantidade(${produto.id}, -1)">
                            -
                        </button>

                        <span>${produto.quantidade}</span>

                        <button onclick="alterarQuantidade(${produto.id}, 1)">
                            +
                        </button>

                    </div>

                    <!-- Botão para remover o produto do carrinho -->
                    <button
                        class="btn-remover"
                        onclick="removerProduto(${produto.id})"
                    >
                        Remover
                    </button>


                </div>

            </div>
        `;

    }).join("");
}

/* Simula a finalização de uma compra */
function finalizarCompra() {

    // Verifica se existem produtos no carrinho
    if (carrinho.length === 0) {
        return;
    }

    // Solicita a confirmação do usuário
    const confirmar = confirm(
        "Deseja finalizar este pedido demonstrativo?"
    );

    if (!confirmar) {
        return;
    }

    // Remove todos os produtos do carrinho
    carrinho.length = 0;

    // Atualiza a interface e o armazenamento
    renderizarCarrinho();

    // Exibe uma mensagem de confirmação
    alert("Pedido demonstrativo finalizado com sucesso!");
}

/* Configura o botão de finalização */
const botaoFinalizarCompra = document.getElementById("btn-finalizar");

if (botaoFinalizarCompra) {
    botaoFinalizarCompra.addEventListener("click", finalizarCompra);
}

// Inicializa o carrinho ao carregar a página
renderizarCarrinho();