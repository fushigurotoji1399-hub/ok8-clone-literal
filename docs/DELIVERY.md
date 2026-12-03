# Entrega e reconciliação da fase 0

## Estado

- Clone literal público publicado: `https://clone-livid-seven.vercel.app`
- Repositório: `https://github.com/fushigurotoji1399-hub/ok8-clone-literal`
- Origem observada: `https://www.07ok8.com/main/perfil?pid=466582068&fromPage=AGENCY_ONE`
- Camada do clone: `LITERAL` + `RECONSTRUÍDO` (sem `FIXTURE` de conteúdo)
- Repositório público: confirmado com visibilidade `PUBLIC`

## Prova técnica

- HTTP `200` público em `/`, `/main/inicio/`, `/perfil/`, `/saque/` e `/promo/`.
- 63 imagens carregadas, 0 quebradas, 0 erros de página no deploy.
- Coluna central medida em 486px, igual ao alvo.
- Diferença média de imagem no ar: 9,12 (desktop 1440x1000).
- `npm run verify`: `missing=[]`, `ok=true`.
- Smoke de produção: 6/6 casos verdes, HTTP `200`, 0 erro de página, 0 recurso com falha e 0
  imagem quebrada.
- Alias de produção validado byte a byte contra o `index.html` local por SHA-256.
- Workflow público verde no GitHub Actions (commit `325ea132983e79c0fddef7eb400138a1450d752a`):
  `https://github.com/fushigurotoji1399-hub/ok8-clone-literal/actions/runs/47115059664`
  — 6/6 casos `ok=true`, artefato `smoke-publico` anexado.

## Escopo

Este lote entrega a **fidelidade estrutural** da entrada pública. O alvo é uma
aplicação Ionic com shadow DOM perdido na serialização; a reconstrução força a
geometria medida para manter o layout. Perímetro autenticado e jogos reais
seguem como `NÃO MEDIDO`.

## Modelagem posterior

Depois da aprovação do clone:

1. aplicar a identidade da nova marca sobre a estrutura validada;
2. ligar autenticação e carteira;
3. integrar PSP PIX por adaptador isolado, com webhook idempotente e ledger.

## Documentos base

- [Spec da plataforma](SPEC.md)
- [Briefing da marca](BRIEFING-MARCA.md)
- [Arquitetura de pagamentos](https://github.com/fushigurotoji1399-hub/prisma-carteira/blob/main/ARQUITETURA-PAGAMENTOS.md)
- [Relatório defensivo](https://github.com/fushigurotoji1399-hub/prisma-carteira/blob/main/RELATORIO-DEFESA.md)
- [Dossiê de engenharia reversa](https://github.com/fushigurotoji1399-hub/prisma-carteira/blob/main/DOSSIER-RE.md)
