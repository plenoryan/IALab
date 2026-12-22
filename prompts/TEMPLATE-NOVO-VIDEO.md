# Template de Prompt — Novo Vídeo (`editorial-3d`)

Use este modelo para acionar a Skill `editorial-3d` em novos temas (IA, hardware, produto, arquitetura, dados):

```text
Usando a Skill editorial-3d, crie um novo vídeo em `<nome-do-projeto>/`:

- Tema / produto: <ex.: fones de ouvido com cancelamento ativo e IA>
- Marca: <NOME>
- Paleta (cores.json): primaria=<#HEX>, secundaria=<#HEX>, destaque=<#HEX>, fundo=<#HEX>
- Duração: 30 s @ 60 fps (1800 quadros)
- História em 3 atos:
  - Começo (0–5 s): <gancho visual e abertura com logo SVG>
  - Meio (5–25 s): <cenas centrais e o que se transforma no quê>
  - Fim (25–30 s): <fechamento e assinatura>
- Referências extras em `referencias/`: <links ou notas>

Passos esperados:
1. Gerar pasta via `node .agents/skills/editorial-3d/scripts/novo-projeto.mjs <nome-do-projeto> "<#HEX>"`
2. Atualizar `cena/marca.svg`, `cores.json` e `cena/dados.js`
3. Compilar `estudio.html` (`node compilar.mjs`) e gerar áudio (`python3 audio.py`)
4. Renderizar rascunho curto, inspecionar quadros com `ffmpeg` e corrigir qualquer sobreposição
5. Exportar MP4 final em 60 fps com `exposicao(q)` ativo e validar com `ffprobe`
6. Registrar novos aprendizados técnicos de volta na Skill `editorial-3d`
```
