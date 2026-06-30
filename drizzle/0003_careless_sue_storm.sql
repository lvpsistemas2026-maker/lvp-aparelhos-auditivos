ALTER TABLE `orcamentos` ADD `indicacaoMedica` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `orcamentos` ADD `comissaoFonoPorcentagem` decimal(5,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `orcamentos` ADD `comissaoFonoValor` decimal(10,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `orcamentos` ADD `comissaoMedicoPorcentagem` decimal(5,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `orcamentos` ADD `comissaoMedicoValor` decimal(10,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `orcamentos` ADD `comissaoMedicoValor` decimal(10,2) DEFAULT '0.00';
