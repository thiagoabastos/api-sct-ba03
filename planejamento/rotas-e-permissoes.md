# Arquitetura de Endpoints REST e Permissões (RBAC) - SCT-BA03 API

Este documento define a especificação completa da **API REST Backend (NestJS)** e da matriz de controle de acesso baseado em funções e permissões (**RBAC**) para o sistema **SCT-BA03** (Sistema de Caravanas e Transporte).

> [!NOTE]
> Este projeto consiste **exclusivamente na API REST Backend**. Todos os endpoints são prefixados com `/api`, utilizam formato JSON para intercâmbio de dados e implementam autenticação stateless via tokens JWT com controle granular por `@Permissao(...)`.

---

## 1. Visão Geral dos Perfis de Usuário (Roles)

O sistema opera com **4 funções / perfis de usuário**, cada um delimitando o escopo de atuação e as permissões de acesso:

```mermaid
graph TD
    Client([Cliente HTTP / Mobile / Web]) --> Auth[POST /api/auth/login]
    Auth --> Token[JWT Token com Roles e Permissões]

    Token --> Admin[1. Admin]
    Token --> SctCircuito[2. SCT Circuito]
    Token --> SctCongregacao[3. SCT Congregação]
    Token --> Capitao[4. Capitão]

    Admin --> ScopeAdmin["Escopo Global (Configurações Gerais, Auditórios, Eventos Mestres, Usuários e RBAC)"]
    SctCircuito --> ScopeCircuito["Escopo Circuito (Eventos do Ano, Empresas, Congregações e Relatórios Consolidados)"]
    SctCongregacao --> ScopeCongregacao["Escopo Congregação (Passageiros, Pagamentos, Alocação em Ônibus, Capitães Locais)"]
    Capitao --> ScopeCapitao["Escopo Operacional de Viagem (Checklist de Embarque e Ficha de Qualidade)"]
```

### 1.1 Definição dos Perfis

| Código / ID | Nome do Perfil | Escopo de Dados | Responsabilidade no Sistema |
| :--- | :--- | :--- | :--- |
| **ROLE_ADMIN** | `Admin` | Global (Todo o sistema) | Configurações gerais da aplicação, cadastro mestre de eventos e auditórios, gestão de tutoriais, usuários, funções e catálogo de permissões. |
| **ROLE_CIRCUITO** | `SCT circuito` | Global do Circuito | Gestão do evento anual (valores, datas limites, auditório, congregações participantes), empresas de ônibus (cálculo de 46 lugares), congregações, pontos de apanha, relatórios financeiros e estatísticas consolidadas. |
| **ROLE_CONGREGACAO** | `SCT congregação` | Restrito à própria congregação | Gestão direta dos passageiros (individual ou em família), controle de pagamentos (PIX, dinheiro, etc.), gestão dos capitães da congregação, alocação de passageiros nos ônibus e relatórios da congregação. |
| **ROLE_CAPITAO** | `Capitão` | Restrito ao(s) carro(s) atribuído(s) | Operação da viagem do ônibus: checklist de presença de embarque (ida e volta) e preenchimento da ficha de controle de qualidade do ônibus e motorista. |

---

## 2. Matriz de Permissões Granulares (RBAC)

O backend valida o acesso a cada endpoint utilizando o decorador `@Permissao('nome_permissao')` em conjunto com o `PermissaoGuard`.

| Módulo / Recurso | Chave da Permissão | Descrição | Admin | SCT Circuito | SCT Congregação | Capitão |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **Configurações Gerais** | `config_geral_ver` | Ver parâmetros do sistema (e-mail suporte, idade mínima, etc.) | ✅ | ❌ | ❌ | ❌ |
| | `config_geral_editar` | Alterar parâmetros e regras gerais | ✅ | ❌ | ❌ | ❌ |
| **Auditórios** | `auditorio_ver` | Visualizar lista e detalhes de auditórios | ✅ | ✅ | ✅ | ❌ |
| | `auditorio_criar` | Cadastrar novo auditório e fuso horário | ✅ | ❌ | ❌ | ❌ |
| | `auditorio_editar` | Editar informações de auditório | ✅ | ❌ | ❌ | ❌ |
| | `auditorio_excluir` | Remover auditório | ✅ | ❌ | ❌ | ❌ |
| **Complexos** | `complexo_ver` | Visualizar complexos | ✅ | ✅ | ❌ | ❌ |
| | `complexo_criar` | Cadastrar novo complexo | ✅ | ✅ | ❌ | ❌ |
| | `complexo_editar` | Editar informações de complexo | ✅ | ✅ | ❌ | ❌ |
| | `complexo_excluir` | Remover complexo | ✅ | ✅ | ❌ | ❌ |
| **Tipos de Eventos (Mestres)** | `evento_tipo_ver` | Visualizar tipos mestres de eventos | ✅ | ✅ | ❌ | ❌ |
| | `evento_tipo_criar` | Criar tipos mestres de eventos | ✅ | ❌ | ❌ | ❌ |
| | `evento_tipo_editar` | Editar tipos mestres de eventos | ✅ | ❌ | ❌ | ❌ |
| | `evento_tipo_excluir` | Remover tipo mestre de evento | ✅ | ❌ | ❌ | ❌ |
| **Eventos Anuais** | `evento_ver` | Visualizar eventos do ano e informativos | ✅ | ✅ | ✅ | ✅ |
| | `evento_criar` | Cadastrar/vincular evento anual e valores | ✅ | ✅ | ❌ | ❌ |
| | `evento_editar` | Atualizar dados do evento (datas, congregações, etc.) | ✅ | ✅ | ❌ | ❌ |
| | `evento_excluir` | Excluir evento anual | ✅ | ✅ | ❌ | ❌ |
| **Congregações** | `congregacao_ver` | Listar e pesquisar congregações | ✅ | ✅ | ✅ | ❌ |
| | `congregacao_criar` | Cadastrar congregações no circuito | ✅ | ✅ | ❌ | ❌ |
| | `congregacao_editar` | Editar congregação | ✅ | ✅ | ❌ | ❌ |
| | `congregacao_excluir` | Excluir congregação | ✅ | ✅ | ❌ | ❌ |
| **Pontos de Apanha** | `apanha_ver` | Listar pontos de apanha das congregações | ✅ | ✅ | ✅ | ✅ |
| | `apanha_criar` | Cadastrar pontos de apanha | ✅ | ✅ | ❌ | ❌ |
| | `apanha_editar` | Editar ponto de apanha | ✅ | ✅ | ❌ | ❌ |
| | `apanha_excluir` | Excluir ponto de apanha | ✅ | ✅ | ❌ | ❌ |
| **Empresas (Bandeiras)** | `empresa_ver` | Visualizar empresas e cotações de ônibus | ✅ | ✅ | ❌ | ❌ |
| | `empresa_criar` | Cadastrar nova empresa de ônibus | ✅ | ✅ | ❌ | ❌ |
| | `empresa_editar` | Editar dados de empresa e valores | ✅ | ✅ | ❌ | ❌ |
| | `empresa_excluir` | Excluir empresa | ✅ | ✅ | ❌ | ❌ |
| **Usuários** | `usuario_ver` | Visualizar listagem de usuários | ✅ | ✅ | ✅* | ❌ |
| | `usuario_criar` | Criar usuários | ✅ | ✅* | ✅* | ❌ |
| | `usuario_editar` | Editar usuários | ✅ | ✅* | ✅* | ❌ |
| | `usuario_excluir` | Excluir usuários | ✅ | ✅* | ✅* | ❌ |
| **Perfis e Permissões** | `tipo_usuario_ver` / `permissao_ver` | Visualizar funções e permissões | ✅ | ❌ | ❌ | ❌ |
| | `tipo_usuario_criar` / `editar` | Criar ou alterar funções e RBAC | ✅ | ❌ | ❌ | ❌ |
| | `permissao_criar` / `editar` | Gerenciar catálogo de permissões | ✅ | ❌ | ❌ | ❌ |
| **Pessoas / Passageiros** | `pessoa_ver` | Buscar e listar pessoas cadastradas | ✅ | ✅ | ✅ | ❌ |
| | `pessoa_criar` | Cadastrar nova pessoa no banco | ✅ | ✅ | ✅ | ❌ |
| | `pessoa_editar` | Atualizar dados da pessoa | ✅ | ✅ | ✅ | ❌ |
| | `pessoa_excluir` | Remover pessoa cadastrada | ✅ | ✅ | ✅ | ❌ |
| **Arranjos / Inscrições** | `arranjo_ver` | Visualizar arranjos e listas de passageiros | ✅ | ✅ | ✅ | ❌ |
| | `arranjo_criar` | Inscrever grupo/família de passageiros | ✅ | ❌ | ✅ | ❌ |
| | `arranjo_editar` | Atualizar passageiros e pagamentos do arranjo | ✅ | ❌ | ✅ | ❌ |
| | `arranjo_excluir` | Cancelar arranjo de passageiros | ✅ | ❌ | ✅ | ❌ |
| **Organização de Carros (Ônibus)** | `organizar_carro_ver` | Ver distribuição de ônibus e alocação | ✅ | ✅ | ✅ | ✅ |
| | `organizar_carro_criar` | Criar organização de carros | ✅ | ✅ | ✅ | ❌ |
| | `organizar_carro_editar` | Associar capitão, pontos e passageiros ao ônibus | ✅ | ✅ | ✅ | ❌ |
| | `organizar_carro_excluir` | Desfazer organização de carro | ✅ | ✅ | ✅ | ❌ |
| **Checklist de Embarque** | `checklist_ver` | Consultar lista de chamada por carro e dia | ✅ | ✅ | ✅ | ✅ |
| | `checklist_marcar` | Atualizar presença de ida e/ou volta | ✅ | ❌ | ✅ | ✅ |
| **Controle de Qualidade** | `controle_qualidade_ver` | Visualizar avaliações preenchidas | ✅ | ✅ | ✅ | ✅ |
| | `controle_qualidade_criar` | Preencher ficha de qualidade do ônibus | ✅ | ❌ | ❌ | ✅ |
| | `controle_qualidade_editar` | Atualizar ficha de qualidade | ✅ | ❌ | ❌ | ✅ |
| | `controle_qualidade_excluir`| Excluir ficha de qualidade | ✅ | ✅ | ❌ | ❌ |
| **Documentos** | `documento_ver` | Baixar arquivos e circulares | ✅ | ✅ | ✅ | ✅ |
| | `documento_criar` / `excluir` | Upload e gestão de arquivos | ✅ | ✅ | ❌ | ❌ |
| **Relatórios e Estatísticas** | `estatisticas_circuito_ver` | Ver totais consolidados de todo o circuito | ✅ | ✅ | ❌ | ❌ |
| | `estatisticas_congregacao_ver`| Ver totais e financeiro da congregação | ✅ | ✅ | ✅ | ❌ |
| **Tutoriais & Suporte** | `tutorial_ver` | Acessar vídeos e manuais de ajuda | ✅ | ✅ | ✅ | ✅ |
| | `tutorial_gerenciar` | Cadastrar/editar tutoriais | ✅ | ❌ | ❌ | ❌ |
| | `suporte_enviar` | Enviar mensagens e relatar erros | ✅ | ✅ | ✅ | ✅ |

---

## 3. Especificação Completa dos Endpoints REST por Módulo

### 3.1 Módulo de Autenticação (`/api/auth`)
*Rotas públicas de login e geração de senha temporária.*

| Método | Endpoint | Permissão | Body / Parâmetros | Resposta de Sucesso | Descrição / Regra |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/enviar-senha-email` | `@Public()` | `{ "email": string }` | `{ "message": string }` (HTTP 200) | Gera senha numérica aleatória de 6 dígitos, salva hash bcrypt, data `senhaCreate` e envia e-mail com 15 min de validade. Anti-enumeration: sempre retorna sucesso. |
| `POST` | `/api/auth/login` | `@Public()` | `{ "email": string, "senha": string }` | `{ "access_token": string, "expiresIn": string, "usuario": object, "permissoes": string[] }` (HTTP 201) | Autentica o usuário, valida se a senha possui menos de 15 minutos e emite token JWT com permissões. |
| `GET` | `/api/auth/me` | Autenticado | — | `{ "usuario": object, "permissoes": string[] }` (HTTP 200) | Retorna os dados do usuário autenticado a partir do token JWT. |

---

### 3.2 Módulo de Configurações Gerais (`/api/configuracoes-gerais`)
*Administração de parâmetros globais do sistema.*

| Método | Endpoint | Permissão | Body / Parâmetros | Resposta de Sucesso | Descrição |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/configuracoes-gerais` | `config_geral_ver` | — | `{ "emailAdmin": string, "idadeMinimaCobranca": number }` | Retorna configurações do sistema (e-mail de suporte e idade mínima de isenção). |
| `PATCH`| `/api/configuracoes-gerais` | `config_geral_editar` | `{ "emailAdmin"?: string, "idadeMinimaCobranca"?: number }` | `{ "emailAdmin": string, "idadeMinimaCobranca": number }` | Atualiza parâmetros globais do sistema. |

---

### 3.3 Módulo de Auditórios (`/api/auditorios`)
*Locais de realização dos eventos com ajuste de fuso horário.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/auditorios` | `auditorio_ver` | `?nome=string` | Lista auditórios cadastrados. |
| `GET` | `/api/auditorios/:id` | `auditorio_ver` | — | Detalhes do auditório. |
| `POST` | `/api/auditorios` | `auditorio_criar` | `{ "nome": string, "fusoHorario": string }` | Cadastra novo auditório (ex: `fusoHorario: '-01:00'`). |
| `PATCH`| `/api/auditorios/:id` | `auditorio_editar` | `{ "nome"?: string, "fusoHorario"?: string }` | Atualiza dados do auditório. |
| `DELETE`| `/api/auditorios/:id` | `auditorio_excluir`| — | Exclui auditório (HTTP 204). |

---

### 3.3.1 Módulo de Complexos (`/api/complexos`)
*Gestão de complexos.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/complexos` | `complexo_ver` | `?nome=string&page=number&limit=number` | Lista complexos cadastrados. |
| `GET` | `/api/complexos/:id` | `complexo_ver` | — | Detalhes do complexo. |
| `POST` | `/api/complexos` | `complexo_criar` | `{ "nome": string }` | Cadastra novo complexo. |
| `PATCH`| `/api/complexos/:id` | `complexo_editar` | `{ "nome"?: string }` | Atualiza dados do complexo. |
| `DELETE`| `/api/complexos/:id` | `complexo_excluir`| — | Exclui complexo (HTTP 204). |

---

### 3.4 Módulo de Tipos Mestres de Eventos (`/api/eventos-tipos`)
*Catálogo mestre dos 4 eventos anuais.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/eventos-tipos` | `evento_tipo_ver` | — | Lista tipos mestres (Betel, Superintendente, Congresso, Visitante). |
| `POST` | `/api/eventos-tipos` | `evento_tipo_criar` | `{ "nome": string, "tipo": "assembleia" \| "congresso", "horario": string }` | Cria tipo mestre de evento. |
| `PATCH`| `/api/eventos-tipos/:id` | `evento_tipo_editar` | DTO parcial | Atualiza tipo mestre. |
| `DELETE`| `/api/eventos-tipos/:id` | `evento_tipo_excluir`| — | Exclui tipo mestre (HTTP 204). |

---

### 3.5 Módulo de Eventos Anuais (`/api/eventos`)
*Eventos programados para cada ano de serviço.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/eventos` | `evento_ver` | `?ano=string&tipoId=number` | Lista eventos anuais cadastrados. |
| `GET` | `/api/eventos/corrente` | `evento_ver` | — | Retorna o evento mais próximo/ativo no ano. |
| `GET` | `/api/eventos/:id` | `evento_ver` | — | Detalhes completos do evento (auditório, valores, prazos, congregações). |
| `POST` | `/api/eventos` | `evento_criar` | `{ "eventoTipoId": number, "auditorioId"?: number, "ano": string, "valor"?: number, "dataEvento"?: string, "dataLimiteNome"?: string, "dataLimitePagamento"?: string, "dataLimiteDeposito"?: string, "horarioSaidaOnibus"?: string, "congregaçõesIds"?: number[] }` | Cadastra evento do ano e vincula congregações participantes. |
| `PATCH`| `/api/eventos/:id` | `evento_editar` | DTO parcial | Atualiza datas, valores ou congregações participantes. |
| `DELETE`| `/api/eventos/:id` | `evento_excluir` | — | Exclui evento anual. |

---

### 3.6 Módulo de Congregações e Apanhas (`/api/congregacoes` e `/api/apanhas`)
*Gestão de congregações e locais de embarque de passageiros.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/congregacoes` | `congregacao_ver` | `?nome=string&complexoId=number&page=number&limit=number` | Lista congregações cadastradas. |
| `GET` | `/api/congregacoes/:id` | `congregacao_ver` | — | Detalhes da congregação com lista de pontos de apanha e complexo. |
| `POST` | `/api/congregacoes` | `congregacao_criar` | `{ "nome": string, "complexoId"?: number }` | Cadastra nova congregação. |
| `PATCH`| `/api/congregacoes/:id` | `congregacao_editar`| `{ "nome"?: string, "complexoId"?: number }` | Atualiza dados da congregação. |
| `DELETE`| `/api/congregacoes/:id` | `congregacao_excluir`| — | Exclui congregação. |
| `GET` | `/api/congregacoes/:id/apanhas` | `apanha_ver` | — | Lista locais de apanha vinculados à congregação. |
| `POST` | `/api/apanhas` | `apanha_criar` | `{ "local": string, "congregacaoId": number }` | Cadastra local de apanha. |
| `PATCH`| `/api/apanhas/:id` | `apanha_editar` | `{ "local": string }` | Atualiza local de apanha. |
| `DELETE`| `/api/apanhas/:id` | `apanha_excluir` | — | Exclui ponto de apanha. |

---

### 3.7 Módulo de Empresas de Ônibus (`/api/empresas`)
*Empresas de transporte contratadas (Bandeiras).*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/empresas` | `empresa_ver` | `?nome=string` | Lista empresas com valores de ônibus e passagem. |
| `GET` | `/api/empresas/:id` | `empresa_ver` | — | Detalhes da empresa. |
| `POST` | `/api/empresas` | `empresa_criar` | `{ "nome": string, "telefone": string, "email"?: string, "valorOnibus"?: number, "valorPassagem"?: number, "transferenciaBancaria"?: string }` | Cadastra empresa. Se `valorPassagem` não for informado, o backend calcula automaticamente `valorOnibus / 46`. |
| `PATCH`| `/api/empresas/:id` | `empresa_editar` | DTO parcial | Atualiza cotação ou dados de contato da empresa. |
| `DELETE`| `/api/empresas/:id` | `empresa_excluir` | — | Exclui empresa. |

---

### 3.8 Módulo de Usuários e RBAC (`/api/usuarios`, `/api/tipos-usuarios`, `/api/permissoes`)
*Gerenciamento de usuários e matriz de permissões.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição / Escopo |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/usuarios` | `usuario_ver` | `?congregacaoId=number&tipoId=number` | Lista usuários. Usuários com escopo de congregação visualizam apenas da sua congregação. |
| `GET` | `/api/usuarios/:id` | `usuario_ver` | — | Detalhes do usuário. |
| `POST` | `/api/usuarios` | `usuario_criar` | `{ "nome": string, "email": string, "celular"?: string, "congregacaoId": number, "tipoUsuarioId": number }` | Cria usuário. SCT congregação só pode criar Capitães na sua congregação. |
| `PATCH`| `/api/usuarios/:id` | `usuario_editar` | DTO parcial | Atualiza dados do usuário. |
| `DELETE`| `/api/usuarios/:id` | `usuario_excluir` | — | Exclui usuário. |
| `GET` | `/api/tipos-usuarios` | `tipo_usuario_ver` | — | Lista as funções do sistema e suas permissões associadas. |
| `POST` | `/api/tipos-usuarios` | `tipo_usuario_criar` | `{ "nome": string, "descricao"?: string, "permissoesIds": number[] }` | Cria tipo de usuário com permissões. |
| `PATCH`| `/api/tipos-usuarios/:id` | `tipo_usuario_editar`| `{ "nome"?: string, "descricao"?: string, "permissoesIds"?: number[] }` | Atualiza tipo de usuário e seus vínculos RBAC. |
| `GET` | `/api/permissoes` | `permissao_ver` | — | Lista o catálogo de permissões cadastradas no sistema. |

---

### 3.9 Módulo de Pessoas (`/api/pessoas`)
*Catálogo de pessoas associadas a cada congregação.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/pessoas` | `pessoa_ver` | `?nome=string&congregacaoId=number` | Busca automática de pessoas para autocomplete no cadastro de passageiros. Filtro automático por congregação. |
| `POST` | `/api/pessoas` | `pessoa_criar` | `{ "nome": string, "congregacaoId": number }` | Cadastra nova pessoa. |
| `PATCH`| `/api/pessoas/:id` | `pessoa_editar` | `{ "nome": string }` | Atualiza nome da pessoa. |
| `DELETE`| `/api/pessoas/:id` | `pessoa_excluir` | — | Exclui cadastro da pessoa. |

---

### 3.10 Módulo de Arranjos e Pagamentos (`/api/arranjos`, `/api/nomes-arranjo`, `/api/pagamentos-arranjo`)
*Inscrições de grupos familiares, controle de presença por dia e pagamentos.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/arranjos` | `arranjo_ver` | `?eventoId=number&congregacaoId=number&status=pendente\|pago` | Lista arranjos com nomes e pagamentos. |
| `GET` | `/api/arranjos/:id` | `arranjo_ver` | — | Detalhes do arranjo de um grupo familiar. |
| `POST` | `/api/arranjos` | `arranjo_criar` | `{ "eventoId": number, "congregacaoId": number, "status"?: "pendente"\|"pago", "observacoes"?: string, "nomes": [...], "pagamentos": [...] }` | Cria arranjo completo com pessoas e pagamentos parciais/totais em transação atômica. |
| `PATCH`| `/api/arranjos/:id` | `arranjo_editar` | `{ "status"?: "pendente"\|"pago", "dataPago"?: string, "observacoes"?: string }` | Atualiza status e observações do arranjo. |
| `DELETE`| `/api/arranjos/:id` | `arranjo_excluir` | — | Exclui o arranjo e seus registros filhos. |
| `POST` | `/api/nomes-arranjo` | `arranjo_criar` | `{ "pessoaId": number, "arranjoCongregacaoId": number, "menorIdade"?: boolean, "sexta"?: boolean, "sabado"?: boolean, "domingo"?: boolean, "carro"?: string }` | Adiciona passageiro avulso ao arranjo. |
| `PATCH`| `/api/nomes-arranjo/:id`| `arranjo_editar` | DTO parcial | Atualiza passageiro (carro alocado, dias da semana, observação). |
| `DELETE`| `/api/nomes-arranjo/:id`| `arranjo_excluir` | — | Remove passageiro do arranjo. |
| `POST` | `/api/pagamentos-arranjo` | `arranjo_editar`| `{ "arranjoCongregacaoId": number, "formaPagamentoId": number, "valor": number }` | Registra pagamento (PIX, dinheiro, etc.). |

---

### 3.11 Módulo de Organização de Carros (`/api/organizar-carros`)
*Distribuição de passageiros nos ônibus e associação de capitães.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/organizar-carros` | `organizar_carro_ver`| `?eventoId=number&congregacaoId=number` | Lista carros organizados com capitão e apanhas vinculadas. |
| `POST` | `/api/organizar-carros` | `organizar_carro_criar`| `{ "eventoId": number, "congregacaoId": number, "carro": string, "capitaoId"?: number, "dia"?: string, "apanhasIds"?: number[] }` | Cria organização do carro (ex: Carro "01"). |
| `PATCH`| `/api/organizar-carros/:id`| `organizar_carro_editar`| DTO parcial | Atualiza capitão ou locais de apanha do carro. |
| `DELETE`| `/api/organizar-carros/:id`| `organizar_carro_excluir`| — | Exclui organização do carro. |

---

### 3.12 Módulo de Checklist de Embarque (`/api/checklist`) [DEDICADO]
*Operação ágil para chamada de embarque nos dias da viagem.*

| Método | Endpoint | Permissão | Body / Parâmetros | Resposta de Sucesso | Descrição |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/checklist/:eventoId/:carro` | `checklist_ver` | `?dia=sexta\|sabado\|domingo\|todos` | `[{ "id": number, "pessoa": { "nome": string }, "menorIdade": boolean, "carro": string, "ida": boolean, "volta": boolean, "observacao": string }]` | Retorna lista de chamada de passageiros alocados no carro e dia especificados. |
| `PATCH`| `/api/checklist/marcar` | `checklist_marcar` | `{ "nomeArranjoId": number, "ida"?: boolean, "volta"?: boolean, "observacao"?: string }` | `{ "success": true, "nomeArranjo": object }` | Atualiza presença de ida e/ou volta em tempo real pelo Capitão. |

---

### 3.13 Módulo de Controle de Qualidade (`/api/controle-qualidade`)
*Ficha de inspeção e avaliação do ônibus e motorista.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/controle-qualidade` | `controle_qualidade_ver` | `?organizarCarroId=number` | Lista fichas de avaliação preenchidas. |
| `GET` | `/api/controle-qualidade/:id` | `controle_qualidade_ver` | — | Detalhes da avaliação preenchida. |
| `POST` | `/api/controle-qualidade` | `controle_qualidade_criar`| `{ "organizarCarroId": number, "empresa": string, "placa": string, "numeroOnibus": string, "motorista": string, "telefoneMotorista"?: string, "aparenciaMotorista"?: string, "educacao": string, "condicaoPneus"?: string, "limpezaCarro"?: string, "extintorIncendioDisponivel"?: string, "problemasQuantoHorario"?: string, "pontosEmbarqueProblemas"?: string, "trafegouAcostamento"?: string, "velocidadeTrafegou"?: string, "informacoesAdicionaisSugestoes"?: string }` | Preenchimento da ficha pelo Capitão. |
| `PATCH`| `/api/controle-qualidade/:id`| `controle_qualidade_editar`| DTO parcial | Atualização da ficha de qualidade. |
| `DELETE`| `/api/controle-qualidade/:id`| `controle_qualidade_excluir`| — | Exclusão de ficha de qualidade. |

---

### 3.14 Módulo de Relatórios e Estatísticas (`/api/relatorios`) [DEDICADO]
*Consolidação de métricas operacionais e financeiras.*

| Método | Endpoint | Permissão | Query Params | Resposta Estruturada | Descrição |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/relatorios/circuito/estatisticas` | `estatisticas_circuito_ver` | `?eventoId=number` | `{ "eventoId": number, "totalCircuito": number, "congregações": [{ "congregacaoId": number, "nome": string, "total": number, "sexta"?: number, "sabado"?: number, "domingo"?: number }] }` | Estatísticas consolidadas por congregação e por dia do evento. |
| `GET` | `/api/relatorios/circuito/financeiro` | `estatisticas_circuito_ver` | `?eventoId=number` | `{ "totalDevido": number, "totalPago": number, "totalRestante": number, "congregações": [{ "congregacaoId": number, "nome": string, "totalPassageiros": number, "valorTotal": number, "valorPago": number, "valorRestante": number }] }` | Relatório financeiro com depósitos devidos por cada congregação ao circuito. |
| `GET` | `/api/relatorios/congregacao/estatisticas` | `estatisticas_congregacao_ver` | `?eventoId=number&congregacaoId=number` | `{ "congregacaoId": number, "totalPessoas": number, "totalPagos": number, "totalPendentes": number, "porDia": { "sexta": number, "sabado": number, "domingo": number } }` | Estatísticas locais da congregação. |
| `GET` | `/api/relatorios/congregacao/financeiro` | `estatisticas_congregacao_ver` | `?eventoId=number&congregacaoId=number` | `{ "valorPassagem": number, "totalDevido": number, "totalPago": number, "totalRestante": number, "porFormaPagamento": { "PIX": number, "Dinheiro": number, ... } }` | Resumo financeiro local e arrecadação por método de pagamento. |

---

### 3.15 Módulo de Documentos, Tutoriais e Suporte (`/api/documentos`, `/api/tutoriais`, `/api/suporte`)
*Arquivos, materiais de apoio e suporte.*

| Método | Endpoint | Permissão | Body / Parâmetros | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/documentos` | `documento_ver` | — | Lista documentos e anexos disponíveis para download. |
| `POST` | `/api/documentos` | `documento_criar` | `{ "nome": string, "url": string }` | Cadastra novo arquivo para download. |
| `DELETE`| `/api/documentos/:id` | `documento_excluir` | — | Exclui arquivo. |
| `GET` | `/api/tutoriais` | `tutorial_ver` | `?tipoUsuarioId=number` | Lista tutoriais filtrados para a função do usuário. |
| `POST` | `/api/tutoriais` | `tutorial_gerenciar`| `{ "titulo": string, "tipoUsuarioId"?: number, "texto"?: string, "video"?: string }` | Cadastra tutorial. |
| `POST` | `/api/suporte/sugestao` | `suporte_enviar` | `{ "mensagem": string, "imagemUrl"?: string }` | Envia mensagem com relato de bug ou sugestão de melhoria ao desenvolvedor. |

---

## 4. Regras de Isolamento Multitenancy & Escopo de Dados

1. **Injeção Automática de Contexto de Congregação:**
   - Usuários do perfil `SCT congregação` e `Capitão` possuem obrigatoriamente `usuario.congregacaoId` registrado no token JWT.
   - Os services de banco de dados (`PrismaService`) filtram consultas e escritas aplicando automaticamente `where: { congregacaoId: user.congregacaoId }`.
   - Se um usuário tentar passar um `congregacaoId` diferente na query string ou body, o sistema sobrescreve ou rejeita a operação com erro `403 Forbidden`.
   - Usuários `Admin` e `SCT circuito` têm visibilidade transversal sobre todas as congregações.

2. **Fluxo de Segurança do Código de 6 Dígitos:**
   - O código aleatório de 6 dígitos gerado via `crypto.randomInt(100000, 1000000)` é armazenado em hash bcrypt.
   - O campo `senhaCreate` registra o timestamp de emissão.
   - Se a autenticação no endpoint `/api/auth/login` ocorrer após 15 minutos (`diferenca > 15 * 60 * 1000 ms`), a requisição é rejeitada com erro `401 Unauthorized`.
