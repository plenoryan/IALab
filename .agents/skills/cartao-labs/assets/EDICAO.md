# Edição do Cartão LABS

O filme dura 33 segundos a 60 quadros por segundo. O primeiro quadro é 0 e o último é 1979. É uma cena 3D com animação de câmera, interface desenhada e pagamento fictício.

## Primeira experiência

Na cópia criada pela skill, abra `estudio.html` em um navegador com WebGL 2. Em **Leque**, escolha Coral. Arraste **Mistura** e observe como o reflexo percorre o metal. Clique em **Original** para comparar. **Baixar quadro** salva a imagem visível. A prévia 3D é silenciosa. O MP4 inclui os efeitos.

**Salvar cores** baixa um arquivo JSON. Para aplicar o acabamento na próxima exportação, coloque o arquivo no lugar de `cores.json` na sua cópia, junto de `compilar.mjs`. A cor deve ter seis dígitos hexadecimais. A intensidade varia de 0 a 1. O controle afeta a malha do cartão central. O cartão dentro do aplicativo é um desenho separado em `cena/interface.js`.

## Mapa do filme

| Tempo aproximado | O que muda | Onde editar na cópia |
|---|---|---|
| 0–5,7 s | A luz percorre a superfície, a pilha abre e a frente do cartão se dissolve. | `cena/produto.js` e `cena/cor.js` |
| 5,7–9,1 s | A tela do celular recebe o cartão. | `cena/interface.js` e `cena/iphone.js` |
| 9,1–16,4 s | A ponta do cursor acompanha os toques. | `cena/telas.js`, `cena/cursor.js` e `cena/pagamento.js` |
| 16,4–22,5 s | O cursor atravessa as fachadas. | `cena/voo.js`, `cena/noturna.js`, `cena/casco.js` |
| 22,5–26,1 s | A rota toca Lisboa e o globo se desfaz. | `cena/atlantico.js` e `cena/impacto.js` |
| 26,1–33 s | Chegam o aviso e a assinatura. | `cena/pagamento.js`, `cena/produto.js` e `cena/LABS.svg` |

Em `voo.js`, a tabela `eixo` liga o instante, a posição X, a altura, o avanço e a rotação da seta. Para estudar uma curva, altere só a altura em uma linha intermediária, compile e compare os quadros vizinhos. A cena usa o relógio de `velocidade.js`. Alterá-lo também pode deslocar os efeitos.

## Compilar e exportar

Dentro da pasta criada, execute `node compilar.mjs` depois de editar um módulo ou a paleta. O comando recompila apenas `estudio.html`. A prévia usa o código e as texturas locais, sem servidor. A geração do HTML requer Node.js 20 ou posterior.

Para exportar MP4, use Chrome com WebGL 2, FFmpeg com H.264 e o pacote Playwright do Node instalado na cópia. Se necessário, instale o pacote com `npm install --no-save playwright`. O processo lê os quadros 3D e reaproveita os efeitos do filme. Os exemplos abaixo geram arquivos diferentes.

```sh
node render.mjs leque.mp4 90 210 960 1
node render.mjs meu-cartao.mp4 0 1980 1920 6
```

Os argumentos são nome do MP4, quadro inicial, fim exclusivo, largura e amostras de exposição. O primeiro teste produz dois segundos. Mais amostras suavizam o movimento e aumentam o tempo de renderização. O nome da saída precisa estar livre. A fonte dos efeitos é `LABS-Rasante.mp4`. Mantenha esse arquivo na pasta da cópia.

Para trocar a marca, o vetor no cartão usa o enquadramento de `LABS.svg`. O ícone, a assinatura e as telas usam também formas e texto em módulos próprios. Revise cada aplicação e os [créditos](CREDITOS.md).
