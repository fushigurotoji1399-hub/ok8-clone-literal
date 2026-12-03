# Escopo do clone literal 07OK8

## Objetivo

Reproduzir localmente a entrada pública observada em
`https://www.07ok8.com/main/perfil?pid=466582068&fromPage=AGENCY_ONE`,
preservando DOM renderizado, estilos, ativos e estados visuais. A nova marca e
os pagamentos serão modelados em uma camada posterior.

## Camadas

- `LITERAL`: respostas, DOM, ativos e capturas obtidos diretamente do alvo.
- `RECONSTRUÍDO`: transformações locais para remover dependência da origem.
- `FIXTURE`: apenas dados que não puderam ser observados.
- `NÃO MEDIDO`: perímetro autenticado sem sessão comprovada.

## Hosts e métodos

- Origem: `www.07ok8.com`.
- CDNs explicitamente referenciados pelo alvo, somente para leitura e download.
- Métodos: `GET` e `HEAD`; nenhuma mutação no alvo.
- Concorrência máxima de captura: 6.

## Critérios de parada

- Duas amostras da entrada com mesmo perímetro visual.
- Sonda negativa para distinguir rota real de fallback SPA.
- DOM, rede, armazenamento, cabeçalhos e capturas preservados em `raw/`.
- Clone visual comparado em `1440x1000` e `390x844`.
- Nenhuma referência local ausente no build.

## Fora deste lote

- Jogos reais e provedores externos.
- Login e carteira autenticada, salvo se houver sessão autorizada disponível.
- Integração PSP real.
