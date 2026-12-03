import { entrar } from "../api.js";

export function renderizarLogin(app, aoEntrar) {
  app.innerHTML = `
    <main class="login-container">
      <section class="login-painel">
        <div class="logo-icon">MS</div>

        <h1>Mesa Solidária</h1>
        <p>Acesse o sistema de gestão de doações</p>

        <form id="form-login" class="formulario">
          <label class="campo">
            <span>E-mail</span>
            <input
              type="email"
              name="email"
              placeholder="Digite seu e-mail"
              required
            >
          </label>

          <label class="campo">
            <span>Senha</span>
            <input
              type="password"
              name="senha"
              placeholder="Digite sua senha"
              required
            >
          </label>

          <div id="erro-login" aria-live="polite"></div>

          <button class="botao primario" type="submit">
            Entrar
          </button>
        </form>

        <p class="login-rodape">Projeto Integrador — ADS</p>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-login");

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const botao = formulario.querySelector("button");
    const erro = document.querySelector("#erro-login");
    const dados = new FormData(formulario);

    botao.disabled = true;
    botao.textContent = "Entrando...";
    erro.innerHTML = "";

    try {
      await entrar(dados.get("email"), dados.get("senha"));

      aoEntrar();
    } catch (error) {
      erro.innerHTML = `
        <div class="alerta erro">${error.message}</div>
      `;

      botao.disabled = false;
      botao.textContent = "Entrar";
    }
  });
}
