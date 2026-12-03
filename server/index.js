import "dotenv/config";
import express from "express";
import pool from "./db.js";

import auth, { autenticar } from "./auth.js";

import familiasRoutes from "./routes/familias.js";
import alimentosRoutes from "./routes/alimentos.js";
import recebimentosRoutes from "./routes/recebimentos.js";
import entregasRoutes from "./routes/entregas.js";

// Verificar se o segredo JWT está configurado
if (!process.env.JWT_SECRET) {
  console.error("Defina JWT_SECRET no arquivo .env");
  process.exit(1);
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Rota pública: verificar funcionamento da API
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "ok",
      message: "API Mesa Solidária funcionando!",
      database: "Conectado ao MariaDB",
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco:", error);

    res.status(500).json({
      status: "error",
      message: "Erro na conexão com o banco de dados.",
    });
  }
});

// Rota pública: autenticação
app.use("/api/auth", auth);

// A partir daqui, todas as rotas exigem token JWT
app.use("/api", autenticar);

// Rotas protegidas
app.use("/api/familias", familiasRoutes);
app.use("/api/alimentos", alimentosRoutes);
app.use("/api/recebimentos", recebimentosRoutes);
app.use("/api/entregas", entregasRoutes);

app.listen(PORT, () => {
  console.log(`API disponível em http://localhost:${PORT}`);
});
