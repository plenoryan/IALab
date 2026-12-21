---
name: cartao-labs
description: Exibe o filme Cartão LABS (Rasante) e cria versões editáveis da animação 3D do cartão, do pagamento simulado, do voo e do globo. Use quando pedirem este exemplo ou uma variação dele.
---

# Cartão LABS

## Assistir

Ao receber só a chamada da skill, mesmo sem texto, ou um pedido para assistir, entregue imediatamente o arquivo local `assets/LABS-Rasante.mp4` como vídeo na própria resposta. Comece pelo vídeo. Use a pasta deste SKILL.md para localizar os arquivos, mesmo quando a conversa estiver em outro projeto.

Em clientes com mídia local, use `![Cartão LABS](<caminho absoluto do MP4>)` com o caminho real resolvido. Em clientes com anexos, anexe o MP4. Se o cliente não exibir mídia embutida, deixe o próprio MP4 acessível por link ou anexo. Não mostre o exemplo literal nem abra aplicativos para exibir o filme. Encerre a apresentação sem perguntas.

O MP4 já inclui os 33 segundos de animação e efeitos. Para assistir basta esse arquivo. Se o arquivo faltar, sinalize que a instalação está incompleta. O player local `assets/assistir.html` usa o mesmo MP4.

## Criar uma variação

Quando o pedido já especifica uma edição, execute-a diretamente. Preserve os arquivos da skill. Use somente os materiais deste pacote e o que a pessoa fornecer para a variação atual. O pagamento e as fachadas são cenográficos.

1. Para criar uma primeira cópia com Node.js, use `node "<pasta da skill>/scripts/labs.mjs" criar "meu-cartao"` no projeto de destino. Escolha outro nome disponível se a pasta já existir. Para colorir o cartão central, acrescente uma cor hexadecimal entre aspas, como `"#ff613d"`. O comando escreve a cena, o editor local e o código de exportação na nova pasta.
2. Abra o arquivo `estudio.html` da cópia para a prévia interativa. Para mudar a composição, edite os módulos em `cena/` da cópia e execute `node compilar.mjs` dentro dela. Os controles e os comandos de exportação estão em [Edição](assets/EDICAO.md).
3. Se o pedido for um vídeo, verifique as dependências de render local, teste primeiro os quadros afetados e exporte a faixa pedida. Confira o resultado, o sincronismo e os limites de quadro. Entregue a nova mídia e a cópia editável. Se o render estiver indisponível, entregue os arquivos produzidos e identifique o que falta.

Para perguntas sobre um efeito, vá ao trecho e módulo correspondentes. Descreva apenas o que pode ser observado no filme ou verificado no código. Não busque contas, outros projetos ou conversas para completar o exemplo.
