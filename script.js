
// ==================================================
// CONFIGURAÇÕES DA API
// ==================================================

const API_URL = "https://dummyjson.com/products";
const LIMITE_PRODUTOS = 20;

// Armazena os produtos disponíveis no catálogo
let produtosDisponiveis = [];

// Armazena a categoria selecionada
let categoriaSelecionada = "todas";

// Controla o estado do carregamento
let carregandoProdutos = false;
let erroCarregamento = false;


// ==================================================
// ELEMENTOS DA PÁGINA
// ==================================================

const areaProdutos = document.getElementById("area-produtos");
const sobreLoja = document.getElementById("sobre-loja");

const abrirConsulta =
    document.getElementById("abrir-consulta") ||
    document.querySelector('.main-nav a[href="#consulta"]');

const voltarInicio =
    document.getElementById("voltar-inicio") ||
    document.querySelector('.main-nav a[href="#topo"]');

const logoLoja = document.querySelector(".store-logo");

const botaoExplorarLoja = document.getElementById(
    "btn-explorar-loja"
);

const listaProdutos = document.getElementById("lista-produtos");

const botaoBuscar = document.getElementById("btn-buscar-produtos");

const campoBuscaProdutos = document.getElementById(
    "campo-busca-produtos"
);

const filtrosCategorias = document.getElementById(
    "filtros-categorias"
);

const formularioBusca = document.getElementById(
    "form-busca-produtos"
);

const campoId = document.getElementById("produto-id");

const resultadoConsulta = document.getElementById(
    "resultado-consulta"
);

const botaoConsultar = document.getElementById("btn-consultar");


// ==================================================
// CRIAÇÃO DOS CARDS DOS PRODUTOS
// ==================================================

/*
    Protege os textos recebidos da API antes de
    inseri-los na estrutura HTML.
*/

function escaparHTML(valor) {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}


/*
    Formata os valores monetários no padrão brasileiro.
*/

function formatarPreco(valor) {

    return Number(valor).toLocaleString("pt-BR", {

        style: "currency",
        currency: "BRL"

    });

}


/*
    Recebe um produto e retorna sua estrutura HTML.

    A mesma função é utilizada no catálogo e na
    consulta individual pelo ID.
*/

function criarCard(produto, individual = false) {

    return `
        <div class="product-card">

            <img
                src="${escaparHTML(produto.thumbnail)}"
                alt="${escaparHTML(produto.title)}"
                class="product-image"
                loading="lazy"
            >

            <div class="product-info">

                <h3 class="product-title">
                    ${escaparHTML(produto.title)}
                </h3>

                <p class="product-description">
                    ${escaparHTML(produto.description)}
                </p>

                <div class="product-price">
                    ${formatarPreco(produto.price)}
                </div>

                ${individual ? `
                    <p>ID: ${escaparHTML(produto.id)}</p>
                ` : ""}

                <button
                    class="btn-buy"
                    data-id="${escaparHTML(produto.id)}"
                    type="button"
                >
                    Comprar agora
                </button>

            </div>

        </div>
    `;

}


// ==================================================
// EXIBIÇÃO DOS PRODUTOS
// ==================================================

function exibirProdutos(produtos) {

    if (!listaProdutos) {
        return;
    }

    // Verifica se existem produtos disponíveis

    if (produtos.length === 0) {

        listaProdutos.innerHTML = `
            <p class="mensagem">
                Nenhum produto corresponde aos
                filtros selecionados.
            </p>
        `;

        return;

    }

    // Cria os cards dinamicamente

    listaProdutos.innerHTML = produtos
        .map(produto => criarCard(produto))
        .join("");

}


// ==================================================
// INTEGRAÇÃO COM O CARRINHO
// ==================================================

// Armazena o último produto consultado individualmente

let produtoConsultado = null;


/*
    Identifica o produto selecionado e adiciona
    ao carrinho de compras.
*/

function processarCompra(evento) {

    const botao = evento.target.closest(".btn-buy");

    if (!botao) {
        return;
    }

    const id = Number(botao.dataset.id);

    const produto = produtosDisponiveis.find(
        item => item.id === id
    ) || (
        produtoConsultado?.id === id
            ? produtoConsultado
            : null
    );

    if (!produto) {
        return;
    }

    if (typeof adicionarAoCarrinho !== "function") {

        console.error(
            "A função do carrinho não foi encontrada."
        );

        return;

    }

    adicionarAoCarrinho(produto);

    // Feedback visual após adicionar o produto

    const textoOriginal = botao.textContent;

    botao.textContent = "✓ Adicionado!";
    botao.disabled = true;

    setTimeout(() => {

        botao.textContent = textoOriginal;
        botao.disabled = false;

    }, 1000);

}


// Eventos dos botões de compra

listaProdutos?.addEventListener(
    "click",
    processarCompra
);

resultadoConsulta?.addEventListener(
    "click",
    processarCompra
);


// Botão do carrinho no cabeçalho

const botaoCarrinhoCabecalho = document.querySelector(
    ".cart-button"
);

botaoCarrinhoCabecalho?.addEventListener("click", () => {

    window.location.href = "carrinho.html";

});


// ==================================================
// TRADUÇÃO DAS CATEGORIAS
// ==================================================


function formatarNomeCategoria(categoria) {

    const traducoes = {
        beauty: "Beleza",
        fragrances: "Perfumaria",
        furniture: "Móveis",
        groceries: "Alimentos",
        smartphones: "Celulares",
        laptops: "Notebooks",
        tablets: "Tablets",
        "mens-shirts": "Camisas masculinas"
    };

    if (traducoes[categoria]) {
        return traducoes[categoria];
    }

    return categoria
        .split("-")
        .map(palavra => {
            return palavra.charAt(0).toLocaleUpperCase("pt-BR")
                + palavra.slice(1);
        })
        .join(" ");

}



// ==================================================
// CRIAÇÃO DOS FILTROS DE CATEGORIA
// ==================================================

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


/*
    Identifica as categorias existentes e cria
    os botões de filtro automaticamente.
*/

function exibirFiltrosCategorias() {

    if (!filtrosCategorias) {
        return;
    }

    const categorias = [

        ...new Set(

            produtosDisponiveis
                .map(produto => produto.category)
                .filter(Boolean)

        )

    ].sort((a, b) => a.localeCompare(b, "pt-BR"));

    filtrosCategorias.replaceChildren();

    // Botão para exibir todos os produtos

    filtrosCategorias.append(

        criarBotaoCategoria("todas", "Todas")

    );

    // Criação dos botões das categorias

    categorias.forEach(categoria => {

        filtrosCategorias.append(

            criarBotaoCategoria(

                categoria,
                formatarNomeCategoria(categoria)

            )

        );

    });

}


// ==================================================
// PESQUISA E FILTRAGEM DOS PRODUTOS
// ==================================================

function aplicarFiltrosProdutos() {

    if (!listaProdutos) {
        return;
    }

    if (carregandoProdutos) {

        listaProdutos.innerHTML = `
            <p class="mensagem">
                Carregando produtos...
            </p>
        `;

        return;

    }

    if (erroCarregamento) {

        listaProdutos.innerHTML = `
            <p class="mensagem">
                Não foi possível carregar os produtos.
                Tente novamente.
            </p>
        `;

        return;

    }

    const termoBusca = (campoBuscaProdutos?.value || "")
        .trim()
        .toLocaleLowerCase("pt-BR");

    const produtosFiltrados = produtosDisponiveis.filter(
        produto => {

            const correspondeCategoria =

                categoriaSelecionada === "todas" ||

                produto.category === categoriaSelecionada;

            const textoProduto = `
                ${produto.title}
                ${produto.description}
                ${formatarNomeCategoria(produto.category || "")}
            `.toLocaleLowerCase("pt-BR");

            const correspondeBusca =

                termoBusca === "" ||

                textoProduto.includes(termoBusca);

            return correspondeCategoria && correspondeBusca;

        }
    );

    exibirProdutos(produtosFiltrados);

}


// ==================================================
// EVENTOS DA PESQUISA
// ==================================================

botaoBuscar?.addEventListener(
    "click",
    aplicarFiltrosProdutos
);


// Permite pesquisar pressionando Enter

campoBuscaProdutos?.addEventListener("keydown", evento => {

    if (evento.key === "Enter") {

        evento.preventDefault();

        aplicarFiltrosProdutos();

    }

});


// Impede o recarregamento da página

formularioBusca?.addEventListener("submit", evento => {

    evento.preventDefault();

    aplicarFiltrosProdutos();

});


// ==================================================
// EVENTOS DOS FILTROS DE CATEGORIA
// ==================================================

filtrosCategorias?.addEventListener("click", evento => {

    const botao = evento.target.closest(
        "button[data-category]"
    );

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
// CARREGAMENTO DOS PRODUTOS DA API
// ==================================================

async function carregaProdutos() {

    if (carregandoProdutos) {
        return;
    }

    carregandoProdutos = true;
    erroCarregamento = false;

    aplicarFiltrosProdutos();

    try {

        // Limita a requisição a 20 produtos

        const resposta = await fetch(

            `${API_URL}?limit=${LIMITE_PRODUTOS}`

        );

        if (!resposta.ok) {

            throw new Error(
                "Erro ao buscar os produtos."
            );

        }

        const dados = await resposta.json();

        // Verifica se a API retornou uma lista válida

        if (!Array.isArray(dados?.products)) {

            throw new Error(
                "Formato de dados inválido."
            );

        }

        // Armazena os produtos disponíveis

        produtosDisponiveis = dados.products.slice(

            0,

            LIMITE_PRODUTOS

        );

        carregandoProdutos = false;

        // Cria os filtros

        exibirFiltrosCategorias();

        // Preenche o catálogo

        aplicarFiltrosProdutos();

        // Carrega as imagens do carrossel

        carregarImagensCarrossel();

    } catch (erro) {

        carregandoProdutos = false;
        erroCarregamento = true;

        produtosDisponiveis = [];

        exibirFiltrosCategorias();

        aplicarFiltrosProdutos();

        console.error(
            "Erro ao carregar produtos:",
            erro
        );

    }

}


// ==================================================
// CONSULTA INDIVIDUAL PELO ID
// ==================================================

async function consultaProduto() {

    if (!campoId || !resultadoConsulta) {
        return;
    }

    const id = campoId.value.trim();

    const idNumerico = Number(id);

    produtoConsultado = null;

    // Validação do ID informado

    if (

        id === "" ||

        idNumerico < 1 ||

        idNumerico > LIMITE_PRODUTOS ||

        !Number.isInteger(idNumerico)

    ) {

        resultadoConsulta.innerHTML = `
            <p class="mensagem">
                Digite um ID válido entre 1 e
                ${LIMITE_PRODUTOS}.
            </p>
        `;

        return;

    }

    resultadoConsulta.innerHTML = `
        <p class="mensagem">
            Buscando produto...
        </p>
    `;

    if (botaoConsultar) {

        botaoConsultar.disabled = true;

    }

    try {

        const resposta = await fetch(

            `${API_URL}/${idNumerico}`

        );

        if (resposta.status === 404) {

            throw new Error(
                "Produto não encontrado."
            );

        }

        if (!resposta.ok) {

            throw new Error(
                "Erro ao consultar a API."
            );

        }

        const produto = await resposta.json();

        produtoConsultado = produto;

        // Exibe o produto encontrado

        resultadoConsulta.innerHTML = criarCard(

            produto,

            true

        );

    } catch (erro) {

        let mensagem =
            "Não foi possível consultar o produto. Tente novamente.";

        if (erro.message === "Produto não encontrado.") {

            mensagem =
                "Produto não encontrado. Verifique o ID.";

        }

        resultadoConsulta.innerHTML = `
            <p class="mensagem">
                ${mensagem}
            </p>
        `;

        console.error(erro);

    } finally {

        if (botaoConsultar) {

            botaoConsultar.disabled = false;

        }

    }

}


// ==================================================
// EVENTOS DA CONSULTA INDIVIDUAL
// ==================================================

botaoConsultar?.addEventListener(

    "click",

    consultaProduto

);


// Consulta pelo teclado

campoId?.addEventListener("keydown", evento => {

    if (evento.key === "Enter") {

        evento.preventDefault();

        if (!botaoConsultar?.disabled) {

            consultaProduto();

        }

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

        carrossel.querySelectorAll(
            "[data-carousel-indicator]"
        )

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


    // Exibe o slide selecionado

    function mostrarSlide(indice) {

        if (slides.length === 0) {
            return;
        }

        indiceAtivo =

            (indice + slides.length) % slides.length;

        slides.forEach((slide, posicao) => {

            const estaAtivo = posicao === indiceAtivo;

            slide.classList.toggle(

                "is-active",

                estaAtivo

            );

            slide.setAttribute(

                "aria-hidden",

                String(!estaAtivo)

            );

        });

        indicadores.forEach((indicador, posicao) => {

            indicador.setAttribute(

                "aria-current",

                String(posicao === indiceAtivo)

            );

        });

    }


    // Pausa a reprodução automática

    function pausarCarrossel() {

        if (temporizadorCarrossel !== null) {

            window.clearInterval(

                temporizadorCarrossel

            );

            temporizadorCarrossel = null;

        }

    }


    // Inicia a reprodução automática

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

        // Alterna os slides a cada cinco segundos

        temporizadorCarrossel = window.setInterval(() => {

            mostrarSlide(indiceAtivo + 1);

        }, 5000);

    }


    // Alterna manualmente o slide

    function mudarSlide(indicacao) {

        mostrarSlide(indiceAtivo + indicacao);

        iniciarCarrossel();

    }


    // Botão anterior

    botaoAnterior?.addEventListener("click", () => {

        mudarSlide(-1);

    });


    // Botão próximo

    botaoProximo?.addEventListener("click", () => {

        mudarSlide(1);

    });


    // Indicadores do carrossel

    indicadores.forEach((indicador, posicao) => {

        indicador.addEventListener("click", () => {

            mostrarSlide(posicao);

            iniciarCarrossel();

        });

    });


    // Pausa quando o mouse está sobre o carrossel

    carrossel.addEventListener(

        "mouseenter",

        pausarCarrossel

    );


    // Retoma quando o mouse sai do carrossel

    carrossel.addEventListener(

        "mouseleave",

        iniciarCarrossel

    );


    // Pausa durante a navegação pelo teclado

    carrossel.addEventListener(

        "focusin",

        pausarCarrossel

    );


    carrossel.addEventListener("focusout", evento => {

        if (!carrossel.contains(evento.relatedTarget)) {

            iniciarCarrossel();

        }

    });


    // Pausa quando a aba não está visível

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            pausarCarrossel();

        } else {

            iniciarCarrossel();

        }

    });


    // Inicialização do carrossel

    mostrarSlide(indiceAtivo);

    iniciarCarrossel();

}


// ==================================================
// IMAGENS DOS PRODUTOS NO CARROSSEL
// ==================================================

function carregarImagensCarrossel() {

    const destaques = document.querySelectorAll(

        ".carousel-produtos"

    );

    destaques.forEach(destaque => {

        const categoria = destaque.dataset.categoria;

        const container = destaque.querySelector(

            ".carousel-product-images"

        );

        if (!container) {
            return;
        }

        // Seleciona até três produtos da categoria

        const produtos = produtosDisponiveis

            .filter(produto => {

                return produto.category === categoria;

            })

            .filter(produto => produto.thumbnail)

            .slice(0, 3);

        // Limpa as imagens anteriores

        container.replaceChildren();

        // Adiciona as imagens dinamicamente

        produtos.forEach(produto => {

            const imagem = document.createElement("img");

            imagem.src = produto.thumbnail;

            imagem.alt = produto.title;

            imagem.className = "carousel-product-image";

            imagem.addEventListener("error", () => {

                console.error("Erro ao carregar imagem:", imagem.src);
                
            });

            container.appendChild(imagem);

        });

    });

}


// ==================================================
// CONTROLE DA PÁGINA INICIAL E DO CATÁLOGO
// ==================================================

/*
    Exibe o catálogo somente quando solicitado.

    A categoria pode ser definida pelo menu ou
    pelos botões do carrossel.
*/

function mostrarCatalogo(categoria = "todas") {

    if (!areaProdutos) {

        console.error(
            "A área de produtos não foi encontrada."
        );

        return;

    }

    // Define a categoria selecionada

    categoriaSelecionada = categoria;

    // Limpa a pesquisa anterior

    if (campoBuscaProdutos) {

        campoBuscaProdutos.value = "";

    }

    // Limpa a consulta individual anterior

    if (campoId) {

        campoId.value = "";

    }

    if (resultadoConsulta) {

        resultadoConsulta.replaceChildren();

    }

    produtoConsultado = null;

    // Esconde a apresentação da loja

    if (sobreLoja) {

        sobreLoja.hidden = true;

    }

    // Exibe o catálogo

    areaProdutos.hidden = false;

    // Atualiza os filtros e produtos

    exibirFiltrosCategorias();

    aplicarFiltrosProdutos();

    // Tenta carregar novamente caso tenha ocorrido erro

    if (erroCarregamento) {

        carregaProdutos();

    }

    // Posiciona a tela na área de produtos

    areaProdutos.scrollIntoView({

        block: "start"

    });

}


/*
    Esconde o catálogo e retorna à página inicial.
*/

function esconderCatalogo() {

    if (areaProdutos) {

        areaProdutos.hidden = true;

    }

    if (sobreLoja) {

        sobreLoja.hidden = false;

    }

    window.scrollTo({

        top: 0

    });

}


// ==================================================
// EVENTOS DE NAVEGAÇÃO
// ==================================================

// Botão Consultar produto

abrirConsulta?.addEventListener("click", evento => {

    evento.preventDefault();

    mostrarCatalogo("todas");

});


// Botão Início

voltarInicio?.addEventListener("click", evento => {

    evento.preventDefault();

    esconderCatalogo();

});


// Logotipo VITRA

logoLoja?.addEventListener("click", evento => {

    evento.preventDefault();

    esconderCatalogo();

});


// Botão Conhecer nossos produtos

botaoExplorarLoja?.addEventListener("click", () => {

    mostrarCatalogo("todas");

});


// ==================================================
// BOTÕES DOS DESTAQUES DO CARROSSEL
// ==================================================

document.querySelectorAll(".carousel-cta").forEach(botao => {

    botao.addEventListener("click", evento => {

        evento.preventDefault();

        const categoria =

            botao.dataset.destaqueCategoria || "todas";

        mostrarCatalogo(categoria);

    });

});


// ==================================================
// INICIALIZAÇÃO DO SITE
// ==================================================

/*
    O catálogo começa escondido.

    Os produtos são carregados em segundo plano
    para preencher as imagens do carrossel.
*/

if (areaProdutos) {

    areaProdutos.hidden = true;

}

if (sobreLoja) {

    sobreLoja.hidden = false;

}

// Carrega os produtos da API

carregaProdutos();
