import express from "express";
import pool from "../db.js";

const router = express.Router();

// Listar recebimentos
router.get("/", async (req, res) => {
  try {
    const [recebimentos] = await pool.query(`
      SELECT
        r.id_recebimento,
        r.id_alimento,
        a.nome AS alimento,
        r.data_recebimento,
        r.quantidade,
        a.unidade
      FROM recebimento r
      INNER JOIN alimento a ON r.id_alimento = a.id_alimento
      ORDER BY r.data_recebimento DESC, r.id_recebimento DESC
    `);

    res.json(recebimentos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao listar recebimentos." });
  }
});

// Registrar recebimento de doação
router.post("/", async (req, res) => {
  const { id_alimento, data_recebimento, quantidade } = req.body;

  if (
    !Number.isInteger(Number(id_alimento)) ||
    Number(id_alimento) <= 0 ||
    !data_recebimento ||
    !Number.isInteger(Number(quantidade)) ||
    Number(quantidade) <= 0
  ) {
    return res.status(400).json({
      erro: "Informe alimento, data e quantidade válida.",
    });
  }

  const conexao = await pool.getConnection();

  try {
    await conexao.beginTransaction();

    const [alimentos] = await conexao.query(
      "SELECT id_alimento FROM alimento WHERE id_alimento = ?",
      [id_alimento],
    );

    if (alimentos.length === 0) {
      await conexao.rollback();
      return res.status(404).json({ erro: "Alimento não encontrado." });
    }

    const [resultado] = await conexao.query(
      `INSERT INTO recebimento
       (id_alimento, data_recebimento, quantidade)
       VALUES (?, ?, ?)`,
      [id_alimento, data_recebimento, quantidade],
    );

    await conexao.query(
      `UPDATE alimento
       SET quantidade = quantidade + ?
       WHERE id_alimento = ?`,
      [quantidade, id_alimento],
    );

    await conexao.commit();

    res.status(201).json({
      mensagem: "Recebimento registrado com sucesso.",
      id_recebimento: resultado.insertId,
    });
  } catch (error) {
    await conexao.rollback();
    console.error(error);
    res.status(500).json({ erro: "Erro ao registrar recebimento." });
  } finally {
    conexao.release();
  }
});

export default router;
