import { Router } from "express";
import pool from "../db.js";

const router = Router();

// Listar todas as famílias
router.get("/", async (req, res) => {
  try {
    const [familias] = await pool.query("SELECT * FROM familia ORDER BY id_familia DESC");

    res.json(familias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao consultar famílias." });
  }
});

// Consultar família por ID
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID inválido." });
    }

    const [familias] = await pool.query("SELECT * FROM familia WHERE id_familia = ?", [id]);

    if (familias.length === 0) {
      return res.status(404).json({ erro: "Família não encontrada." });
    }

    res.json(familias[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao consultar família." });
  }
});

// Cadastrar família
router.post("/", async (req, res) => {
  try {
    const { nome, endereco, telefone, data_cadastro } = req.body;

    if (!nome || !endereco || !telefone) {
      return res.status(400).json({
        erro: "Nome, endereço e telefone são obrigatórios.",
      });
    }

    const [resultado] = await pool.query(
      `INSERT INTO familia (nome, endereco, telefone, data_cadastro)
       VALUES (?, ?, ?, ?)`,
      [
        nome.trim(),
        endereco.trim(),
        telefone.trim(),
        data_cadastro || new Date().toISOString().slice(0, 10),
      ],
    );

    res.status(201).json({
      mensagem: "Família cadastrada com sucesso.",
      id_familia: resultado.insertId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao cadastrar família." });
  }
});

// Atualizar família
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, endereco, telefone, data_cadastro } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID inválido." });
    }

    if (!nome || !endereco || !telefone || !data_cadastro) {
      return res.status(400).json({
        erro: "Informe todos os campos obrigatórios.",
      });
    }

    const [resultado] = await pool.query(
      `UPDATE familia
       SET nome = ?, endereco = ?, telefone = ?, data_cadastro = ?
       WHERE id_familia = ?`,
      [nome.trim(), endereco.trim(), telefone.trim(), data_cadastro, id],
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Família não encontrada." });
    }

    res.json({ mensagem: "Família atualizada com sucesso." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao atualizar família." });
  }
});

// Excluir família
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID inválido." });
    }

    const [resultado] = await pool.query("DELETE FROM familia WHERE id_familia = ?", [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Família não encontrada." });
    }

    res.json({ mensagem: "Família excluída com sucesso." });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        erro: "Não é possível excluir uma família que possui entregas registradas.",
      });
    }

    console.error(error);
    res.status(500).json({ erro: "Erro ao excluir família." });
  }
});

export default router;
