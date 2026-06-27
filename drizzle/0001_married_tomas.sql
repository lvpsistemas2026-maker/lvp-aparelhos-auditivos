CREATE TABLE `acessorios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(200) NOT NULL,
	`descricao` text,
	`categoria` varchar(100),
	`unidade` varchar(20) DEFAULT 'un',
	`precoCompra` decimal(10,2),
	`precoVenda` decimal(10,2),
	`estoqueAtual` int NOT NULL DEFAULT 0,
	`estoqueMinimo` int NOT NULL DEFAULT 5,
	`lojaId` int,
	`ativo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `acessorios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aparelhos_estoque` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modeloId` int NOT NULL,
	`lojaId` int,
	`numeroSerie` varchar(100) NOT NULL,
	`lado` enum('direito','esquerdo','par','nao_aplicavel') DEFAULT 'nao_aplicavel',
	`cor` varchar(50),
	`dataEntrada` date,
	`status` enum('disponivel','reservado','vendido','conserto','garantia','teste') NOT NULL DEFAULT 'disponivel',
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aparelhos_estoque_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `atendimentos_cliente` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clienteId` int NOT NULL,
	`tipo` enum('consulta','orcamento','venda','conserto','garantia','contato') NOT NULL,
	`consultaId` int,
	`orcamentoId` int,
	`descricao` text,
	`usuarioId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `atendimentos_cliente_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `clientes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nomeCompleto` varchar(200) NOT NULL,
	`cpf` varchar(14),
	`rg` varchar(20),
	`dataNascimento` date,
	`telefone` varchar(20),
	`celular` varchar(20),
	`email` varchar(320),
	`comoConheceu` varchar(100),
	`cep` varchar(10),
	`rua` varchar(200),
	`numero` varchar(20),
	`bairro` varchar(100),
	`complemento` varchar(100),
	`cidade` varchar(100),
	`estado` varchar(2),
	`emiteNfTerceiro` boolean DEFAULT false,
	`nfNomeCompleto` varchar(200),
	`nfCpfCnpj` varchar(18),
	`nfRg` varchar(20),
	`nfDataNascimento` date,
	`nfTelefone` varchar(20),
	`nfCelular` varchar(20),
	`nfCep` varchar(10),
	`nfRua` varchar(200),
	`nfNumero` varchar(20),
	`nfBairro` varchar(100),
	`nfComplemento` varchar(100),
	`nfCidade` varchar(100),
	`nfEstado` varchar(2),
	`ativo` boolean NOT NULL DEFAULT true,
	`lojaId` int,
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `clientes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `consultas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clienteId` int,
	`medicoId` int,
	`fonoId` int,
	`lojaId` int,
	`dataHora` timestamp NOT NULL,
	`duracao` int DEFAULT 60,
	`tipo` enum('avaliacao','retorno','adaptacao','manutencao','teste','outro') DEFAULT 'avaliacao',
	`status` enum('agendado','confirmado','realizado','cancelado','faltou') NOT NULL DEFAULT 'agendado',
	`observacoes` text,
	`motivoCancelamento` text,
	`usuarioCriouId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `consultas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fono_medico_vinculo` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fonoId` int NOT NULL,
	`medicoId` int NOT NULL,
	`porcentagem` decimal(5,2) DEFAULT '0.00',
	`ativo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fono_medico_vinculo_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fonoaudiologas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(200) NOT NULL,
	`crfa` varchar(30),
	`telefone` varchar(20),
	`email` varchar(320),
	`cidade` varchar(100),
	`estado` varchar(2),
	`ativa` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fonoaudiologas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historico_orcamento` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orcamentoId` int NOT NULL,
	`statusAnterior` varchar(50),
	`statusNovo` varchar(50) NOT NULL,
	`observacao` text,
	`usuarioId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historico_orcamento_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `itens_orcamento` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orcamentoId` int NOT NULL,
	`tipo` enum('aparelho','acessorio','servico') NOT NULL,
	`aparelhoId` int,
	`acessorioId` int,
	`descricao` varchar(300) NOT NULL,
	`quantidade` int NOT NULL DEFAULT 1,
	`precoUnitario` decimal(10,2) NOT NULL,
	`desconto` decimal(10,2) DEFAULT '0.00',
	`subtotal` decimal(10,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `itens_orcamento_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `login_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`action` enum('login','logout','password_change') NOT NULL,
	`ip` varchar(64),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `login_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lojas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(200) NOT NULL,
	`cnpj` varchar(18),
	`telefone` varchar(20),
	`email` varchar(320),
	`cep` varchar(10),
	`rua` varchar(200),
	`numero` varchar(20),
	`bairro` varchar(100),
	`complemento` varchar(100),
	`cidade` varchar(100),
	`estado` varchar(2),
	`ativa` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lojas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `marcas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(100) NOT NULL,
	`ativa` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `marcas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `medicos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(200) NOT NULL,
	`crm` varchar(30),
	`especialidade` varchar(100),
	`telefone` varchar(20),
	`email` varchar(320),
	`cidade` varchar(100),
	`estado` varchar(2),
	`porcentagem` decimal(5,2) DEFAULT '0.00',
	`ativo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `medicos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `modelos_aparelho` (
	`id` int AUTO_INCREMENT NOT NULL,
	`marcaId` int NOT NULL,
	`nome` varchar(200) NOT NULL,
	`descricao` text,
	`tipo` enum('BTE','RIC','ITE','ITC','CIC','IIC','CROS','BiCROS'),
	`precoCompra` decimal(10,2),
	`precoVenda` decimal(10,2),
	`ativo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `modelos_aparelho_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `movimentacoes_estoque` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tipo` enum('aparelho','acessorio') NOT NULL,
	`aparelhoId` int,
	`acessorioId` int,
	`tipoMovimento` enum('entrada','saida','transferencia','ajuste') NOT NULL,
	`quantidade` int NOT NULL,
	`lojaOrigemId` int,
	`lojaDestinoId` int,
	`motivo` text,
	`usuarioId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `movimentacoes_estoque_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orcamentos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero` varchar(20) NOT NULL,
	`clienteId` int,
	`lojaId` int,
	`tipo` enum('venda','garantia','conserto') NOT NULL,
	`status` enum('rascunho','enviado','aprovado','recusado','concluido','cancelado') NOT NULL DEFAULT 'rascunho',
	`subtotal` decimal(10,2) DEFAULT '0.00',
	`desconto` decimal(10,2) DEFAULT '0.00',
	`total` decimal(10,2) DEFAULT '0.00',
	`formaPagamento` enum('dinheiro','cartao_credito','cartao_debito','pix','boleto','cheque','financiamento','outro'),
	`numeroParcelas` int DEFAULT 1,
	`medicoId` int,
	`fonoId` int,
	`observacoes` text,
	`usuarioCriouId` int,
	`dataAprovacao` timestamp,
	`dataConclusao` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orcamentos_id` PRIMARY KEY(`id`),
	CONSTRAINT `orcamentos_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
CREATE TABLE `transacoes_financeiras` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orcamentoId` int,
	`lojaId` int,
	`tipo` enum('receita','despesa') NOT NULL,
	`categoria` varchar(100),
	`descricao` varchar(300) NOT NULL,
	`valor` decimal(10,2) NOT NULL,
	`formaPagamento` enum('dinheiro','cartao_credito','cartao_debito','pix','boleto','cheque','financiamento','outro'),
	`numeroParcela` int DEFAULT 1,
	`totalParcelas` int DEFAULT 1,
	`dataVencimento` date,
	`dataPagamento` date,
	`status` enum('pendente','pago','cancelado','atrasado') NOT NULL DEFAULT 'pendente',
	`confirmadoPorId` int,
	`dataConfirmacao` timestamp,
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transacoes_financeiras_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('admin','vendedor','financeiro','secretaria') NOT NULL DEFAULT 'vendedor';--> statement-breakpoint
ALTER TABLE `users` ADD `ativo` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `acessorios` ADD CONSTRAINT `acessorios_lojaId_lojas_id_fk` FOREIGN KEY (`lojaId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aparelhos_estoque` ADD CONSTRAINT `aparelhos_estoque_modeloId_modelos_aparelho_id_fk` FOREIGN KEY (`modeloId`) REFERENCES `modelos_aparelho`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aparelhos_estoque` ADD CONSTRAINT `aparelhos_estoque_lojaId_lojas_id_fk` FOREIGN KEY (`lojaId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `atendimentos_cliente` ADD CONSTRAINT `atendimentos_cliente_clienteId_clientes_id_fk` FOREIGN KEY (`clienteId`) REFERENCES `clientes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `atendimentos_cliente` ADD CONSTRAINT `atendimentos_cliente_consultaId_consultas_id_fk` FOREIGN KEY (`consultaId`) REFERENCES `consultas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `atendimentos_cliente` ADD CONSTRAINT `atendimentos_cliente_orcamentoId_orcamentos_id_fk` FOREIGN KEY (`orcamentoId`) REFERENCES `orcamentos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `atendimentos_cliente` ADD CONSTRAINT `atendimentos_cliente_usuarioId_users_id_fk` FOREIGN KEY (`usuarioId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `clientes` ADD CONSTRAINT `clientes_lojaId_lojas_id_fk` FOREIGN KEY (`lojaId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `consultas` ADD CONSTRAINT `consultas_clienteId_clientes_id_fk` FOREIGN KEY (`clienteId`) REFERENCES `clientes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `consultas` ADD CONSTRAINT `consultas_medicoId_medicos_id_fk` FOREIGN KEY (`medicoId`) REFERENCES `medicos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `consultas` ADD CONSTRAINT `consultas_fonoId_fonoaudiologas_id_fk` FOREIGN KEY (`fonoId`) REFERENCES `fonoaudiologas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `consultas` ADD CONSTRAINT `consultas_lojaId_lojas_id_fk` FOREIGN KEY (`lojaId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `consultas` ADD CONSTRAINT `consultas_usuarioCriouId_users_id_fk` FOREIGN KEY (`usuarioCriouId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fono_medico_vinculo` ADD CONSTRAINT `fono_medico_vinculo_fonoId_fonoaudiologas_id_fk` FOREIGN KEY (`fonoId`) REFERENCES `fonoaudiologas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fono_medico_vinculo` ADD CONSTRAINT `fono_medico_vinculo_medicoId_medicos_id_fk` FOREIGN KEY (`medicoId`) REFERENCES `medicos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `historico_orcamento` ADD CONSTRAINT `historico_orcamento_orcamentoId_orcamentos_id_fk` FOREIGN KEY (`orcamentoId`) REFERENCES `orcamentos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `historico_orcamento` ADD CONSTRAINT `historico_orcamento_usuarioId_users_id_fk` FOREIGN KEY (`usuarioId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itens_orcamento` ADD CONSTRAINT `itens_orcamento_orcamentoId_orcamentos_id_fk` FOREIGN KEY (`orcamentoId`) REFERENCES `orcamentos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itens_orcamento` ADD CONSTRAINT `itens_orcamento_aparelhoId_aparelhos_estoque_id_fk` FOREIGN KEY (`aparelhoId`) REFERENCES `aparelhos_estoque`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itens_orcamento` ADD CONSTRAINT `itens_orcamento_acessorioId_acessorios_id_fk` FOREIGN KEY (`acessorioId`) REFERENCES `acessorios`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `login_history` ADD CONSTRAINT `login_history_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `modelos_aparelho` ADD CONSTRAINT `modelos_aparelho_marcaId_marcas_id_fk` FOREIGN KEY (`marcaId`) REFERENCES `marcas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `movimentacoes_estoque` ADD CONSTRAINT `movimentacoes_estoque_aparelhoId_aparelhos_estoque_id_fk` FOREIGN KEY (`aparelhoId`) REFERENCES `aparelhos_estoque`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `movimentacoes_estoque` ADD CONSTRAINT `movimentacoes_estoque_acessorioId_acessorios_id_fk` FOREIGN KEY (`acessorioId`) REFERENCES `acessorios`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `movimentacoes_estoque` ADD CONSTRAINT `movimentacoes_estoque_lojaOrigemId_lojas_id_fk` FOREIGN KEY (`lojaOrigemId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `movimentacoes_estoque` ADD CONSTRAINT `movimentacoes_estoque_lojaDestinoId_lojas_id_fk` FOREIGN KEY (`lojaDestinoId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `movimentacoes_estoque` ADD CONSTRAINT `movimentacoes_estoque_usuarioId_users_id_fk` FOREIGN KEY (`usuarioId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orcamentos` ADD CONSTRAINT `orcamentos_clienteId_clientes_id_fk` FOREIGN KEY (`clienteId`) REFERENCES `clientes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orcamentos` ADD CONSTRAINT `orcamentos_lojaId_lojas_id_fk` FOREIGN KEY (`lojaId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orcamentos` ADD CONSTRAINT `orcamentos_medicoId_medicos_id_fk` FOREIGN KEY (`medicoId`) REFERENCES `medicos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orcamentos` ADD CONSTRAINT `orcamentos_fonoId_fonoaudiologas_id_fk` FOREIGN KEY (`fonoId`) REFERENCES `fonoaudiologas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orcamentos` ADD CONSTRAINT `orcamentos_usuarioCriouId_users_id_fk` FOREIGN KEY (`usuarioCriouId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `transacoes_financeiras` ADD CONSTRAINT `transacoes_financeiras_orcamentoId_orcamentos_id_fk` FOREIGN KEY (`orcamentoId`) REFERENCES `orcamentos`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `transacoes_financeiras` ADD CONSTRAINT `transacoes_financeiras_lojaId_lojas_id_fk` FOREIGN KEY (`lojaId`) REFERENCES `lojas`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `transacoes_financeiras` ADD CONSTRAINT `transacoes_financeiras_confirmadoPorId_users_id_fk` FOREIGN KEY (`confirmadoPorId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;