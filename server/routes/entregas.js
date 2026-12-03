import express from "express";
import pool from "../db.js";

const router = express.Router();

// Consultar entregas registradas

router.get("/", async (req, res) => {
  try {
    const [linhas] = await pool.query(`
      SELECT
        e.id_entrega,
        e.data_entrega,
        e.observacao,
        f.id_familia,
        f.nome AS familia,
        ea.id_alimento,
        a.nome AS alimento,
        ea.quantidade,
        a.unidade
      FROM entrega e
      INNER JOIN familia f ON f.id_familia = e.id_familia
      LEFT JOIN entrega_alimento ea ON ea.id_entrega = e.id_entrega
      LEFT JOIN alimento a ON a.id_alimento = ea.id_alimento
      ORDER BY e.data_entrega DESC, e.id_entrega DESC
    `);

    const entregas = new Map();

    for (const linha of linhas) {
      if (!entregas.has(linha.id_entrega)) {
        entregas.set(linha.id_entrega, {
          id_entrega: linha.id_entrega,
          data_entrega: linha.data_entrega,
          observacao: linha.observacao,
          id_familia: linha.id_familia,
          familia: linha.familia,
          itens: [],
        });
      }

      if (linha.id_alimento !== null) {
        entregas.get(linha.id_entrega).itens.push({
          id_alimento: linha.id_alimento,
          alimento: linha.alimento,
          quantidade: linha.quantidade,
          unidade: linha.unidade,
        });
      }
    }

    res.json([...entregas.values()]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao consultar entregas." });
  }
});

// Registrar uma entrega de cesta básica
router.post("/", async (req, res) => {
  const { id_familia, data_entrega, observacao, itens } = req.body;

  if (
    !Number.isInteger(Number(id_familia)) ||
    Number(id_familia) <= 0 ||
    !data_entrega ||
    !Array.isArray(itens) ||
    itens.length === 0
  ) {
    return res.status(400).json({
      erro: "Informe a família, a data e pelo menos um alimento.",
    });
  }

  for (const item of itens) {
    if (
      !Number.isInteger(Number(item.id_alimento)) ||
      Number(item.id_alimento) <= 0 ||
      !Number.isInteger(Number(item.quantidade)) ||
      Number(item.quantidade) <= 0
    ) {
      return res.status(400).json({
        erro: "Os alimentos e as quantidades devem ser válidos.",
      });
    }
  }

  let conexao;

  try {
    conexao = await pool.getConnection();
    await conexao.beginTransaction();

    const [familias] = await conexao.query("SELECT id_familia FROM familia WHERE id_familia = ?", [
      id_familia,
    ]);

    if (familias.length === 0) {
      await conexao.rollback();
      return res.status(404).json({ erro: "Família não encontrada." });
    }

    // Verificar estoque e bloquear os registros durante a operação
    for (const item of itens) {
      const [alimentos] = await conexao.query(
        "SELECT quantidade, nome FROM alimento WHERE id_alimento = ? FOR UPDATE",
        [item.id_alimento],
      );

      if (alimentos.length === 0) {
        await conexao.rollback();
        return res.status(404).json({
          erro: `Alimento ${item.id_alimento} não encontrado.`,
        });
      }

      if (alimentos[0].quantidade < item.quantidade) {
        await conexao.rollback();
        return res.status(400).json({
          erro: `Estoque insuficiente para ${alimentos[0].nome}. Disponível: ${alimentos[0].quantidade}.`,
        });
      }
    }

    const [resultado] = await conexao.query(
      `INSERT INTO entrega (id_familia, data_entrega, observacao)
       VALUES (?, ?, ?)`,
      [id_familia, data_entrega, observacao || null],
    );

    const id_entrega = resultado.insertId;

    for (const item of itens) {
      await conexao.query(
        `INSERT INTO entrega_alimento
         (id_entrega, id_alimento, quantidade)
         VALUES (?, ?, ?)`,
        [id_entrega, item.id_alimento, item.quantidade],
      );

      await conexao.query(
        `UPDATE alimento
         SET quantidade = quantidade - ?
         WHERE id_alimento = ?`,
        [item.quantidade, item.id_alimento],
      );
    }

    await conexao.commit();

    res.status(201).json({
      mensagem: "Entrega registrada com sucesso.",
      id_entrega,
    });
  } catch (error) {
    if (conexao) await conexao.rollback();

    console.error(error);
    res.status(500).json({ erro: "Erro ao registrar entrega." });
  } finally {
    if (conexao) conexao.release();
  }
});

// Consultar histórico de entregas por família
router.get("/familia/:id", async (req, res) => {
  const { id } = req.params;

  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({ erro: "ID da família inválido." });
  }

  try {
    const [linhas] = await pool.query(
      `
        SELECT
          e.id_entrega,
          e.data_entrega,
          e.observacao,
          f.id_familia,
          f.nome AS familia,
          ea.id_alimento,
          a.nome AS alimento,
          ea.quantidade,
          a.unidade
        FROM entrega e
        INNER JOIN familia f ON f.id_familia = e.id_familia
        LEFT JOIN entrega_alimento ea ON ea.id_entrega = e.id_entrega
        LEFT JOIN alimento a ON a.id_alimento = ea.id_alimento
        WHERE e.id_familia = ?
        ORDER BY e.data_entrega DESC, e.id_entrega DESC
      `,
      [id],
    );

    const entregas = new Map();

    for (const linha of linhas) {
      if (!entregas.has(linha.id_entrega)) {
        entregas.set(linha.id_entrega, {
          id_entrega: linha.id_entrega,
          data_entrega: linha.data_entrega,
          observacao: linha.observacao,
          id_familia: linha.id_familia,
          familia: linha.familia,
          itens: [],
        });
      }

      if (linha.id_alimento !== null) {
        entregas.get(linha.id_entrega).itens.push({
          id_alimento: linha.id_alimento,
          alimento: linha.alimento,
          quantidade: linha.quantidade,
          unidade: linha.unidade,
        });
      }
    }

    res.json([...entregas.values()]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao consultar histórico da família." });
  }
});

export default router;
