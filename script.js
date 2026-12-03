/*
    URL principal da API.
    Essa URL permite buscar os produtos disponíveis.
*/
const API_URL = "https://dummyjson.com/products";

/*
    Define a quantidade máxima de produtos disponíveis no catálogo.
*/
const LIMITE_PRODUTOS = 20;

/*
    Guarda os produtos recebidos da API para permitir a busca.
*/
let produtosDisponiveis = [];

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
                    <button class="btn-buy">
                        Comprar agora
                    </button>
                `}

            </div>

        </div>
    `;

}

// ==================================================
// FUNÇÃO PARA EXIBIR PRODUTOS
// ==================================================

/*
    Mostra os cards recebidos ou uma mensagem
    quando nenhum produto corresponde à busca.
*/
function exibirProdutos(produtos) {

    const container = document.getElementById("lista-produtos");

    if (produtos.length === 0) {
        container.innerHTML = `
            <p class="mensagem">
                Nenhum produto encontrado.
            </p>
        `;
        return;
    }

    container.innerHTML = produtos.map(produto => {
        return criarCard(produto);
    }).join("");

}

// ==================================================
// FUNÇÃO PARA CARREGAR OS PRODUTOS
// ==================================================

/*
    Busca os produtos na API e mostra os cards na página.
*/
async function carregaProdutos() {

    const container = document.getElementById("lista-produtos");

    container.innerHTML = '<p class="mensagem">Carregando produtos...</p>';

    try {

        const resposta = await fetch(`${API_URL}?limit=${LIMITE_PRODUTOS}`);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar os produtos.");
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados?.products)) {
            throw new Error("Formato de dados inválido.");
        }

        produtosDisponiveis = dados.products.slice(0, LIMITE_PRODUTOS);
        exibirProdutos(produtosDisponiveis);

    } catch (erro) {

        produtosDisponiveis = [];

        container.innerHTML = `
            <p class="mensagem">
                Não foi possível carregar os produtos.
            </p>
        `;

        console.error(erro);

    }
}

// ==================================================
// BUSCA DE PRODUTOS
// ==================================================

/*
    Filtra os produtos pelo nome ou pela descrição.
    Se o campo estiver vazio, mostra novamente todos.
*/
function buscarProdutos() {

    const campoBusca = document.getElementById("campo-busca-produtos");
    const termoBusca = campoBusca.value.trim().toLocaleLowerCase("pt-BR");

    if (termoBusca === "") {
        exibirProdutos(produtosDisponiveis);
        return;
    }

    const produtosFiltrados = produtosDisponiveis.filter(produto => {
        const textoProduto = `
            ${produto.title}
            ${produto.description}
        `.toLocaleLowerCase("pt-BR");

        return textoProduto.includes(termoBusca);
    });

    exibirProdutos(produtosFiltrados);

}

const botaoBuscar = document.getElementById("btn-buscar-produtos");
const campoBuscaProdutos = document.getElementById("campo-busca-produtos");

botaoBuscar.addEventListener("click", buscarProdutos);

/*
    Também executa a busca quando a pessoa pressiona Enter.
*/
campoBuscaProdutos.addEventListener("keydown", evento => {

    if (evento.key === "Enter") {
        evento.preventDefault();
        buscarProdutos();
    }

});

// ==================================================
// FUNÇÃO PARA CONSULTAR UM PRODUTO PELO ID
// ==================================================

/*
    Consulta um produto usando o ID digitado pelo usuário.
*/
async function consultaProduto() {

    const campoId = document.getElementById("produto-id");
    const resultado = document.getElementById("resultado-consulta");
    const id = campoId.value.trim();

    if (
        id === "" ||
        Number(id) < 1 ||
        Number(id) > LIMITE_PRODUTOS ||
        !Number.isInteger(Number(id))
    ) {
        resultado.innerHTML = `
            <p class="mensagem">
                Digite um ID válido entre 1 e ${LIMITE_PRODUTOS}.
            </p>
        `;

        return;
    }

    resultado.innerHTML = `
        <p class="mensagem">Buscando produto...</p>
    `;

    try {

        const resposta = await fetch(`${API_URL}/${id}`);

        if (resposta.status === 404) {
            throw new Error("Produto não encontrado.");
        }

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API.");
        }

        const produto = await resposta.json();

        resultado.innerHTML = criarCard(produto, true);

    } catch (erro) {

        let mensagem = "Não foi possível consultar o produto. Tente novamente.";

        if (erro.message === "Produto não encontrado.") {
            mensagem = "Produto não encontrado. Verifique o ID.";
        }

        resultado.innerHTML = `
            <p class="mensagem">
                ${mensagem}
            </p>
        `;

        console.error(erro);

    }

}

// ==================================================
// CARROSSEL DE DESTAQUES
// ==================================================

const carrossel = document.querySelector(".hero-carousel");

if (carrossel) {

    const slides = Array.from(
        carrossel.querySelectorAll(".carousel-slide")
    );

    const indicadores = Array.from(
        carrossel.querySelectorAll("[data-carousel-indicator]")
    );

    const botaoAnterior = carrossel.querySelector(
        '[data-carousel-direction="previous"]'
    );

    const botaoProximo = carrossel.querySelector(
        '[data-carousel-direction="next"]'
    );

    const prefereMovimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let indiceAtivo = slides.findIndex(slide => {
        return slide.classList.contains("is-active");
    });

    let temporizadorCarrossel = null;

    if (indiceAtivo < 0) {
        indiceAtivo = 0;
    }

    function mostrarSlide(indice) {

        indiceAtivo = (indice + slides.length) % slides.length;

        slides.forEach((slide, posicao) => {
            const estaAtivo = posicao === indiceAtivo;

            slide.classList.toggle("is-active", estaAtivo);
            slide.setAttribute("aria-hidden", String(!estaAtivo));
        });

        indicadores.forEach((indicador, posicao) => {
            indicador.setAttribute(
                "aria-current",
                String(posicao === indiceAtivo)
            );
        });

    }

    function pausarCarrossel() {

        if (temporizadorCarrossel !== null) {
            window.clearInterval(temporizadorCarrossel);
            temporizadorCarrossel = null;
        }

    }

    function iniciarCarrossel() {

        pausarCarrossel();

        const carrosselEstaEmUso =
            carrossel.matches(":hover") ||
            carrossel.contains(document.activeElement);

        if (
            slides.length < 2 ||
            prefereMovimentoReduzido.matches ||
            document.hidden ||
            carrosselEstaEmUso
        ) {
            return;
        }

        temporizadorCarrossel = window.setInterval(() => {
            mostrarSlide(indiceAtivo + 1);
        }, 5000);

    }

    function mudarSlide(indicacao) {
        mostrarSlide(indiceAtivo + indicacao);
        iniciarCarrossel();
    }

    if (botaoAnterior) {
        botaoAnterior.addEventListener("click", () => {
            mudarSlide(-1);
        });
    }

    if (botaoProximo) {
        botaoProximo.addEventListener("click", () => {
            mudarSlide(1);
        });
    }

    indicadores.forEach((indicador, posicao) => {
        indicador.addEventListener("click", () => {
            mostrarSlide(posicao);
            iniciarCarrossel();
        });
    });

    carrossel.addEventListener("mouseenter", pausarCarrossel);
    carrossel.addEventListener("mouseleave", iniciarCarrossel);
    carrossel.addEventListener("focusin", pausarCarrossel);

    carrossel.addEventListener("focusout", evento => {
        if (!carrossel.contains(evento.relatedTarget)) {
            iniciarCarrossel();
        }
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            pausarCarrossel();
        } else {
            iniciarCarrossel();
        }
    });

    mostrarSlide(indiceAtivo);
    iniciarCarrossel();

}

// ==================================================
// EVENTOS DA CONSULTA POR ID
// ==================================================

document
    .getElementById("btn-consultar")
    .addEventListener("click", consultaProduto);

document
    .getElementById("produto-id")
    .addEventListener("keydown", evento => {

        if (evento.key === "Enter") {
            evento.preventDefault();
            consultaProduto();
        }

    });

// ==================================================
// INICIALIZAÇÃO DO PROJETO
// ==================================================

carregaProdutos();