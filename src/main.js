import "./style.css";
import { requisicao, lerToken, lerUsuario, sair } from "./api.js";
import { renderizarLogin } from "./pages/login.js";

const paginas = {
  inicio: "Visão geral",
  familias: "Famílias beneficiárias",
  alimentos: "Estoque de alimentos",
  recebimentos: "Recebimento de doações",
  entregas: "Entrega de cestas",
  historico: "Histórico de entregas",
};

let paginaAtual = "inicio";

const app = document.querySelector("#app");

function escapar(valor = "") {
  return String(valor).replace(
    /[&<>"']/g,
    (caractere) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[caractere],
  );
}

function dataHoje() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarData(data) {
  if (!data) return "-";
  const valor = String(data).slice(0, 10);
  const [ano, mes, dia] = valor.split("-");
  return `${dia}/${mes}/${ano}`;
}

function mostrarMensagem(texto, tipo = "sucesso") {
  const area = document.querySelector("#mensagens");
  if (!area) return;

  area.innerHTML = `<div class="alerta ${tipo}">${escapar(texto)}</div>`;

  window.setTimeout(() => {
    if (area) area.innerHTML = "";
  }, 5000);
}

function layout(conteudo) {
  return `
    <div class="layout">
      <aside class="sidebar">
        <div class="logo">
          <div class="logo-icon">MS</div>
          <div>
            <h2>Mesa Solidária</h2>
            <span>Gestão de doações</span>
          </div>
        </div>

        <nav class="menu">
          <span class="menu-label">MENU PRINCIPAL</span>
          ${Object.entries(paginas)
            .map(
              ([chave, titulo]) => `
            <button class="menu-item ${paginaAtual === chave ? "active" : ""}"
              data-pagina="${chave}">
              ${titulo}
            </button>
          `,
            )
            .join("")}
        </nav>

        <div class="sidebar-footer">
          <strong>Projeto Integrador</strong>
          <span>ADS - Mesa Solidária</span>
        </div>
      </aside>

      <main class="conteudo">
        <header class="topbar">
          <span class="breadcrumb">Mesa Solidária / ${paginas[paginaAtual]}</span>
          <div class="usuario">
            <div class="avatar">MS</div>
            <span>${escapar(lerUsuario())}</span>
            <button class="botao secundario" id="botao-sair" type="button">
              Sair
            </button>
          </div>
        </header>

        <section class="pagina">
          <div class="pagina-cabecalho">
            <div>
              <h1>${paginas[paginaAtual]}</h1>
              <p>${descricaoPagina()}</p>
            </div>
          </div>

          <div id="mensagens" aria-live="polite"></div>
          <div id="conteudo-pagina">${conteudo}</div>
        </section>
      </main>
    </div>
  `;
}

function descricaoPagina() {
  const descricoes = {
    inicio: "Acompanhe as atividades da Mesa Solidária.",
    familias: "Cadastre e consulte as famílias atendidas pela instituição.",
    alimentos: "Controle os alimentos disponíveis para distribuição.",
    recebimentos: "Registre as doações recebidas pela instituição.",
    entregas: "Registre a distribuição de alimentos às famílias.",
    historico: "Consulte as entregas realizadas para cada família.",
  };

  return descricoes[paginaAtual];
}

function tabela(vazio, cabecalho, linhas) {
  if (!linhas.length) {
    return `<div class="estado-vazio">${vazio}</div>`;
  }

  return `
    <div class="tabela-container">
      <table>
        <thead><tr>${cabecalho.map((item) => `<th>${item}</th>`).join("")}</tr></thead>
        <tbody>${linhas.join("")}</tbody>
      </table>
    </div>
  `;
}

function campo(rotulo, nome, tipo = "text", obrigatorio = true) {
  return `
    <label class="campo">
      <span>${rotulo}</span>
      <input name="${nome}" type="${tipo}" ${obrigatorio ? "required" : ""}>
    </label>
  `;
}

function selectCampo(rotulo, nome, opcoes) {
  return `
    <label class="campo">
      <span>${rotulo}</span>
      <select name="${nome}" required>
        <option value="">Selecione</option>
        ${opcoes}
      </select>
    </label>
  `;
}

function formulario(titulo, campos, botao, classe = "") {
  return `
    <section class="painel formulario-painel ${classe}">
      <h2>${titulo}</h2>
      <form class="formulario" data-form="${classe}">
        ${campos}
        <button class="botao primario" type="submit">${botao}</button>
      </form>
    </section>
  `;
}

async function carregarInicio() {
  let familias = [];
  let alimentos = [];

  try {
    [familias, alimentos] = await Promise.all([requisicao("/familias"), requisicao("/alimentos")]);
  } catch {
    // A página inicial continua disponível mesmo se a API estiver offline.
  }

  return `
    <div class="resumo-cards">
      <article class="resumo-card">
        <span>Famílias cadastradas</span>
        <strong>${familias.length}</strong>
        <button class="link-botao" data-ir="familias">Consultar famílias →</button>
      </article>
      <article class="resumo-card">
        <span>Tipos de alimentos</span>
        <strong>${alimentos.length}</strong>
        <button class="link-botao" data-ir="alimentos">Consultar estoque →</button>
      </article>
    </div>

    <section class="painel boas-vindas">
      <h2>Bem-vindo à Mesa Solidária!</h2>
      <p>
        Sistema de apoio ao cadastro de famílias beneficiárias,
        controle de alimentos, recebimento de doações e distribuição
        de cestas básicas.
      </p>
    </section>

    <div class="atalhos">
      <button class="atalho" data-ir="familias">Cadastrar família</button>
      <button class="atalho" data-ir="recebimentos">Registrar doação</button>
      <button class="atalho" data-ir="entregas">Registrar entrega</button>
      <button class="atalho" data-ir="historico">Consultar histórico</button>
    </div>
  `;
}

async function carregarFamilias() {
  const familias = await requisicao("/familias");

  const linhas = familias.map(
    (familia) => `
    <tr>
      <td>${escapar(familia.nome)}</td>
      <td>${escapar(familia.endereco)}</td>
      <td>${escapar(familia.telefone)}</td>
      <td>${formatarData(familia.data_cadastro)}</td>
    </tr>
  `,
  );

  return `
    <div class="duas-colunas">
      ${formulario(
        "Cadastrar família",
        `
        ${campo("Nome da família / responsável", "nome")}
        ${campo("Endereço completo", "endereco")}
        ${campo("Telefone", "telefone", "tel")}
        ${campo("Data de cadastro", "data_cadastro", "date")}
      `,
        "Cadastrar família",
        "familia",
      )}

      <section class="painel">
        <div class="painel-cabecalho">
          <h2>Famílias cadastradas</h2>
          <span class="contador">${familias.length} registro(s)</span>
        </div>
        <input class="pesquisa" id="pesquisa-familias"
          placeholder="Pesquisar família pelo nome...">
        <div id="tabela-familias">
          ${tabela("Nenhuma família cadastrada.", ["Nome", "Endereço", "Telefone", "Cadastro"], linhas)}
        </div>
      </section>
    </div>
  `;
}

async function carregarAlimentos() {
  const alimentos = await requisicao("/alimentos");

  const linhas = alimentos.map(
    (alimento) => `
    <tr>
      <td>${escapar(alimento.nome)}</td>
      <td>${escapar(alimento.categoria)}</td>
      <td><strong>${escapar(alimento.quantidade)}</strong></td>
      <td>${escapar(alimento.unidade)}</td>
    </tr>
  `,
  );

  return `
    <div class="duas-colunas">
      ${formulario(
        "Cadastrar alimento",
        `
        ${campo("Nome do alimento", "nome")}
        ${campo("Categoria", "categoria")}
        ${campo("Quantidade inicial", "quantidade", "number")}
        ${campo("Unidade (kg, litros, pacotes...)", "unidade")}
      `,
        "Cadastrar alimento",
        "alimento",
      )}

      <section class="painel">
        <div class="painel-cabecalho">
          <h2>Estoque disponível</h2>
          <span class="contador">${alimentos.length} item(ns)</span>
        </div>
        ${tabela("Nenhum alimento cadastrado.", ["Alimento", "Categoria", "Quantidade", "Unidade"], linhas)}
      </section>
    </div>
  `;
}

async function carregarRecebimentos() {
  const [alimentos, recebimentos] = await Promise.all([
    requisicao("/alimentos"),
    requisicao("/recebimentos"),
  ]);

  const opcoes = alimentos
    .map(
      (item) => `
    <option value="${item.id_alimento}">
      ${escapar(item.nome)} — estoque: ${escapar(item.quantidade)} ${escapar(item.unidade)}
    </option>
  `,
    )
    .join("");

  const linhas = recebimentos.map(
    (item) => `
    <tr>
      <td>${escapar(item.alimento)}</td>
      <td>${formatarData(item.data_recebimento)}</td>
      <td>${escapar(item.quantidade)} ${escapar(item.unidade)}</td>
    </tr>
  `,
  );

  return `
    <div class="duas-colunas">
      ${formulario(
        "Registrar recebimento de doação",
        `
        ${selectCampo("Alimento recebido", "id_alimento", opcoes)}
        ${campo("Data do recebimento", "data_recebimento", "date")}
        ${campo("Quantidade recebida", "quantidade", "number")}
      `,
        "Registrar recebimento",
        "recebimento",
      )}

      <section class="painel">
        <div class="painel-cabecalho">
          <h2>Doações recebidas</h2>
          <span class="contador">${recebimentos.length} registro(s)</span>
        </div>
        ${tabela("Nenhum recebimento registrado.", ["Alimento", "Data", "Quantidade"], linhas)}
      </section>
    </div>
  `;
}

async function carregarEntregas() {
  const [familias, alimentos] = await Promise.all([
    requisicao("/familias"),
    requisicao("/alimentos"),
  ]);

  const opcoesFamilias = familias
    .map(
      (familia) => `
    <option value="${familia.id_familia}">${escapar(familia.nome)}</option>
  `,
    )
    .join("");

  const opcoesAlimentos = alimentos
    .map(
      (item) => `
    <option value="${item.id_alimento}">
      ${escapar(item.nome)} — disponível: ${escapar(item.quantidade)} ${escapar(item.unidade)}
    </option>
  `,
    )
    .join("");

  return `
    <section class="painel entrega-painel">
      <h2>Registrar entrega de cesta básica</h2>
      <form class="formulario" data-form="entrega">
        ${selectCampo("Família beneficiária", "id_familia", opcoesFamilias)}
        ${campo("Data da entrega", "data_entrega", "date")}
        <label class="campo">
          <span>Observação</span>
          <textarea name="observacao" rows="2" placeholder="Informações adicionais (opcional)"></textarea>
        </label>

        <div class="itens-entrega">
          <div class="painel-cabecalho">
            <h3>Alimentos da cesta</h3>
            <button class="botao secundario" type="button" id="adicionar-item">+ Adicionar alimento</button>
          </div>
          <div id="lista-itens">
            ${linhaItem(opcoesAlimentos)}
          </div>
        </div>

        <button class="botao primario" type="submit">Registrar entrega</button>
      </form>
    </section>
  `;
}

function linhaItem(opcoes) {
  return `
    <div class="item-entrega">
      <select name="id_alimento" required>
        <option value="">Selecione um alimento</option>
        ${opcoes}
      </select>
      <input name="quantidade_item" type="number" min="1" placeholder="Quantidade" required>
      <button type="button" class="remover-item" aria-label="Remover alimento">×</button>
    </div>
  `;
}

async function carregarHistorico() {
  const [familias, entregas] = await Promise.all([
    requisicao("/familias"),
    requisicao("/entregas"),
  ]);

  const opcoes = familias
    .map(
      (familia) => `
    <option value="${familia.id_familia}">${escapar(familia.nome)}</option>
  `,
    )
    .join("");

  return `
    <section class="painel">
      <h2>Consultar histórico por família</h2>
      <div class="filtro-historico">
        ${selectCampo("Selecione a família", "familia_historico", opcoes)}
        <button class="botao primario" id="consultar-historico" type="button">Consultar</button>
      </div>
      <div id="resultado-historico">
        <p class="texto-ajuda">Selecione uma família para consultar suas entregas.</p>
      </div>
    </section>

    <section class="painel painel-historico-geral">
      <h2>Entregas registradas</h2>
      ${tabela(
        "Nenhuma entrega registrada.",
        ["Data", "Família", "Observação", "Itens"],
        entregas.map(
          (entrega) => `
        <tr>
          <td>${formatarData(entrega.data_entrega)}</td>
          <td>${escapar(entrega.familia)}</td>
          <td>${escapar(entrega.observacao || "-")}</td>
          <td>${(entrega.itens || []).map((item) => `${escapar(item.alimento)} (${escapar(item.quantidade)} ${escapar(item.unidade)})`).join(", ")}</td>
        </tr>
      `,
        ),
      )}
    </section>
  `;
}

async function renderizar() {
  app.innerHTML = layout(`<div class="carregando">Carregando...</div>`);

  try {
    let conteudo;

    switch (paginaAtual) {
      case "inicio":
        conteudo = await carregarInicio();
        break;
      case "familias":
        conteudo = await carregarFamilias();
        break;
      case "alimentos":
        conteudo = await carregarAlimentos();
        break;
      case "recebimentos":
        conteudo = await carregarRecebimentos();
        break;
      case "entregas":
        conteudo = await carregarEntregas();
        break;
      case "historico":
        conteudo = await carregarHistorico();
        break;
      default:
        conteudo = "<p>Página não encontrada.</p>";
    }

    app.innerHTML = layout(conteudo);
    preencherDatas();
  } catch (erro) {
    app.innerHTML = layout(`
      <div class="alerta erro">
        ${escapar(erro.message)}
        <p>Verifique se a API está em execução e tente novamente.</p>
        <button class="botao secundario" id="tentar-novamente">Tentar novamente</button>
      </div>
    `);
  }
}

// Inicialização com autenticação
async function iniciar() {
  if (!lerToken()) {
    renderizarLogin(app, iniciar);
    return;
  }

  await renderizar();
}
function preencherDatas() {
  document.querySelectorAll('input[type="date"]').forEach((input) => {
    if (!input.value) input.value = dataHoje();
  });
}

document.addEventListener("click", async (evento) => {
  if (evento.target.closest("#botao-sair")) {
    sair();
    paginaAtual = "inicio";
    await iniciar();
    return;
  }
  const navegacao = evento.target.closest("[data-pagina], [data-ir]");
  if (navegacao) {
    paginaAtual = navegacao.dataset.pagina || navegacao.dataset.ir;
    await renderizar();
    return;
  }

  if (evento.target.id === "tentar-novamente") {
    await renderizar();
  }

  if (evento.target.id === "adicionar-item") {
    const lista = document.querySelector("#lista-itens");
    const primeiroSelect = lista.querySelector("select");
    const opcoes = [...primeiroSelect.options]
      .slice(1)
      .map((opcao) => `<option value="${opcao.value}">${escapar(opcao.textContent)}</option>`)
      .join("");
    lista.insertAdjacentHTML("beforeend", linhaItem(opcoes));
  }

  if (evento.target.classList.contains("remover-item")) {
    const itens = document.querySelectorAll(".item-entrega");
    if (itens.length > 1) evento.target.closest(".item-entrega").remove();
  }

  if (evento.target.id === "consultar-historico") {
    const id = document.querySelector('[name="familia_historico"]').value;
    const resultado = document.querySelector("#resultado-historico");

    if (!id) {
      resultado.innerHTML = '<p class="alerta erro">Selecione uma família.</p>';
      return;
    }

    try {
      const entregas = await requisicao(`/entregas/familia/${id}`);
      const linhas = entregas.map(
        (entrega) => `
        <tr>
          <td>${formatarData(entrega.data_entrega)}</td>
          <td>${escapar(entrega.observacao || "-")}</td>
          <td>${(entrega.itens || []).map((item) => `${escapar(item.alimento)}: ${escapar(item.quantidade)} ${escapar(item.unidade)}`).join("<br>")}</td>
        </tr>
      `,
      );

      resultado.innerHTML = tabela(
        "Nenhuma entrega encontrada para esta família.",
        ["Data", "Observação", "Alimentos entregues"],
        linhas,
      );
    } catch (erro) {
      resultado.innerHTML = `<p class="alerta erro">${escapar(erro.message)}</p>`;
    }
  }
});

document.addEventListener("input", (evento) => {
  if (evento.target.id !== "pesquisa-familias") return;

  const termo = evento.target.value.toLocaleLowerCase("pt-BR");
  document.querySelectorAll("#tabela-familias tbody tr").forEach((linha) => {
    linha.hidden = !linha.cells[0].textContent.toLocaleLowerCase("pt-BR").includes(termo);
  });
});

document.addEventListener("submit", async (evento) => {
  const form = evento.target.closest("[data-form]");
  if (!form) return;

  evento.preventDefault();
  const tipo = form.dataset.form;
  const dados = new FormData(form);
  const botao = form.querySelector('button[type="submit"]');
  botao.disabled = true;

  try {
    if (tipo === "familia") {
      await requisicao("/familias", {
        method: "POST",
        body: JSON.stringify({
          nome: dados.get("nome"),
          endereco: dados.get("endereco"),
          telefone: dados.get("telefone"),
          data_cadastro: dados.get("data_cadastro"),
        }),
      });
    }

    if (tipo === "alimento") {
      await requisicao("/alimentos", {
        method: "POST",
        body: JSON.stringify({
          nome: dados.get("nome"),
          categoria: dados.get("categoria"),
          quantidade: Number(dados.get("quantidade")),
          unidade: dados.get("unidade"),
        }),
      });
    }

    if (tipo === "recebimento") {
      await requisicao("/recebimentos", {
        method: "POST",
        body: JSON.stringify({
          id_alimento: Number(dados.get("id_alimento")),
          data_recebimento: dados.get("data_recebimento"),
          quantidade: Number(dados.get("quantidade")),
        }),
      });
    }

    if (tipo === "entrega") {
      const linhas = [...form.querySelectorAll(".item-entrega")];
      const itens = linhas.map((linha) => ({
        id_alimento: Number(linha.querySelector('[name="id_alimento"]').value),
        quantidade: Number(linha.querySelector('[name="quantidade_item"]').value),
      }));

      await requisicao("/entregas", {
        method: "POST",
        body: JSON.stringify({
          id_familia: Number(dados.get("id_familia")),
          data_entrega: dados.get("data_entrega"),
          observacao: dados.get("observacao"),
          itens,
        }),
      });
    }

    await renderizar();
    mostrarMensagem("Operação realizada com sucesso.");
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
    botao.disabled = false;
  }
});

void iniciar();
