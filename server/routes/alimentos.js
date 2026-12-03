import { Router } from "express";
import pool from "../db.js";

const router = Router();

// Listar alimentos
router.get("/", async (req, res) => {
  try {
    const [alimentos] = await pool.query("SELECT * FROM alimento ORDER BY nome ASC");

    res.status(200).json(alimentos);
  } catch (error) {
    console.error("Erro ao listar alimentos:", error);
    res.status(500).json({ erro: "Erro ao consultar alimentos." });
  }
});

// Cadastrar alimento
router.post("/", async (req, res) => {
  try {
    const { nome, categoria, quantidade, unidade } = req.body;

    if (
      !nome?.trim() ||
      !categoria?.trim() ||
      !unidade?.trim() ||
      !Number.isInteger(quantidade) ||
      quantidade < 0
    ) {
      return res.status(400).json({
        erro: "Informe nome, categoria, unidade e uma quantidade inteira igual ou maior que zero.",
      });
    }

    const [resultado] = await pool.query(
      `INSERT INTO alimento (nome, categoria, quantidade, unidade)
       VALUES (?, ?, ?, ?)`,
      [nome.trim(), categoria.trim(), quantidade, unidade.trim()],
    );

    res.status(201).json({
      mensagem: "Alimento cadastrado com sucesso.",
      id_alimento: resultado.insertId,
    });
  } catch (error) {
    console.error("Erro ao cadastrar alimento:", error);
    res.status(500).json({ erro: "Erro ao cadastrar alimento." });
  }
});

// Atualizar alimento
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, categoria, quantidade, unidade } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID inválido." });
    }

    if (
      !nome?.trim() ||
      !categoria?.trim() ||
      !unidade?.trim() ||
      !Number.isInteger(quantidade) ||
      quantidade < 0
    ) {
      return res.status(400).json({
        erro: "Informe nome, categoria, unidade e uma quantidade inteira igual ou maior que zero.",
      });
    }

    const [resultado] = await pool.query(
      `UPDATE alimento
       SET nome = ?, categoria = ?, quantidade = ?, unidade = ?
       WHERE id_alimento = ?`,
      [nome.trim(), categoria.trim(), quantidade, unidade.trim(), id],
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Alimento não encontrado." });
    }

    res.status(200).json({ mensagem: "Alimento atualizado com sucesso." });
  } catch (error) {
    console.error("Erro ao atualizar alimento:", error);
    res.status(500).json({ erro: "Erro ao atualizar alimento." });
  }
});

// Excluir alimento
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID inválido." });
    }

    const [resultado] = await pool.query("DELETE FROM alimento WHERE id_alimento = ?", [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Alimento não encontrado." });
    }

    res.status(200).json({ mensagem: "Alimento excluído com sucesso." });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        erro: "Não é possível excluir um alimento que possui recebimentos ou entregas registrados.",
      });
    }

    console.error("Erro ao excluir alimento:", error);
    res.status(500).json({ erro: "Erro ao excluir alimento." });
  }
});

export default router;
