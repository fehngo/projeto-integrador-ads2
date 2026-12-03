
USE mesa_solidaria;

-- Famílias beneficiárias
INSERT INTO familia (nome, endereco, telefone, data_cadastro) VALUES
('Ana Paula Santos', 'Rua das Flores, 120 - Centro', '(12) 99911-2233', '2026-12-01'),
('Carlos Eduardo Lima', 'Rua São João, 45 - Jardim das Indústrias', '(12) 99922-3344', '2026-12-01'),
('Mariana Oliveira Costa', 'Avenida Brasil, 300 - Parque Meia Lua', '(12) 99933-4455', '2026-12-02'),
('José Roberto Almeida', 'Rua Primavera, 78 - Cidade Salvador', '(12) 99944-5566', '2026-12-02');

-- Alimentos disponíveis no estoque
INSERT INTO alimento (nome, categoria, quantidade, unidade) VALUES
('Arroz', 'Grãos', 100, 'kg'),
('Feijão', 'Grãos', 80, 'kg'),
('Macarrão', 'Massas', 60, 'pacotes'),
('Óleo de soja', 'Óleos', 40, 'litros'),
('Açúcar', 'Mercearia', 50, 'kg'),
('Farinha de trigo', 'Mercearia', 30, 'kg');

-- Recebimentos de doações
INSERT INTO recebimento (id_alimento, data_recebimento, quantidade) VALUES
(1, '2026-12-01', 100),
(2, '2026-12-01', 80),
(3, '2026-12-02', 60),
(4, '2026-12-02', 40),
(5, '2026-12-02', 50),
(6, '2026-12-03', 30);

-- Usuário de demonstração
-- E-mail: voluntario@exemplo.com
-- Senha: conectadoa123
INSERT INTO usuario (nome, email, senha_hash) VALUES
(
    'Voluntário Demo',
    'voluntario@exemplo.com',
    '$2b$10$r5Ns9sSKwAacnkdLuB6lXuV/ICRnqwAOIZnNsqcfiBtn85LDEuTMy'
);