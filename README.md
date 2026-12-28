# Super Barber — A Aventura

Jogo para celular, tablet e computador. Não precisa instalar nem compilar nada.
Desenvolvido por ViraGame Studio — https://vira-games.com.br

## Como subir
1. Envie todo o conteúdo desta pasta para o servidor, mantendo a estrutura.
2. Pode ser na raiz do site ou em uma subpasta (ex.: seusite.com.br/jogo/).
3. O site precisa usar HTTPS para o jogo poder ser instalado no celular.

## O que tem na pasta
- `index.html` — o jogo. No início do script, o bloco `CONFIG` guarda os links de agendamento, o Instagram e os textos dos produtos.
- `deitado.html` — abre o jogo já deitado no iPhone e no navegador do Instagram.
- `sw.js` e `manifest.webmanifest` — permitem instalar o jogo como aplicativo e jogar sem internet.
- `assets/` — imagens, falas do mascote e ícones.
- `netlify/`, `netlify.toml`, `package.json` e `package-lock.json` — ranking online (só para hospedagem na Netlify).

## Ranking online
O ranking da rede funciona na Netlify, publicando pelo Git ou pela linha de comando (arrastar a pasta não ativa o ranking).
Em outra hospedagem, o jogo funciona normalmente, mas o ranking fica só no aparelho de cada jogador. Para ter o ranking da rede, é preciso criar no servidor a rota `/api/ranking`, com as mesmas respostas de `netlify/functions/ranking.mjs`.

## Ao mudar de endereço
Em `index.html` e `deitado.html`, troque `https://super-barber-jogo.netlify.app/` pelo novo endereço. Isso mantém a imagem que aparece quando o link é compartilhado.

## Ao trocar imagens ou áudios
Aumente o número da versão na primeira linha de `sw.js`, para os celulares baixarem os arquivos novos.
