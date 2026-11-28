# Backend Docker para o APK

O repositÃ³rio inclui `docker-compose.production.yml` e Caddy para servir a API por HTTPS e manter MySQL, anexos e certificados em volumes persistentes. O APK acessa a API por uma URL definida no momento da compilaÃ§Ã£o. Docker no computador de casa sÃ³ atende celulares fora da rede local se houver um domÃ­nio pÃºblico, acesso externo Ã s portas 80/443 e nenhuma restriÃ§Ã£o de CGNAT.

## Preparar o servidor

1. Registre um domÃ­nio ou subdomÃ­nio e crie um registro DNS `A` apontando para o IP pÃºblico do servidor.
2. No roteador, encaminhe as portas TCP 80 e 443 para o computador que executa Docker. Libere essas portas no firewall do computador.
3. Copie `.env.production.example` para `.env.production` e troque `API_DOMAIN` pelo subdomÃ­nio da API e todos os valores de exemplo por segredos reais.
4. Gere `JWT_SECRET` com `openssl rand -hex 32` e `DATA_ENCRYPTION_KEY` com `openssl rand -base64 32`. Guarde a chave AES com backup seguro: perdÃª-la impede a leitura dos dados criptografados.
5. Na raiz do repositÃ³rio, inicie os containers: `docker compose --env-file .env.production -f docker-compose.production.yml up -d --build`.
6. Confirme que `https://SEU_SUBDOMINIO/` responde. O Caddy solicita e renova o certificado HTTPS automaticamente. Mantenha o computador ligado e o Docker ativo.

Se o acesso externo nÃ£o funcionar apesar do DNS, firewall e encaminhamento, o provedor pode usar CGNAT. O encaminhamento de portas do roteador nÃ£o atravessa CGNAT; nesse caso, serÃ¡ necessÃ¡rio um host com IP pÃºblico ou um tÃºnel persistente.

## VariÃ¡veis do serviÃ§o

- `PORT`: o backend usa `8080` quando nÃ£o definida.
- `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`: conexÃ£o com o MySQL.
- `DB_ROOT_PASSWORD`: senha root do container do MySQL.
- `JWT_SECRET`: segredo aleatÃ³rio de pelo menos 32 bytes.
- `DATA_ENCRYPTION_KEY`: chave AES de 32 bytes codificada em Base64.
- `TASKFLOW_ATTACHMENTS_DIRECTORY`: diretÃ³rio persistido dos anexos.
- `WEBAUTHN_RP_ID`: domÃ­nio usado para passkeys, sem esquema ou porta.
- `WEBAUTHN_ORIGINS`: origens HTTPS autorizadas para passkeys.
- `CORS_ALLOWED_ORIGINS`: origens web autorizadas. O app Android nativo nÃ£o depende de CORS.

NÃ£o use os segredos de desenvolvimento do `docker-compose.yml` em produÃ§Ã£o. O arquivo `.env.production` fica fora do Git.

## Gerar o APK

Defina `EXPO_PUBLIC_API_URL` no ambiente EAS do perfil de build com a URL HTTPS pÃºblica do backend, sem `/api` no final. Depois execute `eas build --platform android --profile preview`. A URL Ã© incorporada ao APK; qualquer alteraÃ§Ã£o nela exige outro build.

Sem o domÃ­nio pÃºblico e o acesso HTTPS funcionando, o APK ainda nÃ£o consegue conectar-se ao backend em outras redes Wi-Fi.
