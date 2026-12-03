# CRYPY NVIDIA — integração por repositório

Esta pasta registra o contrato de integração NVIDIA da Colmeia. A autoridade técnica e os diagnósticos locais ficam no repositório **HD-MATRIZ**.

## Regra de execução
Drivers são instalados no sistema operacional do host, nunca no GitHub Pages ou no navegador. CUDA, TensorRT, cuDNN, OptiX e demais componentes só são usados quando GPU, sistema, driver, toolkit e workload forem compatíveis.

## Estado
Contrato de integração preparado em branch de proposta. Não representa instalação, detecção de GPU, ativação de motor, sincronização automática ou homologação.

## Fonte central
https://github.com/cryptoecrypto/HD-MATRIZ/tree/main/CRYPY-NVIDIA

## Segurança
Não copiar drivers, DLLs, SDKs proprietários, tokens, credenciais ou arquivos .env para este repositório. Preservar os fallbacks próprios do módulo.

## Função deste repositório
Manter apenas a referência de governança à arquitetura NVIDIA, sem adicionar runtime ou dependência gráfica à biblioteca de marcas.
