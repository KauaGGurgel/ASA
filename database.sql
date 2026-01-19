-- SCRIPT DE CRIAÇÃO E CONFIGURAÇÃO DO BANCO DE DADOS ASA --
-- Copie e cole este script no seu MySQL Workbench ou PHPMyAdmin --

-- 1. Criação do Banco de Dados
CREATE DATABASE IF NOT EXISTS asa_gestao
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE asa_gestao;

-- Desabilitar verificação de chave estrangeira temporariamente para recriação limpa
SET FOREIGN_KEY_CHECKS = 0;

-- 2. Limpeza (Caso precise recriar as tabelas do zero)
DROP TABLE IF EXISTS basket_items;
DROP TABLE IF EXISTS delivery_events;
DROP TABLE IF EXISTS people;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS basket_config;

-- 3. Tabela de Beneficiários (Pessoas)
CREATE TABLE people (
    id VARCHAR(50) PRIMARY KEY, -- Usando VARCHAR para IDs gerados pelo Frontend (timestamp strings)
    name VARCHAR(255) NOT NULL,
    family_size INT DEFAULT 1,
    address TEXT,
    phone VARCHAR(50),
    last_basket_date DATE DEFAULT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Tabela de Estoque (Inventário)
CREATE TABLE inventory (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) DEFAULT 0,
    unit VARCHAR(20) NOT NULL COMMENT 'kg, unidade, litro, pacote',
    category VARCHAR(50) NOT NULL COMMENT 'alimento, higiene, vestuario',
    min_threshold DECIMAL(10, 2) DEFAULT 10,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Tabela de Configuração da Cesta Básica
CREATE TABLE basket_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_name VARCHAR(100) DEFAULT 'Cesta Padrão',
    assembled_baskets_count INT DEFAULT 0, -- Cestas prontas fisicamente
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 6. Itens da Configuração da Cesta (Relacionamento N:N)
CREATE TABLE basket_items_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    basket_config_id INT NOT NULL,
    inventory_item_id VARCHAR(50) NOT NULL,
    quantity_required DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (basket_config_id) REFERENCES basket_config(id) ON DELETE CASCADE,
    FOREIGN KEY (inventory_item_id) REFERENCES inventory(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Eventos de Entrega (Agenda)
CREATE TABLE delivery_events (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    event_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Reabilitar verificação de chaves
SET FOREIGN_KEY_CHECKS = 1;

-- ========================================================
-- POVOAMENTO DE DADOS (DATA SEEDING)
-- Insere os dados iniciais iguais aos do App React
-- ========================================================

-- Inserir Beneficiários
INSERT INTO people (id, name, family_size, address, phone, notes, last_basket_date) VALUES 
('1', 'Maria Silva', 4, 'Rua das Oliveiras, 123', '(11) 99999-8888', 'Criança com alergia a lactose', '2023-10-01'),
('2', 'João Santos', 2, 'Av. Esperança, 45', '(11) 98888-7777', 'Idoso, precisa de entrega', '2023-09-15'),
('3', 'Ana Pereira', 6, 'Beco da Paz, 10', '(11) 97777-6666', NULL, NULL);

-- Inserir Estoque
INSERT INTO inventory (id, name, quantity, unit, category, min_threshold) VALUES 
('1', 'Arroz Tipo 1', 150, 'kg', 'alimento', 50),
('2', 'Feijão Carioca', 80, 'kg', 'alimento', 30),
('3', 'Óleo de Soja', 45, 'unidade', 'alimento', 20),
('4', 'Macarrão Espaguete', 100, 'pacote', 'alimento', 40),
('5', 'Sabonete', 20, 'unidade', 'higiene', 50),
('6', 'Açúcar Refinado', 60, 'kg', 'alimento', 25),
('7', 'Sal Refinado', 30, 'kg', 'alimento', 10);

-- Inserir Configuração da Cesta (Inicializando com 12 cestas prontas)
INSERT INTO basket_config (id, config_name, assembled_baskets_count) VALUES (1, 'Cesta Básica Padrão', 12);

-- Inserir Itens da Cesta Padrão (Vinculando IDs do estoque)
INSERT INTO basket_items_config (basket_config_id, inventory_item_id, quantity_required) VALUES 
(1, '1', 5.00), -- 5kg Arroz
(1, '2', 2.00), -- 2kg Feijão
(1, '3', 1.00), -- 1un Óleo
(1, '4', 2.00), -- 2pct Macarrão
(1, '6', 1.00), -- 1kg Açúcar
(1, '7', 1.00); -- 1kg Sal

-- Inserir Eventos
INSERT INTO delivery_events (id, title, event_date, description) VALUES 
('1', 'Sábado Solidário', '2023-11-15', 'Distribuição mensal regular');

-- FIM DO SCRIPT
