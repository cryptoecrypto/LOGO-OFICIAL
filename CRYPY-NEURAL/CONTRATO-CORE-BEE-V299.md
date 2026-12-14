# CRYPY NEURAL NETWORK — contrato de integração CORE-BEE V299

Origem verificada: CORE-BEE.html (13 abelhas e 23 motores por núcleo).
Esta integração não altera nem substitui o HTML, o relógio, os enxames, os menus ou o login.

## Contrato de mensagem (versão 1)

Endpoint proposto: `/api/neural/v1/events` no backend BABY; NÃO foi confirmado como existente.
Transporte: HTTPS POST autenticado, fila limitada e reenvio com backoff. WebSocket pode ser adicionado somente após autenticação e testes.

Mensagem mínima:
```json
{
  "schema": "crypy.neural.event.v1",
  "source": "CORE-BEE",
  "instance_id": "uuid-de-sessao",
  "event_id": "uuid-unico",
  "timestamp": "2026-12-14T00:00:00Z",
  "core": "BABY",
  "motor": "sincronizacao",
  "kind": "motor.status",
  "metrics": {"calls": 1, "health": 1}
}
```

Regras: não enviar conteúdo bruto do DOM, dados de login, cookies, tokens ou credenciais; métricas e estados somente. Cada evento <= 4 KB; taxa padrão <= 1 evento/segundo por página; limite de fila <= 100; eventos repetidos idempotentes pelo event_id. Falha de rede não pode travar o desenho, o mouse ou a página.

## Etapas para ativar
1. Inventariar e testar o backend Railway BABY e sua autenticação/CORS; criar rota somente após checar dependências.
2. Implementar autorização, validação de esquema, limites de tamanho/taxa, persistência e recebimento seguro; LUCY observa sem controlar a renderização.
3. Instalar cliente desacoplado em CORE-BEE, com opção de desligar, sem alterar os 299 motores.
4. Validar fluxos entre duas sessões/dispositivos, reconexão, falhas e métricas de armazenamento.
5. Só então replicar a interface nos demais repositórios mediante verificações individuais.

**Estado:** contrato preparado; sincronização cloud ainda não está ligada. Documentado não significa implementado, testado ou operacional.
