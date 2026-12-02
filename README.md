# Kbalejo · Orçamento online

App web instalável (PWA) que calcula o orçamento de móveis planejados sem o Promob,
gera módulos a partir da planta, mostra a vista 3D e gera o descritivo técnico em PDF.

## Publicação (Vercel)
1. Importe este repositório no Vercel (Add New › Project). Não precisa configurar build.
2. Em Settings › Environment Variables, crie:
   - `ANTHROPIC_API_KEY` = sua chave da API da Anthropic (obrigatória para ler planta e imagem)
   - `CODIGO_ACESSO` = uma senha simples para a equipe (opcional, recomendado)
   - `MODELO` = modelo do Claude (opcional; padrão `claude-sonnet-5-5`)
3. Faça um novo deploy. Cada atualização no GitHub publica sozinha.

## Arquivos
- `index.html` – o app (motor, tabela de preços embutida, 3D, PDF)
- `api/ler.js` – leitura por IA; a chave nunca vai para o navegador
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – instalação como app
