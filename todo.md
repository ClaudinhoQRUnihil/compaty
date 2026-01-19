# Compaty - Rede Social de Compatibilidade

## Fase 1: Infraestrutura Base - Schema de Dados

- [x] Estender tabela `users` com campos de confiabilidade (nível, subnível, foto, bio)
- [x] Criar tabela `questionnaires` (id, nível, subnível, categoria, título, descrição)
- [x] Criar tabela `questions` (id, questionário_id, número, texto, tipo)
- [x] Criar tabela `answers` (id, pergunta_id, texto, pontuação)
- [x] Criar tabela `user_responses` (id, usuário_id, pergunta_id, resposta_id, timestamp)
- [x] Criar tabela `compatibility_scores` (id, usuário1_id, usuário2_id, categoria, porcentagem, timestamp)
- [x] Criar tabela `user_connections` (id, usuário1_id, usuário2_id, tipo, status, timestamp)
- [x] Criar tabela `badges` (id, nome, descrição, ícone, nível_desbloqueado)
- [x] Criar tabela `user_badges` (id, usuário_id, badge_id, timestamp)
- [x] Executar migrações de banco de dados
- [x] Criar helpers de banco de dados (db.ts)
- [x] Criar APIs tRPC para questionários
- [x] Criar APIs tRPC para compatibilidade
- [x] Criar APIs tRPC para perfil
- [x] Criar APIs tRPC para conexões sociais

## Fase 2: Sistema de Questionários

- [x] Implementar seed de questionários (script criado)
- [x] Criar API para listar questionários disponíveis
- [x] Criar API para obter perguntas de um questionário
- [x] Criar API para submeter respostas de um usuário
- [ ] Implementar lógica de progressão (detectar quando usuário completa um subnível)
- [x] Criar API para obter progresso atual do usuário
- [ ] Implementar validação de respostas
- [ ] Criar interface para responder questionários

## Fase 3: Algoritmo de Compatibilidade

- [ ] Implementar cálculo de compatibilidade por categoria (Amorosa, Amizade, Profissional, Grupos, Valores)
- [ ] Criar API para calcular compatibilidade entre dois usuários
- [ ] Implementar lógica de atualização de scores de compatibilidade
- [ ] Criar índices no banco para otimizar queries de compatibilidade
- [ ] Implementar cache de scores de compatibilidade

## Fase 4: Autenticação, Perfil e Gamificação

- [x] Integrar OAuth (já vem no template)
- [x] Criar página de perfil do usuário (4 seções: Pessoal, Amorosa, Profissional, Grupos)
- [ ] Implementar upload de foto de perfil
- [ ] Criar sistema de badges e desbloqueios
- [x] Implementar visualização de nível/subnível do usuário
- [ ] Criar página de edição de perfil (nome, bio, foto)
- [ ] Implementar sistema de pontos/XP para gamificação

## Fase 5: Interface Social

- [x] Criar layout com navegação por abas (Feed, Amigos, Crushes, Grupos, Chat)
- [x] Implementar Feed de compatíveis com ordenação por porcentagem
- [ ] Criar página de Amigos com lista de conexões
- [ ] Criar página de Crushes com lista de interesses
- [ ] Criar página de Grupos
- [ ] Implementar Chat básico entre usuários
- [x] Criar perfil de usuário com abas (Pessoal, Profissional, Amorosa, Grupos)
- [x] Implementar filtros por categoria no Feed

## Fase 6: Design Minimalista e Responsivo

- [x] Definir paleta de cores (verde-limão + azul-celeste, cinza, branco)
- [x] Configurar tipografia limpa (Inter, Google Fonts)
- [x] Implementar design responsivo para mobile/tablet/desktop
- [x] Criar componentes de UI reutilizáveis (usando shadcn/ui)
- [x] Implementar animações sutis
- [ ] Testar acessibilidade
- [ ] Implementar sistema de exclusividades por compatibilidade (50%+, 70%+, 85%+, 90%+, 95%+)

## Fase 7: Testes e Validação

- [ ] Escrever testes unitários para algoritmo de compatibilidade
- [ ] Escrever testes para APIs de questionários
- [ ] Testar fluxo completo de usuário (signup → questionário → feed)
- [ ] Testar responsividade em diferentes dispositivos
- [ ] Validar performance de queries

## Fase 8: Entrega Final

- [ ] Documentação de API
- [ ] Guia de uso para usuários
- [ ] Criar checkpoint final
- [ ] Expor plataforma para acesso público


## Requisição: Interface de Questionários com Progresso

- [x] Criar página de seleção de questionários (por nível e categoria)
- [x] Criar interface de resposta de questionários (20 perguntas)
- [x] Implementar progresso visual (barra de progresso, contador de perguntas)
- [x] Implementar desbloqueio de níveis com animação
- [x] Criar modal de conclusão de subnível
- [ ] Implementar sistema de XP e pontos (backend)
- [ ] Criar visualização de próximo nível desbloqueável
- [ ] Adicionar validação de respostas
- [ ] Criar testes para fluxo de questionários


## Requisição: Sistema de Exclusividades por Compatibilidade

- [x] Criar tipos e constantes para níveis de acesso (50%+, 70%+, 85%+, 90%+, 95%+)
- [x] Implementar API tRPC para verificar permissões de acesso
- [x] Criar componente de badge de exclusividade
- [x] Implementar restrição de chat básico (50%+)
- [x] Implementar desbloqueio de áudios (70%+)
- [x] Implementar desbloqueio de chamadas de voz/vídeo (85%+)
- [x] Implementar "Momentos Privados" - fotos exclusivas (90%+)
- [x] Implementar "Modo Convergência" - feed compartilhado (95%+)
- [x] Criar página de visualização de exclusividades desbloqueadas
- [x] Adicionar indicadores visuais de recursos bloqueados/desbloqueados
- [x] Criar testes para sistema de exclusividades (17 testes passando)


## Requisição: Páginas Sociais (Amigos, Crushes, Grupos)

- [x] Criar API tRPC para listar usuários compatíveis
- [x] Criar API tRPC para adicionar/remover amigos
- [x] Criar API tRPC para adicionar/remover crushes
- [x] Criar API tRPC para listar grupos
- [x] Criar página de Amigos com lista filtrada
- [x] Criar página de Crushes com lista filtrada
- [x] Criar página de Grupos com lista filtrada
- [x] Implementar filtros por compatibilidade (50%+, 70%+, 85%+, 90%+, 95%+)
- [x] Implementar filtros por categoria (Amorosa, Amizade, Profissional, Grupos)
- [x] Adicionar indicadores de compatibilidade em cards de usuários
- [x] Implementar ações de conexão (adicionar, remover, conversar)
- [x] Criar testes para APIs sociais (11 testes passando)


## Requisição: Algoritmo de Recomendação de Usuários Compatíveis

- [x] Criar API tRPC para obter recomendações personalizadas
- [x] Implementar algoritmo de similaridade de respostas
- [x] Implementar filtros de recomendação (categoria, compatibilidade mínima)
- [x] Criar interface de recomendações no Feed
- [x] Adicionar cards de usuários recomendados com compatibilidade
- [x] Implementar ações rápidas (adicionar amigo, crush, conversar)
- [ ] Adicionar indicadores de "novo", "compatível", "em destaque"
- [x] Criar testes para algoritmo de recomendação (9 testes passando)


## Requisição: Questionário Básico (Nível 1.1) com 20 Perguntas de Dados Pessoais

- [x] Criar seed de dados com 20 perguntas exatas do questionário básico
- [x] Implementar tipos TypeScript para respostas de dados pessoais
- [x] Criar interface de preenchimento do questionário básico (componente QuestionnaireForm)
- [x] Implementar validações para cada tipo de pergunta
- [ ] Adicionar cálculo de compatibilidade baseado em respostas do básico
- [ ] Criar filtros avançados no Feed (etnia, altura, peso, cor de pele, etc)
- [ ] Implementar lógica de progressão após completar o básico
- [ ] Criar testes para fluxo completo do questionário básico


## Requisição: Funcionalidade de Responder Questionários e Desbloqueio de Níveis

- [x] Corrigir fluxo de submissão de respostas (enviar todas as respostas de uma vez)
- [x] Implementar lógica de desbloqueio de próximo subnível após completar um
- [ ] Criar modal/página de celebração ao desbloquear novo nível
- [ ] Adicionar animação de progresso visual
- [ ] Implementar sistema de XP e pontos por questionário respondido
- [ ] Criar notificação de desbloqueio de recursos (exclusividades)
- [x] Testar fluxo completo de resposta e desbloqueio (4 testes passando)
- [ ] Adicionar indicador de "próximo nível" na página de questionários


## Requisição: Reorganizar Categorias de Questionários

- [x] Remover categoria "valores" do schema
- [x] Adicionar campo "subcategory" ao schema de questionários
- [x] Renomear categoria "valores" para "pessoal"
- [x] Criar subcategoria "Básico" dentro de "pessoal" para as 20 primeiras perguntas
- [x] Atualizar seed de dados com novas categorias e subcategorias
- [x] Atualizar APIs tRPC para filtrar por subcategoria
- [x] Atualizar interface de questionários para mostrar subcategorias (botão "Pessoal" como primeiro)
- [x] Executar testes e validar mudanças (66 testes passando 100%)


## Requisição: Reposicionar Botão de Categoria

- [x] Reposicionar botão "Pessoal" para ser o primeiro da esquerda para direita
- [x] Atualizar tipos de categoria para remover "valores"
- [x] Definir "Pessoal" como categoria padrão no estado inicial


## Requisição: Criar Subcategorias de Pessoal

- [x] Criar subcategoria "Valores" com questionário de 20 perguntas (Nível 1.2)
- [x] Criar subcategoria "Estilo de Vida" com questionário de 20 perguntas (Nível 1.3)
- [x] Criar subcategoria "Hábitos" com questionário de 20 perguntas (Nível 1.4)
- [x] Atualizar seed de dados com as 3 subcategorias (60 perguntas totais)
- [x] Testar fluxo de questionários com as novas subcategorias (66 testes passando 100%)


## Requisição: Corrigir Pergunta de Data de Nascimento

- [x] Modificar pergunta de data de nascimento para aceitar entrada de dia/mês/ano
- [x] Atualizar tipo de pergunta no banco de dados (adicionado tipo "date")
- [x] Criar componente de entrada de data com 3 campos separados
- [x] Validar data inserida
- [x] Testar fluxo de resposta (66 testes passando 100%)


## Requisição: Adicionar Botão Voltar na Página de Questionários

- [x] Adicionar botão de voltar/cancelar no topo da página de Questionários
- [x] Botão deve retornar ao Feed
- [x] Testar navegação (66 testes passando 100%)


## Requisição: Modificar Pergunta de Data de Nascimento no Questionário Básico

- [x] Atualizar primeira pergunta do questionário "Básico" para tipo "date"
- [x] Remover respostas antigas de múltipla escolha
- [x] Testar fluxo de resposta com novo tipo (66 testes passando 100%)


## Requisição: Adicionar 2 Perguntas Faltantes ao Questionário Básico

- [x] Adicionar pergunta 19: Cor de Cabelo de Nascimento (Preto, Castanho, Loiro, Ruivo)
- [x] Adicionar pergunta 20: Tipo de Cabelo Atual (Liso, Ondulado, Cacheado, Crespo)
- [x] Testar fluxo com 20 perguntas completas (66 testes passando 100%)


## Requisição: Exportar Código para GitHub

- [ ] Exportar código do checkpoint e9072d9f para novo repositório GitHub
