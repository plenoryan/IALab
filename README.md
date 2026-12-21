# Cartão LABS

[![Cartões LABS em leque](.agents/skills/cartao-labs/assets/capa.jpg)](https://raw.githubusercontent.com/99phx/cartao-labs/main/.agents/skills/cartao-labs/assets/LABS-Rasante.mp4)

[Assistir ao filme](https://raw.githubusercontent.com/99phx/cartao-labs/main/.agents/skills/cartao-labs/assets/LABS-Rasante.mp4) · [Baixar o estúdio 3D](https://github.com/99phx/cartao-labs/releases/download/v1.0.0/Estudio-LABS.html) · [Baixar a skill](https://github.com/99phx/cartao-labs/releases/download/v1.0.0/cartao-labs.zip) · [Projeto completo](https://github.com/99phx/cartao-labs/archive/refs/heads/main.zip)

O filme **Rasante** acompanha uma transferência de São Paulo a Lisboa. Em 33 segundos, a câmera passa do metal do cartão para a tela do celular e acompanha a seta entre os prédios até o globo. O MP4 tem 1920 × 1080, 60 fps e efeitos sonoros.

## Teste uma cor

Baixe o estúdio e abra o HTML no navegador com WebGL 2. Escolha **Leque**, toque em uma das cores e arraste **Mistura**. Veja a luz mudar de posição ao avançar no tempo. **Original** recupera o acabamento do filme. Em **Voo** você pode acompanhar a câmera quadro a quadro. A prévia 3D funciona localmente, sem áudio.

## Use no chat

Abra a pasta do projeto completo no Codex. A skill fica em [`.agents/skills/cartao-labs`](.agents/skills/cartao-labs/). Envie a chamada abaixo sozinha para receber o filme.

```text
$cartao-labs
```

Se o cliente não mostrar o player no chat, abra o MP4 ou o arquivo `Assistir.html` do projeto extraído. Para instalar a skill em outro projeto, extraia o ZIP da skill e coloque a pasta `cartao-labs` em `.agents/skills/` desse projeto. Consulte o [guia de skills](https://learn.chatgpt.com/docs/build-skills) para os modos de ativação.

## Crie sua versão

Experimente pedir no chat “Crie uma cópia com o cartão central coral e mostre o leque”. Para fazer o mesmo pelo terminal com Node.js 20 ou mais recente, execute na raiz do projeto.

```sh
node .agents/skills/cartao-labs/scripts/labs.mjs criar meu-cartao "#ff613d"
```

Abra `meu-cartao/estudio.html`. Na nova pasta, você pode editar a paleta, a iluminação e a câmera, recompilar o HTML e exportar um vídeo. Veja o [mapa das oito cenas e as instruções de exportação](.agents/skills/cartao-labs/assets/EDICAO.md). A exportação MP4 usa Playwright, Chrome e FFmpeg.

A transferência é uma simulação. [Créditos do projeto](.agents/skills/cartao-labs/assets/CREDITOS.md).
