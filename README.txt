# BLOCO FAVELA — primeira base online

## O que já está ligado nesta versão
- Criar sala e entrar por código.
- Até 8 jogadores por sala.
- Sincronização inicial de posição, direção e estado caído.
- O mesmo servidor funciona pela internet e pela mesma Wi-Fi.
- O modo offline continua disponível.

**Importante:** esta é a primeira base multiplayer. Ainda não sincroniza tiros, dano, inventário, loot, bots ou animações completas. Os jogadores remotos aparecem como avatares simples.

## Rodar na mesma Wi-Fi
1. Instale Node.js 18 ou mais novo no computador que vai hospedar.
2. Extraia esta pasta.
3. Abra o terminal nesta pasta e execute `npm install`.
4. Execute `npm start`.
5. No celular dos outros jogadores, abra o endereço `http://IP-DO-PC:3000`.
   - O PC e os celulares precisam estar na mesma rede Wi-Fi.
   - Descubra o IP local do PC nas configurações de rede.
6. Um jogador toca em ONLINE > JOGAR > CRIAR SALA.
7. Os outros usam o código da sala em ENTRAR NA SALA.

## Jogar pela internet
Hospede esta pasta em um serviço que aceite Node.js e WebSockets (por exemplo, Render Web Service):
- Build command: `npm install`
- Start command: `npm start`
- O serviço precisa permitir conexões WebSocket.
Depois, abra o jogo e coloque no campo Endereço do servidor a URL HTTPS pública do serviço.

## GitHub Pages
O HTML pode continuar no GitHub Pages, mas o servidor Node precisa ficar hospedado separadamente. No campo Endereço do servidor, use a URL do servidor hospedado.

## Limitações desta etapa
É um protótipo inicial: não tem autenticação, persistência de salas, anti-cheat ou sincronização de combate. Não exponha dados pessoais no código/campo da sala. Para publicar para muita gente, será necessário reforçar segurança, validação e limites do servidor.
