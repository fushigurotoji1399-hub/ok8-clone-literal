# Clone literal 07OK8

Reproducao estatica da entrada publica observada em
`https://www.07ok8.com/main/perfil?pid=466582068&fromPage=AGENCY_ONE`.

## Camadas

- `LITERAL`: respostas, DOM e ativos obtidos do alvo.
- `RECONSTRUIDO`: transformacoes locais para remover a dependencia da origem.

## Build

```powershell
npm run build
npm run verify
```

O resultado fica em `site/`. A Vercel usa `buildCommand` e `outputDirectory`
definidos em `vercel.json`.
