
// ==================================================
// CONFIGURAÇÕES DA API
// ==================================================

const API_URL = "https://dummyjson.com/products";
const LIMITE_PRODUTOS = 20;

// Armazena os produtos disponíveis no catálogo
let produtosDisponiveis = [];

// Armazena a categoria selecionada pelo usuário
let categoriaSelecionada = "todas";


// ==================================================
// CRIAÇÃO E EXIBIÇÃO DOS CARDS
// ==================================================

/*
    Recebe um produto e retorna sua estrutura HTML.
    Permite reutilizar os cards no catálogo e na consulta individual.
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
                    <p>ID: ${produto.id}</p>
                ` : `
                    <button
                        class="btn-buy"
                        data-id="${produto.id}"
                        type="button"
                    >
                        Comprar agora
                    </button>
                `}

            </div>

        </div>
    `;

}


/*
    Exibe os produtos no catálogo.
    Também é utilizada pela pesquisa e pelos filtros.
*/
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
// INTEGRAÇÃO COM O CARRINHO DE COMPRAS
// ==================================================

/*
    Identifica os cliques nos botões de compra.

    O evento é registrado no container para continuar
    funcionando mesmo quando os cards são recriados
    pela pesquisa ou pelos filtros.
*/
const listaProdutos = document.getElementById("lista-produtos");

listaProdutos.addEventListener("click", evento => {

    const botao = evento.target.closest(".btn-buy");

    if (!botao) {
        return;
    }

    // Identifica o ID do produto selecionado
    const id = Number(botao.dataset.id);

    // Busca o produto na lista carregada pela API
    const produto = produtosDisponiveis.find(
        item => item.id === id
    );

    // Adiciona o produto ao carrinho
    if (produto) {
        adicionarAoCarrinho(produto);
    }

});


// Conecta o botão do cabeçalho à página do carrinho
const botaoCarrinhoCabecalho = document.querySelector(".cart-button");

if (botaoCarrinhoCabecalho) {

    botaoCarrinhoCabecalho.addEventListener("click", () => {

        window.location.href = "carrinho.html";

    });

}


// ==================================================
// FILTROS POR CATEGORIA E TEXTO
// ==================================================

/*
    Formata os nomes das categorias recebidas da API.
*/
function formatarNomeCategoria(categoria) {

    return categoria
        .split("-")
        .map(palavra => {

            return palavra.charAt(0).toLocaleUpperCase("pt-BR")
                + palavra.slice(1);

        })
        .join(" ");

}


/*
    Cria dinamicamente um botão de categoria.
*/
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
    Identifica as categorias existentes nos produtos
    e cria os respectivos botões de filtro.
*/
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

    // Cria o botão para exibir todas as categorias
    container.append(
        criarBotaoCategoria("todas", "Todas")
    );

    // Cria os botões das categorias disponíveis
    categorias.forEach(categoria => {

        container.append(
            criarBotaoCategoria(
                categoria,
                formatarNomeCategoria(categoria)
            )
        );

    });

}


/*
    Filtra os produtos pela categoria selecionada
    e pelo texto digitado no campo de pesquisa.
*/
function aplicarFiltrosProdutos() {

    const campoBusca = document.getElementById("campo-busca-produtos");

    const termoBusca = campoBusca.value
        .trim()
        .toLocaleLowerCase("pt-BR");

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


// ==================================================
// EVENTOS DA PESQUISA E DOS FILTROS
// ==================================================

const botaoBuscar = document.getElementById("btn-buscar-produtos");
const campoBuscaProdutos = document.getElementById("campo-busca-produtos");
const filtrosCategorias = document.getElementById("filtros-categorias");
const formularioBusca = document.getElementById("form-busca-produtos");


// Realiza a pesquisa ao clicar no botão Buscar
botaoBuscar.addEventListener("click", aplicarFiltrosProdutos);


// Permite pesquisar pressionando Enter
campoBuscaProdutos.addEventListener("keydown", evento => {

    if (evento.key === "Enter") {

        evento.preventDefault();
        aplicarFiltrosProdutos();

    }

});


// Impede o recarregamento da página pelo formulário
formularioBusca.addEventListener("submit", evento => {

    evento.preventDefault();
    aplicarFiltrosProdutos();

});


// Identifica a categoria selecionada pelo usuário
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

/*
    Realiza a consulta à API e carrega os produtos
    disponíveis no catálogo.
*/
async function carregaProdutos() {

    const container = document.getElementById("lista-produtos");

    container.innerHTML = `
        <p class="mensagem">
            Carregando produtos...
        </p>
    `;

    try {

        // Realiza a requisição limitada a 20 produtos
        const resposta = await fetch(
            `${API_URL}?limit=${LIMITE_PRODUTOS}`
        );

        // Verifica se a requisição foi bem-sucedida
        if (!resposta.ok) {

            throw new Error("Erro ao buscar os produtos.");

        }

        // Converte a resposta da API para JSON
        const dados = await resposta.json();

        // Verifica se a API retornou uma lista válida
        if (!Array.isArray(dados?.products)) {

            throw new Error("Formato de dados inválido.");

        }

        // Armazena os produtos disponíveis
        produtosDisponiveis = dados.products.slice(
            0,
            LIMITE_PRODUTOS
        );

        // Cria os filtros de categoria
        exibirFiltrosCategorias();

        // Exibe os produtos no catálogo
        aplicarFiltrosProdutos();

        // Carrega as imagens dos destaques
        carregarImagensCarrossel();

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

/*
    Permite consultar um produto específico
    utilizando seu ID na API.
*/
async function consultaProduto() {

    const campoId = document.getElementById("produto-id");

    const resultado = document.getElementById(
        "resultado-consulta"
    );

    // Obtém o valor digitado pelo usuário
    const id = campoId.value.trim();

    // Converte o valor para número
    const idNumerico = Number(id);

    // Verifica se o ID está dentro do intervalo permitido
    if (
        id === "" ||
        idNumerico < 1 ||
        idNumerico > LIMITE_PRODUTOS ||
        !Number.isInteger(idNumerico)
    ) {

        resultado.innerHTML = `
            <p class="mensagem">
                Digite um ID válido entre 1 e ${LIMITE_PRODUTOS}.
            </p>
        `;

        return;

    }

    // Exibe uma mensagem durante a consulta
    resultado.innerHTML = `
        <p class="mensagem">
            Buscando produto...
        </p>
    `;

    try {

        // Busca o produto utilizando seu ID
        const resposta = await fetch(
            `${API_URL}/${idNumerico}`
        );

        // Verifica se o produto não existe
        if (resposta.status === 404) {

            throw new Error("Produto não encontrado.");

        }

        // Verifica outros erros da requisição
        if (!resposta.ok) {

            throw new Error("Erro ao consultar a API.");

        }

        // Converte os dados recebidos para JSON
        const produto = await resposta.json();

        // Cria o card da consulta individual
        resultado.innerHTML = criarCard(produto, true);

    } catch (erro) {

        let mensagem =
            "Não foi possível consultar o produto. Tente novamente.";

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
// EVENTOS DA CONSULTA INDIVIDUAL
// ==================================================

// Executa a consulta ao clicar no botão
document
    .getElementById("btn-consultar")
    .addEventListener("click", consultaProduto);


// Permite consultar pressionando Enter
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

    // Identifica os slides existentes
    const slides = Array.from(
        carrossel.querySelectorAll(".carousel-slide")
    );

    // Identifica os indicadores do carrossel
    const indicadores = Array.from(
        carrossel.querySelectorAll("[data-carousel-indicator]")
    );

    // Identifica o botão anterior
    const botaoAnterior = carrossel.querySelector(
        '[data-carousel-direction="previous"]'
    );

    // Identifica o botão próximo
    const botaoProximo = carrossel.querySelector(
        '[data-carousel-direction="next"]'
    );

    // Verifica a preferência de movimento do usuário
    const prefereMovimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // Identifica o slide inicialmente ativo
    let indiceAtivo = slides.findIndex(slide => {

        return slide.classList.contains("is-active");

    });

    let temporizadorCarrossel = null;

    if (indiceAtivo < 0) {

        indiceAtivo = 0;

    }


    /*
        Exibe o slide selecionado e atualiza
        os indicadores do carrossel.
    */
    function mostrarSlide(indice) {

        if (slides.length === 0) {
            return;
        }

        indiceAtivo = (indice + slides.length) % slides.length;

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


    // Interrompe a reprodução automática
    function pausarCarrossel() {

        if (temporizadorCarrossel !== null) {

            window.clearInterval(temporizadorCarrossel);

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


    // Evento do botão anterior
    if (botaoAnterior) {

        botaoAnterior.addEventListener("click", () => {

            mudarSlide(-1);

        });

    }


    // Evento do botão próximo
    if (botaoProximo) {

        botaoProximo.addEventListener("click", () => {

            mudarSlide(1);

        });

    }


    // Eventos dos indicadores
    indicadores.forEach((indicador, posicao) => {

        indicador.addEventListener("click", () => {

            mostrarSlide(posicao);

            iniciarCarrossel();

        });

    });


    // Pausa quando o usuário posiciona o mouse sobre o carrossel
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


    // Pausa o carrossel quando a aba não está visível
    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            pausarCarrossel();

        } else {

            iniciarCarrossel();

        }

    });


    // Inicializa o carrossel
    mostrarSlide(indiceAtivo);

    iniciarCarrossel();

}


// ==================================================
// IMAGENS DOS PRODUTOS NO CARROSSEL
// ==================================================

/*
    Seleciona até três produtos de cada categoria
    e adiciona suas imagens ao carrossel.
*/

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

        // Seleciona os produtos da categoria

        const produtos = produtosDisponiveis
            .filter(produto => {
                return produto.category === categoria;
            })
            .filter(produto => produto.thumbnail)
            .slice(0, 3);

        // Limpa as imagens anteriores

        container.replaceChildren();

        // Cria as imagens dinamicamente

        produtos.forEach(produto => {

            const imagem = document.createElement("img");

            imagem.src = produto.thumbnail;
            imagem.alt = produto.title;
            imagem.className = "carousel-product-image";

            imagem.addEventListener("error", () => {
                imagem.remove();
            });

            container.appendChild(imagem);

        });

    });

}


// ==================================================
// FILTRAGEM PELOS BOTÕES DO CARROSSEL
// ==================================================

const botoesDestaques = document.querySelectorAll(
    "[data-destaque-categoria]"
);

botoesDestaques.forEach(botao => {

    botao.addEventListener("click", () => {

        // Identifica a categoria do destaque

        categoriaSelecionada =
            botao.dataset.destaqueCategoria;

        // Limpa a pesquisa anterior

        const campoBusca = document.getElementById(
            "campo-busca-produtos"
        );

        if (campoBusca) {
            campoBusca.value = "";
        }

        // Atualiza os filtros de categoria

        exibirFiltrosCategorias();

        // Exibe os produtos da categoria escolhida

        aplicarFiltrosProdutos();

    });

});


// ==================================================
// INICIALIZAÇÃO DO CATÁLOGO
// ==================================================

// Carrega os produtos ao abrir a página
carregaProdutos();
