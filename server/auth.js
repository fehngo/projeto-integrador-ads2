import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "./db.js";

const router = Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        erro: "Informe e-mail e senha.",
      });
    }

    const [usuarios] = await pool.execute(
      `SELECT id_usuario, nome, email, senha_hash
       FROM usuario
       WHERE email = ?`,
      [email.trim()],
    );

    const usuario = usuarios[0];

    const senhaConfere = usuario && (await bcrypt.compare(senha, usuario.senha_hash));

    if (!senhaConfere) {
      return res.status(401).json({
        erro: "E-mail ou senha inválidos.",
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id_usuario,
        nome: usuario.nome,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "8h",
      },
    );

    res.json({
      token,
      usuario: {
        nome: usuario.nome,
        email: usuario.email,
      },
    });
  } catch (error) {
    console.error("Erro no login:", error);

    res.status(500).json({
      erro: "Erro interno ao realizar login.",
    });
  }
});

// Middleware de autenticação
export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({
      erro: "Token ausente.",
    });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({
      erro: "Token inválido ou expirado.",
    });
  }
}

export default router;
