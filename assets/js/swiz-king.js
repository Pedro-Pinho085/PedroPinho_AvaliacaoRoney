/**
 * Swiz King: telas Home e Dish Details.
 * Cada aparelho recebe uma cópia do app (template #app-swiz-king) e começa
 * na tela indicada em data-tela-inicial.
 */
(function () {
    'use strict';

    const QUANTIDADE_MAXIMA = 99;
    const modelo = document.getElementById('app-swiz-king');

    // Ids de SVG (gradientes) precisam ser únicos em cada cópia do app.
    function tornarIdsUnicos(raiz, sufixo) {
        raiz.querySelectorAll('[id]').forEach(elemento => {
            const antigo = elemento.id;
            const novo = `${antigo}-${sufixo}`;
            elemento.id = novo;
            raiz.querySelectorAll(`[fill="url(#${antigo})"]`).forEach(alvo => {
                alvo.setAttribute('fill', `url(#${novo})`);
            });
        });
    }

    function criarApp(aparelho, indice) {
        const tela = aparelho.querySelector('.tela');
        const copia = modelo.content.cloneNode(true);
        tornarIdsUnicos(copia, indice);
        tela.appendChild(copia);

        const estado = {
            favorito: false,
            quantidade: 1,
            carrinho: 0,
            descricaoAberta: false
        };

        const $ = seletor => tela.querySelector(seletor);
        const $$ = seletor => tela.querySelectorAll(seletor);

        function mostrar(nome) {
            $$('.tela-app').forEach(secao => {
                secao.hidden = secao.dataset.tela !== nome;
            });
        }

        // Favorito (compartilhado entre as duas telas do aparelho)
        $$('.js-favorito').forEach(botao => {
            botao.addEventListener('click', () => {
                estado.favorito = !estado.favorito;
                $$('.js-favorito').forEach(b => b.setAttribute('aria-pressed', String(estado.favorito)));
            });
        });

        // Navegação
        $('.js-abrir-prato').addEventListener('click', () => mostrar('detalhes'));
        $('.js-voltar').addEventListener('click', () => mostrar('home'));
        $('.menu-item.ativo').addEventListener('click', () => mostrar('home'));

        // Categorias
        const chips = $$('.chip');
        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                chips.forEach(c => {
                    const ativo = c === chip;
                    c.classList.toggle('ativo', ativo);
                    c.setAttribute('aria-pressed', String(ativo));
                });
            });
        });

        // Carrossel com um único prato: as setas apenas indicam o fim da lista.
        const pratoHome = $('.prato-home');
        $$('.js-carrossel').forEach(seta => {
            seta.addEventListener('click', () => {
                const classe = seta.dataset.direcao === '-1' ? 'empurrar-direita' : 'empurrar-esquerda';
                pratoHome.classList.remove('empurrar-direita', 'empurrar-esquerda');
                void pratoHome.offsetWidth;
                pratoHome.classList.add(classe);
            });
        });
        pratoHome.addEventListener('animationend', () => {
            pratoHome.classList.remove('empurrar-direita', 'empurrar-esquerda');
        });

        // Quantidade
        const saidaQuantidade = $('.js-quantidade');
        function atualizarQuantidade(delta) {
            estado.quantidade = Math.min(QUANTIDADE_MAXIMA, Math.max(1, estado.quantidade + delta));
            saidaQuantidade.textContent = String(estado.quantidade);
        }
        $('.js-menos').addEventListener('click', () => atualizarQuantidade(-1));
        $('.js-mais').addEventListener('click', () => atualizarQuantidade(1));

        // Read More
        const descricao = $('.descricao');
        const botaoLerMais = $('.js-ler-mais');
        botaoLerMais.addEventListener('click', () => {
            estado.descricaoAberta = !estado.descricaoAberta;
            descricao.classList.toggle('aberta', estado.descricaoAberta);
            $('.descricao-curta').hidden = estado.descricaoAberta;
            $('.descricao-completa').hidden = !estado.descricaoAberta;
            botaoLerMais.textContent = estado.descricaoAberta ? 'Read Less' : 'Read More';
            botaoLerMais.setAttribute('aria-expanded', String(estado.descricaoAberta));
        });

        // Add to cart
        const botaoAdicionar = $('.js-adicionar');
        const contador = $('.contador-carrinho');
        const menuCarrinho = $('.carrinho-menu');
        botaoAdicionar.addEventListener('click', () => {
            estado.carrinho = Math.min(999, estado.carrinho + estado.quantidade);
            contador.textContent = String(estado.carrinho);
            contador.hidden = false;
            menuCarrinho.setAttribute('aria-label', `Cart, ${estado.carrinho} item(s)`);

            botaoAdicionar.classList.remove('confirmado');
            void botaoAdicionar.offsetWidth;
            botaoAdicionar.classList.add('confirmado');
            botaoAdicionar.setAttribute('aria-label', `Add to cart — ${estado.carrinho} in cart`);
        });

        mostrar(aparelho.dataset.telaInicial === 'detalhes' ? 'detalhes' : 'home');
    }

    // Reduz os aparelhos em telas estreitas, mantendo as proporções.
    function ajustarEscala() {
        const largura = document.documentElement.clientWidth - 24;
        const fator = Math.min(1, largura / 429);
        document.querySelectorAll('.iphone').forEach(aparelho => {
            aparelho.style.zoom = fator < 1 ? String(fator) : '';
        });
    }

    document.querySelectorAll('.iphone').forEach(criarApp);
    ajustarEscala();
    window.addEventListener('resize', ajustarEscala);
})();
