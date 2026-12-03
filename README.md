# Clone literal 07OK8

Reprodução pública da entrada observada em
`https://www.07ok8.com/main/perfil?pid=466582068&fromPage=AGENCY_ONE`.

Esta é a fase de fidelidade visual e estrutural. O clone preserva a composição da
origem para servir de base à modelagem da marca própria, sem manter dependência
dos servidores do alvo.

## Links públicos

- Clone: https://clone-livid-seven.vercel.app
- Repositório: https://github.com/fushigurotoji1399-hub/ok8-clone-literal
- Plataforma executável: https://prisma-carteira.vercel.app
- Spec: [docs/SPEC.md](docs/SPEC.md)
- Briefing da marca: [docs/BRIEFING-MARCA.md](docs/BRIEFING-MARCA.md)
- Entrega e reconciliação: [docs/DELIVERY.md](docs/DELIVERY.md)

## Camadas

- `LITERAL`: respostas, DOM e ativos obtidos do alvo.
- `RECONSTRUÍDO`: transformações locais para remover a dependência da origem.

O conteúdo autenticado e os jogos reais ainda são `NÃO MEDIDOS`.

## Build

```powershell
npm ci
npm run build
npm run verify
```

O resultado fica em `site/`. A Vercel usa `buildCommand` e `outputDirectory`
definidos em `vercel.json`.

## Documentação

- [Entrega e reconciliação](docs/DELIVERY.md)
- [Spec da plataforma](docs/SPEC.md)
- [Briefing da marca](docs/BRIEFING-MARCA.md)
- [Arquitetura de pagamentos](https://github.com/fushigurotoji1399-hub/prisma-carteira/blob/main/ARQUITETURA-PAGAMENTOS.md)
- [Relatório defensivo](https://github.com/fushigurotoji1399-hub/prisma-carteira/blob/main/RELATORIO-DEFESA.md)
- [Dossiê de engenharia reversa](https://github.com/fushigurotoji1399-hub/prisma-carteira/blob/main/DOSSIER-RE.md)
