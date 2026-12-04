
// ==================================================
// CARRINHO DE COMPRAS - VITRA
// ==================================================

// Recupera os produtos armazenados no navegador

const carrinho = carregarCarrinho();


// ==================================================
// RECUPERAÇÃO DOS PRODUTOS
// ==================================================

function carregarCarrinho() {

    try {

        const dados = localStorage.getItem("carrinho");

        const produtos = JSON.parse(dados);

        // Verifica se os dados são válidos

        if (!Array.isArray(produtos)) {
            return [];
        }

        // Remove registros inválidos

        return produtos.filter(produto => {

            return produto &&
                Number.isInteger(produto.id) &&
                typeof produto.title === "string" &&
                Number.isFinite(produto.price) &&
                produto.price >= 0 &&
                Number.isInteger(produto.quantidade) &&
                produto.quantidade > 0;

        });

    } catch (erro) {

        console.error(
            "Erro ao recuperar o carrinho:",
            erro
        );

        return [];

    }

}


// ==================================================
// ARMAZENAMENTO LOCAL
// ==================================================

function salvarCarrinho() {

    try {

        localStorage.setItem(
            "carrinho",
            JSON.stringify(carrinho)
        );

    } catch (erro) {

        console.error(
            "Erro ao salvar o carrinho:",
            erro
        );

    }

}


// ==================================================
// FORMATAÇÃO DOS PREÇOS
// ==================================================

function formatarPrecoCarrinho(valor) {

    return Number(valor).toLocaleString("pt-BR", {

        style: "currency",
        currency: "BRL"

    });

}


// ==================================================
// PROTEÇÃO DOS TEXTOS
// ==================================================

function escaparHTMLCarrinho(valor) {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}


// ==================================================
// ADICIONAR PRODUTOS AO CARRINHO
// ==================================================

function adicionarAoCarrinho(produto) {

    // Verifica se o produto recebido é válido

    if (
        !produto ||
        !Number.isInteger(produto.id) ||
        typeof produto.title !== "string" ||
        !Number.isFinite(produto.price) ||
        produto.price < 0
    ) {

        console.error("Produto inválido.");

        return;

    }

    // Verifica se o produto já existe no carrinho

    const produtoExistente = carrinho.find(

        item => item.id === produto.id

    );

    if (produtoExistente) {

        // Aumenta a quantidade do produto existente

        produtoExistente.quantidade++;

    } else {

        // Adiciona um novo produto

        carrinho.push({

            id: produto.id,
            title: produto.title,
            price: produto.price,
            thumbnail: produto.thumbnail,
            quantidade: 1

        });

    }

    // Atualiza o armazenamento e a interface

    renderizarCarrinho();

}


// ==================================================
// ALTERAR QUANTIDADE
// ==================================================

function alterarQuantidade(id, valor) {

    const produto = carrinho.find(

        item => item.id === id

    );

    // Verifica se o produto existe

    if (!produto || !Number.isInteger(valor)) {
        return;
    }

    // Impede quantidades menores que 1

    if (produto.quantidade + valor < 1) {
        return;
    }

    // Atualiza a quantidade

    produto.quantidade += valor;

    renderizarCarrinho();

}


// ==================================================
// REMOVER PRODUTOS
// ==================================================

function removerProduto(id) {

    const indice = carrinho.findIndex(

        item => item.id === id

    );

    if (indice === -1) {
        return;
    }

    // Remove o produto selecionado

    carrinho.splice(indice, 1);

    renderizarCarrinho();

}


// ==================================================
// QUANTIDADE TOTAL DE PRODUTOS
// ==================================================

function calcularQuantidadeTotal() {

    return carrinho.reduce((total, produto) => {

        return total + produto.quantidade;

    }, 0);

}


// ==================================================
// CONTADOR DO CARRINHO NO CABEÇALHO
// ==================================================

function atualizarContadorCarrinho() {

    const contador = document.getElementById(
        "contador-carrinho"
    );

    if (!contador) {
        return;
    }

    // Atualiza a quantidade exibida

    contador.textContent = calcularQuantidadeTotal();

}


// ==================================================
// CALCULAR O TOTAL DO PEDIDO
// ==================================================

function calcularTotal() {

    // Calcula o valor de todos os produtos

    const total = carrinho.reduce((acumulador, produto) => {

        return acumulador +
            (produto.price * produto.quantidade);

    }, 0);

    const quantidade = calcularQuantidadeTotal();

    const valorFormatado = formatarPrecoCarrinho(total);


    // Localiza os elementos do resumo

    const totalCarrinho = document.getElementById(
        "total-carrinho"
    );

    const subtotalCarrinho = document.getElementById(
        "subtotal-carrinho"
    );

    const quantidadeCarrinho = document.getElementById(
        "quantidade-carrinho"
    );

    const botaoFinalizar = document.getElementById(
        "btn-finalizar"
    );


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


    // Desabilita a compra quando o carrinho estiver vazio

    if (botaoFinalizar) {

        botaoFinalizar.disabled = carrinho.length === 0;

    }

}


// ==================================================
// CRIAÇÃO DOS CARDS DO CARRINHO
// ==================================================

function criarItemCarrinho(produto) {

    const subtotal = produto.price * produto.quantidade;

    return `

        <div class="item-carrinho">

            <img
                src="${escaparHTMLCarrinho(produto.thumbnail)}"
                alt="${escaparHTMLCarrinho(produto.title)}"
                class="imagem-carrinho"
                loading="lazy"
                width="100"
            >

            <div class="info-carrinho">

                <h3>
                    ${escaparHTMLCarrinho(produto.title)}
                </h3>

                <p>
                    Preço unitário:
                    ${formatarPrecoCarrinho(produto.price)}
                </p>

                <p class="subtotal-produto">

                    Subtotal:
                    ${formatarPrecoCarrinho(subtotal)}

                </p>


                <!-- Controle de quantidade -->

                <div class="controle-quantidade">

                    <button
                        type="button"
                        data-acao="diminuir"
                        data-id="${produto.id}"
                        aria-label="Diminuir quantidade"
                        ${produto.quantidade === 1 ? "disabled" : ""}
                    >
                        -
                    </button>

                    <span aria-live="polite">

                        ${produto.quantidade}

                    </span>

                    <button
                        type="button"
                        data-acao="aumentar"
                        data-id="${produto.id}"
                        aria-label="Aumentar quantidade"
                    >
                        +
                    </button>

                </div>


                <!-- Botão de remoção -->

                <button
                    type="button"
                    class="btn-remover"
                    data-acao="remover"
                    data-id="${produto.id}"
                >

                    Remover

                </button>

            </div>

        </div>

    `;

}


// ==================================================
// RENDERIZAÇÃO DO CARRINHO
// ==================================================

function renderizarCarrinho() {

    // Salva os produtos no navegador

    salvarCarrinho();


    // Atualiza o contador do cabeçalho

    atualizarContadorCarrinho();


    // Atualiza os valores do pedido

    calcularTotal();


    // Localiza a lista de produtos

    const listaCarrinho = document.getElementById(
        "lista-carrinho"
    );


    // Permite utilizar este arquivo também na página inicial

    if (!listaCarrinho) {
        return;
    }


    // Exibe uma mensagem quando o carrinho estiver vazio

    if (carrinho.length === 0) {

        listaCarrinho.innerHTML = `

            <p>
                Seu carrinho está vazio.
            </p>

            <a
                href="index.html#area-produtos"
                class="btn-carrinho"
            >

                Conhecer nossos produtos

            </a>

        `;

        return;

    }


    // Exibe todos os produtos adicionados

    listaCarrinho.innerHTML = carrinho

        .map(produto => criarItemCarrinho(produto))

        .join("");

}


// ==================================================
// EVENTOS DOS BOTÕES DO CARRINHO
// ==================================================

const listaCarrinhoPagina = document.getElementById(
    "lista-carrinho"
);

if (listaCarrinhoPagina) {

    listaCarrinhoPagina.addEventListener("click", evento => {

        const botao = evento.target.closest(
            "button[data-acao]"
        );

        if (!botao) {
            return;
        }

        const id = Number(botao.dataset.id);

        const acao = botao.dataset.acao;


        // Aumenta a quantidade

        if (acao === "aumentar") {

            alterarQuantidade(id, 1);

        }


        // Diminui a quantidade

        if (acao === "diminuir") {

            alterarQuantidade(id, -1);

        }


        // Remove o produto

        if (acao === "remover") {

            removerProduto(id);

        }

    });

}


// ==================================================
// FINALIZAÇÃO DA COMPRA
// ==================================================

function finalizarCompra() {

    // Verifica se existem produtos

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


    // Remove todos os produtos

    carrinho.length = 0;


    // Atualiza a interface e o armazenamento

    renderizarCarrinho();


    // Exibe a mensagem de confirmação

    alert(

        "Pedido demonstrativo finalizado com sucesso! " +
        "A VITRA agradece a sua preferência."

    );

}


// ==================================================
// EVENTO DE FINALIZAÇÃO
// ==================================================

const botaoFinalizarCompra = document.getElementById(
    "btn-finalizar"
);

if (botaoFinalizarCompra) {

    botaoFinalizarCompra.addEventListener(

        "click",

        finalizarCompra

    );

}


// ==================================================
// BOTÃO DO CARRINHO NO CABEÇALHO
// ==================================================

// Configura o botão somente na página do carrinho.
// Na página inicial, o script.js controla esse botão.

if (listaCarrinhoPagina) {

    const botaoCarrinhoPagina = document.querySelector(
        ".cart-button"
    );

    if (botaoCarrinhoPagina) {

        botaoCarrinhoPagina.addEventListener("click", () => {

            window.scrollTo({

                top: 0,
                behavior: "smooth"

            });

        });

    }

}


// ==================================================
// INICIALIZAÇÃO DO CARRINHO
// ==================================================

renderizarCarrinho();
