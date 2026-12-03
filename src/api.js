const API = "/api";

const CHAVE_TOKEN = "conectadoa_token";
const CHAVE_USUARIO = "conectadoa_usuario";

export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function lerUsuario() {
  return localStorage.getItem(CHAVE_USUARIO) || "Usuário";
}

export function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

export async function requisicao(caminho, opcoes = {}) {
  const token = lerToken();

  const resposta = await fetch(`${API}${caminho}`, {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
      ...opcoes.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || dados.mensagem || "Não foi possível concluir a operação.");
  }

  return dados;
}

export async function entrar(email, senha) {
  const dados = await requisicao("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });

  localStorage.setItem(CHAVE_TOKEN, dados.token);
  localStorage.setItem(CHAVE_USUARIO, dados.usuario.nome);

  return dados.usuario;
}
