# LVP Aparelhos Auditivos - Sistema de Gestão

## Fase 1: Schema do Banco de Dados e Infraestrutura
- [x] Criar schema completo no drizzle/schema.ts (18 tabelas)
- [x] Gerar e aplicar migrações SQL via webdev_execute_sql
- [x] Criar helpers de banco de dados em server/db.ts
- [x] Configurar roles: admin, vendedor, financeiro, secretaria

## Fase 2: Layout Base e Autenticação
- [x] Configurar tema visual elegante (cores azul marinho, tipografia Inter) em index.css
- [x] Atualizar client/index.html com fontes Google
- [x] Implementar LVPLayout com sidebar colapsável, navegação completa e responsiva
- [x] Implementar controle de acesso por perfil (admin, vendedor, financeiro, secretaria)
- [x] Implementar middleware de autorização no backend por role
- [x] Criar página de Dashboard principal com métricas resumidas e gráficos

## Fase 3: Módulo de Clientes
- [x] Procedures tRPC: listar, criar, editar, buscar, visualizar cliente
- [x] Página de listagem de clientes com busca e filtros
- [x] Formulário de cadastro/edição de cliente (dados pessoais, contato, endereço)
- [x] Campos: nome, CPF, RG, data nascimento, telefone, celular, endereço, como conheceu a LVP
- [x] Página de visualização do cadastro com histórico completo de atendimentos e orçamentos

## Fase 4: Controle de Estoque
- [x] Procedures tRPC para aparelhos: CRUD completo
- [x] Procedures tRPC para acessórios: CRUD completo
- [x] Página de listagem de aparelhos com filtros por status e loja
- [x] Cadastro de modelos e marcas de aparelhos
- [x] Controle de números de série por aparelho
- [x] Página de listagem de acessórios com alertas de estoque mínimo
- [x] Registro de movimentações de entrada e saída
- [x] Controle de localização por loja/filial

## Fase 5: Agenda de Consultas
- [x] Procedures tRPC para agenda: criar, listar, editar, cancelar consulta
- [x] Visualização em calendário mensal
- [x] Formulário de agendamento com associação a cliente, médico e fonoaudióloga
- [x] Controle de status: agendado, confirmado, cancelado, realizado

## Fase 6: Módulo de Orçamentos
- [x] Procedures tRPC para orçamentos: CRUD completo
- [x] Tipos de orçamento: venda de aparelho, troca em garantia, conserto
- [x] Página de listagem de orçamentos com filtros e busca
- [x] Formulário de criação de orçamento com itens (aparelhos, acessórios, serviços)
- [x] Controle de status: rascunho, enviado, aprovado, recusado, concluído, cancelado
- [x] Histórico de alterações do orçamento
- [x] Visualização detalhada do orçamento
- [x] Geração automática de transação financeira ao concluir orçamento

## Fase 7: Controle Financeiro e Dashboards
- [x] Procedures tRPC para financeiro: listar, filtrar, confirmar pagamento
- [x] Página de controle financeiro com visão consolidada
- [x] Filtros por período e tipo de operação
- [x] Confirmação de pagamentos com registro do confirmador
- [x] Dashboard principal com métricas: vendas, estoque, agenda, financeiro
- [x] Gráficos de receita por período (recharts BarChart)
- [x] Gráfico de distribuição por categoria (PieChart)

## Fase 8: Configurações do Sistema
- [x] Procedures tRPC para configurações: CRUD de médicos, fonos, lojas, usuários
- [x] Página de configurações com abas: Médicos, Fonoaudiólogas, Lojas, Usuários
- [x] Cadastro de médicos com nome, CRM, especialidade, contato
- [x] Cadastro de fonoaudiólogas com CRFa e contato
- [x] Listagem de usuários do sistema com perfis de acesso
- [x] Cadastro de lojas/filiais com endereço completo

## Fase 9: Testes e Entrega
- [x] Escrever testes vitest para procedures principais (19 testes passando)
- [x] Verificar responsividade em mobile e tablet
- [x] Checkpoint final e entrega

## Melhorias Módulo Médicos

- [x] Exibir coluna Porcentagem (%) na listagem de médicos
- [x] Adicionar campo Porcentagem no formulário de criação/edição de médicos
- [x] Adicionar seção de vinculação de Fonoaudiólogas ao médico (0 ou mais)
- [x] Exibir fonoaudiólogas vinculadas na listagem de médicos
- [x] Criar/atualizar procedures tRPC para gerenciar vínculos médico-fono

## Melhorias Módulo Fonoaudiólogas

- [x] Adicionar campo porcentagemComIndicacao (padrão 10%) no schema/banco
- [x] Adicionar campo porcentagemSemIndicacao (padrão 20%) no schema/banco
- [x] Exibir colunas de porcentagem na listagem de fonoaudiólogas
- [x] Adicionar campos de porcentagem nos formulários de criação/edição
- [x] Validação server-side: valores entre 0 e 100

## Comissão de Fonoaudióloga nos Orçamentos

- [x] Adicionar campo indicacaoMedica (boolean) na tabela orcamentos no schema
- [x] Adicionar campos comissaoFonoValor e comissaoFonoPorcentagem na tabela orcamentos
- [x] Aplicar migração no banco de dados
- [x] Campo "Com indicação médica / Sem indicação médica" no formulário de orçamento
- [x] Cálculo automático da comissão ao selecionar fonoaudióloga + tipo de indicação
- [x] Exibir comissão calculada no detalhe do orçamento
- [x] Exibir comissão no módulo financeiro (transações e relatórios)
- [x] Recalcular comissão ao concluir orçamento

## Cadastro Completo de Médicos e Fonoaudiólogas

- [x] Médicos: adicionar campos CPF, RG, data de nascimento, endereço completo (logradouro, número, complemento, bairro, cidade, estado, CEP), clínica/consultório, observações
- [x] Fonoaudiólogas: adicionar campos CPF, RG, data de nascimento, endereço completo (logradouro, número, complemento, bairro, cidade, estado, CEP), clínica/consultório, observações
- [x] Atualizar schema/banco com os novos campos
- [x] Atualizar procedures tRPC (create/update) para aceitar os novos campos
- [x] Atualizar formulários de criação/edição com os novos campos organizados em seções
- [x] Exibir campos relevantes na listagem (expandir colunas ou detalhe)

## Busca Automática de Endereço por CEP

- [ ] Criar hook useCepLookup que consulta a API ViaCEP e retorna logradouro, bairro, cidade, estado
- [ ] Integrar hook no formulário de Médicos (MedicoFormFields): preencher campos ao digitar CEP válido
- [ ] Integrar hook no formulário de Fonoaudiólogas (FonoFormFields): preencher campos ao digitar CEP válido
- [ ] Exibir estado de loading (spinner) enquanto busca o CEP
- [ ] Exibir mensagem de erro se CEP não encontrado ou inválido

## Validação de Formulários e Correção de SQL

- [ ] Corrigir erro de SQL no updateFono (campos incompatíveis com schema atual)
- [ ] Adicionar validação com react-hook-form (required) no formulário de Médico
- [ ] Adicionar validação com react-hook-form (required) no formulário de Fonoaudióloga
- [ ] Destacar campos obrigatórios com borda vermelha e mensagem de erro ao tentar salvar
- [ ] Desabilitar botão Salvar enquanto há erros de validação
