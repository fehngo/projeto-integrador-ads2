import "dotenv/config";
import express from "express";
import pool from "./db.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Rota para verificar se a API está funcionando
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

app.listen(PORT, () => {
  console.log(`API disponível em http://localhost:${PORT}`);
});
