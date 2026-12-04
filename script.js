
/*
    URL principal da API.
    Essa URL permite buscar os produtos disponíveis.
*/
const API_URL = "https://dummyjson.com/products";

/*
    Define a quantidade máxima de produtos
    disponíveis no catálogo.
*/
const LIMITE_PRODUTOS = 20;

/*
    Recupera os produtos salvos no navegador.
    Caso não existam produtos salvos,
    inicializa o carrinho vazio.
*/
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

/* Calcula e atualiza o valor total do carrinho */
function calcularTotal() {

    // Calcula o valor considerando preço e quantidade
    const total = carrinho.reduce((acumulador, produto) => {

        return acumulador + (produto.price * produto.quantidade);

    }, 0);

    // Localiza o elemento responsável por exibir o total
    const totalCarrinho = document.getElementById("total-carrinho");

    // Formata o valor no padrão monetário brasileiro
    totalCarrinho.textContent = total.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function renderizarCarrinho() {

    // Salva os dados atualizados no navegador
    salvarCarrinho();

    // Atualiza o valor total da compra
    calcularTotal();

    const listaCarrinho = document.getElementById("lista-carrinho");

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

// ==================================================
// FUNÇÃO PARA CRIAR OS CARDS DOS PRODUTOS
// ==================================================

/*
    Recebe um produto e retorna sua estrutura HTML.
    Essa função permite reutilizar a criação dos cards.
*/
function criarCard(produto, individual = false) {

    return `
        <div class="product-card">

            <img
                src="${produto.thumbnail}"
                alt="${produto.title}"
                class="product-image"
                loading="lazy"
            >

            <div class="product-info">

                <h3 class="product-title">
                    ${produto.title}
                </h3>

                <p class="product-description">
                    ${produto.description}
                </p>

                <div class="product-price">
                    R$ ${produto.price.toFixed(2)}
                </div>

                ${individual ? `
                    <p>
                        ID: ${produto.id}
                    </p>
                ` : `
                    <button class="btn-buy" data-id="${produto.id}">
                        Comprar agora
                    </button>
                `}

            </div>

        </div>
    `;

}

// ==================================================
// FUNÇÃO PARA CARREGAR OS PRODUTOS
// ==================================================

/*
    async permite utilizar await dentro da função.
    Essa função será responsável por buscar os produtos
    e mostrar os resultados na página.
*/
async function carregaProdutos() {

    // Localiza a área onde os cards serão exibidos
    const container = document.getElementById("lista-produtos");

    // Exibe uma mensagem enquanto os produtos são carregados
    container.innerHTML = '<p class="mensagem">Carregando produtos...</p>';

    try {

        /*
            fetch realiza uma requisição HTTP para a API.
            O parâmetro limit=20 determina que serão buscados
            somente 20 produtos.
        */
        const resposta = await fetch(`${API_URL}?limit=${LIMITE_PRODUTOS}`);

        // Verifica se a requisição foi realizada corretamente
        if (!resposta.ok) {
            throw new Error("Erro ao buscar os produtos.");
        }

        /*
            Converte a resposta da API para o formato JSON.
            Assim conseguimos acessar os dados utilizando JavaScript.
        */
        const dados = await resposta.json();

        /*
            Verifica se a API retornou uma lista
            de produtos válida.
        */
        if (!Array.isArray(dados?.products)) {

            throw new Error("Formato de dados inválido.");

        }    

        /*
            Gera o HTML de todos os produtos
            e insere os cards no container de uma única vez.
        */
        container.innerHTML = dados.products.map(produto => {

            return criarCard(produto);

        }).join("");

            /* Configura os botões de compra dos produtos */
            container.querySelectorAll(".btn-buy").forEach(botao => {

                botao.addEventListener("click", function() {

                    // Identifica o ID do produto selecionado
                    const id = Number(botao.dataset.id);

                    // Busca o produto na lista carregada pela API
                    const produto = dados.products.find(
                        item => item.id === id
                    );

                    // Adiciona o produto encontrado ao carrinho
                    if (produto) {
                        adicionarAoCarrinho(produto);
                    }

            });

        });

    } catch (erro) {

        // Exibe uma mensagem caso aconteça algum problema
        container.innerHTML = `
            <p class="mensagem">
                Não foi possível carregar os produtos.
            </p>
        `;

        // Mostra o erro no console do navegador
        console.error(erro);

    }
}


// ==================================================
// FUNÇÃO PARA CONSULTAR UM PRODUTO PELO ID
// ==================================================

/*
    Essa função permite buscar um produto específico.
    Ela utiliza o ID digitado pelo usuário para consultar
    diretamente o endereço /products/{id} da API.
*/
async function consultaProduto() {

    // Captura o campo onde o usuário digita o ID
    const campoId = document.getElementById("produto-id");

    // Captura a área onde o resultado será exibido
    const resultado = document.getElementById("resultado-consulta");

    // Obtém o valor digitado pelo usuário
    const id = campoId.value.trim();

    // Verifica se o ID está dentro do intervalo permitido
if (id === "" || Number(id) < 1 || Number(id) > LIMITE_PRODUTOS || !Number.isInteger(Number(id))) {

        resultado.innerHTML = `
            <p class="mensagem">
                Digite um ID válido entre 1 e ${LIMITE_PRODUTOS}.
            </p>
        `;

        return;
    }

    // Mostra uma mensagem enquanto a consulta é realizada
    resultado.innerHTML = `
        <p class="mensagem">Buscando produto...</p>
    `;

    try {

        /*
            Busca um produto específico utilizando seu ID.
            Exemplo: /products/1 retorna o produto de ID 1.
        */
        const resposta = await fetch(`${API_URL}/${id}`);

        // Verifica se o produto não existe na API
        if (resposta.status === 404) {
            throw new Error("Produto não encontrado.");
        }

        // Verifica outros erros na requisição
        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API.");
        }

        // Converte os dados recebidos para JSON
        const produto = await resposta.json();

        // Cria o card da consulta individual
        resultado.innerHTML = criarCard(produto, true);

    } catch (erro) {

        // Define uma mensagem de acordo com o erro ocorrido
        let mensagem = "Não foi possível consultar o produto. Tente novamente.";

        if (erro.message === "Produto não encontrado.") {

            mensagem = "Produto não encontrado. Verifique o ID.";

        }

        // Exibe a mensagem de erro ao usuário
        resultado.innerHTML = `
            <p class="mensagem">
                ${mensagem}
            </p>
        `;

        // Exibe detalhes do erro no console
        console.error(erro);

    }

}


// ==================================================
// EVENTOS DOS BOTÕES
// ==================================================

/*
    addEventListener identifica quando o usuário clica
    no botão de consulta e executa a função correspondente.
*/
document.getElementById("btn-consultar").addEventListener("click", consultaProduto);

/*
    Permite consultar um produto pressionando
    a tecla Enter no campo de ID.
*/
document.getElementById("produto-id").addEventListener("keydown", function(evento) {

    if (evento.key === "Enter") {

        evento.preventDefault();

        consultaProduto();

    }

});


// ==================================================
// INICIALIZAÇÃO DO PROJETO
// ==================================================

// Carrega os produtos disponíveis na API
carregaProdutos();

// Exibe os produtos recuperados do localStorage
renderizarCarrinho();