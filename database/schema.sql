
CREATE DATABASE IF NOT EXISTS mesa_solidaria
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE mesa_solidaria;

-- 0. Usuários do sistema
CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha_hash CHAR(60) NOT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 1. Cadastro de famílias beneficiárias
CREATE TABLE familia (
    id_familia INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    endereco VARCHAR(200) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    data_cadastro DATE NOT NULL
) ENGINE=InnoDB;

-- 2. Cadastro de alimentos
CREATE TABLE alimento (
    id_alimento INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    quantidade INT NOT NULL DEFAULT 0,
    unidade VARCHAR(30) NOT NULL,
    CONSTRAINT chk_alimento_quantidade CHECK (quantidade >= 0)
) ENGINE=InnoDB;

-- 3. Registro de recebimentos de doações
CREATE TABLE recebimento (
    id_recebimento INT AUTO_INCREMENT PRIMARY KEY,
    id_alimento INT NOT NULL,
    data_recebimento DATE NOT NULL,
    quantidade INT NOT NULL,
    CONSTRAINT chk_recebimento_quantidade CHECK (quantidade > 0),
    CONSTRAINT fk_recebimento_alimento
        FOREIGN KEY (id_alimento)
        REFERENCES alimento(id_alimento)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Registro de entregas às famílias
CREATE TABLE entrega (
    id_entrega INT AUTO_INCREMENT PRIMARY KEY,
    id_familia INT NOT NULL,
    data_entrega DATE NOT NULL,
    observacao TEXT,
    CONSTRAINT fk_entrega_familia
        FOREIGN KEY (id_familia)
        REFERENCES familia(id_familia)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Alimentos incluídos em cada entrega
CREATE TABLE entrega_alimento (
    id_entrega_alimento INT AUTO_INCREMENT PRIMARY KEY,
    id_entrega INT NOT NULL,
    id_alimento INT NOT NULL,
    quantidade INT NOT NULL,
    CONSTRAINT chk_entrega_quantidade CHECK (quantidade > 0),
    CONSTRAINT fk_entrega_alimento_entrega
        FOREIGN KEY (id_entrega)
        REFERENCES entrega(id_entrega)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_entrega_alimento_alimento
        FOREIGN KEY (id_alimento)
        REFERENCES alimento(id_alimento)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;
