const API_URL = "https://dummyjson.com/products";
const LIMITE_PRODUTOS = 20;

let produtosDisponiveis = [];
let categoriaSelecionada = "todas";

// ==================================================
// CRIAÇÃO E EXIBIÇÃO DOS CARDS
// ==================================================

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

                <h3 class="product-title">${produto.title}</h3>
                <p class="product-description">${produto.description}</p>

                <div class="product-price">
                    R$ ${produto.price.toFixed(2)}
                </div>

                ${individual ? `
                    <p>ID: ${produto.id}</p>
                ` : `
                    <button class="btn-buy">Comprar agora</button>
                `}

            </div>
        </div>
    `;

}

function exibirProdutos(produtos) {

    const container = document.getElementById("lista-produtos");

    if (produtos.length === 0) {
        container.innerHTML = `
            <p class="mensagem">
                Nenhum produto corresponde aos filtros selecionados.
            </p>
        `;
        return;
    }

    container.innerHTML = produtos
        .map(produto => criarCard(produto, false))
        .join("");

}

// ==================================================
// FILTROS POR CATEGORIA E TEXTO
// ==================================================

function formatarNomeCategoria(categoria) {

    return categoria
        .split("-")
        .map(palavra => {
            return palavra.charAt(0).toLocaleUpperCase("pt-BR") + palavra.slice(1);
        })
        .join(" ");

}

function criarBotaoCategoria(categoria, texto) {

    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "category-filter";
    botao.dataset.category = categoria;
    botao.textContent = texto;
    botao.setAttribute(
        "aria-pressed",
        String(categoria === categoriaSelecionada)
    );

    return botao;

}

function exibirFiltrosCategorias() {

    const container = document.getElementById("filtros-categorias");

    if (!container) {
        return;
    }

    const categorias = [
        ...new Set(
            produtosDisponiveis
                .map(produto => produto.category)
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b, "pt-BR"));

    container.replaceChildren();

    container.append(
        criarBotaoCategoria("todas", "Todas")
    );

    categorias.forEach(categoria => {
        container.append(
            criarBotaoCategoria(categoria, formatarNomeCategoria(categoria))
        );
    });

}

function aplicarFiltrosProdutos() {

    const campoBusca = document.getElementById("campo-busca-produtos");
    const termoBusca = campoBusca.value.trim().toLocaleLowerCase("pt-BR");

    const produtosFiltrados = produtosDisponiveis.filter(produto => {

        const correspondeCategoria =
            categoriaSelecionada === "todas" ||
            produto.category === categoriaSelecionada;

        const textoProduto = `
            ${produto.title}
            ${produto.description}
        `.toLocaleLowerCase("pt-BR");

        const correspondeBusca =
            termoBusca === "" ||
            textoProduto.includes(termoBusca);

        return correspondeCategoria && correspondeBusca;

    });

    exibirProdutos(produtosFiltrados);

}

const botaoBuscar = document.getElementById("btn-buscar-produtos");
const campoBuscaProdutos = document.getElementById("campo-busca-produtos");
const filtrosCategorias = document.getElementById("filtros-categorias");

botaoBuscar.addEventListener("click", aplicarFiltrosProdutos);

campoBuscaProdutos.addEventListener("keydown", evento => {
    if (evento.key === "Enter") {
        evento.preventDefault();
        aplicarFiltrosProdutos();
    }
});

filtrosCategorias.addEventListener("click", evento => {

    const botao = evento.target.closest("button[data-category]");

    if (!botao) {
        return;
    }

    categoriaSelecionada = botao.dataset.category;

    filtrosCategorias
        .querySelectorAll("button[data-category]")
        .forEach(filtro => {
            filtro.setAttribute(
                "aria-pressed",
                String(filtro === botao)
            );
        });

    aplicarFiltrosProdutos();

});

// ==================================================
// CARREGAMENTO DOS PRODUTOS
// ==================================================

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
        exibirFiltrosCategorias();
        aplicarFiltrosProdutos();

    } catch (erro) {

        produtosDisponiveis = [];
        exibirFiltrosCategorias();

        container.innerHTML = `
            <p class="mensagem">
                Não foi possível carregar os produtos.
            </p>
        `;

        console.error(erro);

    }

}

// ==================================================
// CONSULTA DE PRODUTO PELO ID
// ==================================================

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

// Carrega os produtos ao abrir a página
carregaProdutos();