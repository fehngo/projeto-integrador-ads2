import "dotenv/config";
import express from "express";
import pool from "./db.js";
import familiasRoutes from "./routes/familias.js";
import alimentosRoutes from "./routes/alimentos.js";
import recebimentosRoutes from "./routes/recebimentos.js";
import entregasRoutes from "./routes/entregas.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Verificar funcionamento da API e conexão com o banco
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

// Rotas de famílias e alimentos
app.use("/api/familias", familiasRoutes);
app.use("/api/alimentos", alimentosRoutes);
app.use("/api/recebimentos", recebimentosRoutes);
app.use("/api/entregas", entregasRoutes);

app.listen(PORT, () => {
  console.log(`API disponível em http://localhost:${PORT}`);
});
