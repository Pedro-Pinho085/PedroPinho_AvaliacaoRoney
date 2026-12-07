/**
 * App de notas: telas Início, Notas e Disciplina.
 * Cada aparelho da página é uma instância independente do app, que começa
 * na tela indicada em data-tela-inicial e navega com o próprio histórico.
 * Todo texto é inserido com textContent.
 */
(function () {
    'use strict';

    const MEDIA_MINIMA = 7;

    const aluna = { nome: 'Ana' };

    const disciplinas = [
        { id: 'calculo', nome: 'Cálculo I', avaliacoes: [['Prova 1', 8.0], ['Trabalho', 9.0]] },
        { id: 'programacao', nome: 'Programação', avaliacoes: [['Prova 1', 9.5], ['Trabalho', 8.5]] },
        { id: 'ihc', nome: 'IHC', avaliacoes: [['Prova 1', 7.5], ['Trabalho', 8.1]], notaNova: true },
        { id: 'fisica', nome: 'Física', avaliacoes: [['Prova 1', 6.0], ['Trabalho', 6.4]] }
    ];

    const formatar = valor => valor.toFixed(1).replace('.', ',');

    function media(disciplina) {
        const soma = disciplina.avaliacoes.reduce((total, [, nota]) => total + nota, 0);
        return Math.round((soma / disciplina.avaliacoes.length) * 10) / 10;
    }

    function el(tag, classe, texto) {
        const elemento = document.createElement(tag);
        if (classe) elemento.className = classe;
        if (texto !== undefined) elemento.textContent = texto;
        return elemento;
    }

    function iconeVoltar() {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('width', '10');
        svg.setAttribute('height', '20');
        svg.setAttribute('viewBox', '0 0 10 20');
        svg.setAttribute('aria-hidden', 'true');
        const linha = document.createElementNS(ns, 'polyline');
        linha.setAttribute('points', '7.5,2.5 2.5,10 7.5,17.5');
        linha.setAttribute('fill', 'none');
        linha.setAttribute('stroke', '#fff');
        linha.setAttribute('stroke-width', '3.4');
        linha.setAttribute('stroke-linecap', 'round');
        linha.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(linha);
        return svg;
    }

    function cabecalho(titulo, aoVoltar) {
        const header = el('header', 'cabecalho');
        if (aoVoltar) {
            const botao = el('button', 'voltar');
            botao.type = 'button';
            botao.setAttribute('aria-label', 'Voltar');
            botao.appendChild(iconeVoltar());
            botao.addEventListener('click', aoVoltar);
            header.appendChild(botao);
        }
        header.appendChild(el('h1', '', titulo));
        return header;
    }

    function telaInicio(app) {
        const pagina = el('section', 'pagina-app');
        pagina.appendChild(cabecalho(`Olá, ${aluna.nome}`));

        const corpo = el('div', 'inicio');

        const destaque = el('button', 'cartao cartao-destaque');
        destaque.type = 'button';
        destaque.appendChild(el('strong', '', 'Minhas notas'));
        disciplinas.filter(d => d.notaNova).forEach(d => {
            destaque.appendChild(el('span', '', `${d.nome}: nota nova`));
        });
        destaque.addEventListener('click', () => app.ir({ tela: 'notas' }));

        corpo.append(
            destaque,
            el('div', 'cartao cartao-claro', 'Frequência'),
            el('div', 'cartao cartao-claro', 'Disciplinas')
        );
        pagina.appendChild(corpo);
        return pagina;
    }

    function telaNotas(app) {
        const pagina = el('section', 'pagina-app');
        pagina.appendChild(cabecalho('Minhas notas', () => app.voltar()));

        const lista = el('ul', 'lista');
        disciplinas.forEach(disciplina => {
            const nota = media(disciplina);
            const abaixo = nota < MEDIA_MINIMA;

            const item = el('li');
            const linha = el('button', 'linha-nota');
            linha.type = 'button';

            const nome = el('span', 'nome');
            nome.appendChild(el('strong', '', disciplina.nome));
            if (abaixo) nome.appendChild(el('small', '', 'abaixo da média'));

            linha.append(nome, el('span', abaixo ? 'selo abaixo' : 'selo', formatar(nota)));
            linha.setAttribute('aria-label', `${disciplina.nome}, nota ${formatar(nota)}${abaixo ? ', abaixo da média' : ''}`);
            linha.addEventListener('click', () => app.ir({ tela: 'disciplina', id: disciplina.id }));

            item.appendChild(linha);
            lista.appendChild(item);
        });

        pagina.appendChild(lista);
        return pagina;
    }

    function telaDisciplina(app, id) {
        const disciplina = disciplinas.find(d => d.id === id) || disciplinas[0];
        const nota = media(disciplina);

        const pagina = el('section', 'pagina-app');
        pagina.appendChild(cabecalho(disciplina.nome, () => app.voltar()));

        const bloco = el('div', 'media');
        bloco.append(
            el('strong', nota < MEDIA_MINIMA ? 'abaixo' : '', formatar(nota)),
            el('span', '', 'média parcial')
        );

        const lista = el('ul', 'avaliacoes');
        disciplina.avaliacoes.forEach(([titulo, valor]) => {
            const item = el('li');
            item.append(el('span', '', titulo), el('b', '', formatar(valor)));
            lista.appendChild(item);
        });

        pagina.append(bloco, lista);
        return pagina;
    }

    const caminhos = {
        inicio: [{ tela: 'inicio' }],
        notas: [{ tela: 'inicio' }, { tela: 'notas' }],
        disciplina: id => [{ tela: 'inicio' }, { tela: 'notas' }, { tela: 'disciplina', id }]
    };

    function criarApp(aparelho) {
        const tela = aparelho.querySelector('.tela');
        const inicial = aparelho.dataset.telaInicial || 'inicio';
        const historico = inicial === 'disciplina'
            ? caminhos.disciplina(aparelho.dataset.disciplina || 'ihc')
            : caminhos[inicial].slice();

        const app = {
            ir(estado) {
                historico.push(estado);
                desenhar();
            },
            voltar() {
                if (historico.length > 1) historico.pop();
                desenhar();
            }
        };

        function desenhar() {
            const atual = historico[historico.length - 1];
            let pagina;
            if (atual.tela === 'notas') pagina = telaNotas(app);
            else if (atual.tela === 'disciplina') pagina = telaDisciplina(app, atual.id);
            else pagina = telaInicio(app);
            tela.replaceChildren(pagina);
        }

        desenhar();
    }

    // Reduz os aparelhos em telas estreitas, mantendo as proporções.
    function ajustarEscala() {
        const largura = document.documentElement.clientWidth - 24;
        document.querySelectorAll('.aparelho').forEach(aparelho => {
            const fator = Math.min(1, largura / 389);
            aparelho.parentElement.style.zoom = fator < 1 ? String(fator) : '';
        });
    }

    document.querySelectorAll('.aparelho').forEach(criarApp);
    ajustarEscala();
    window.addEventListener('resize', ajustarEscala);
})();
