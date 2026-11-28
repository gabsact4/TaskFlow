# TaskFlow Orchestrator — React Native (Expo)

Aplicativo Expo conectado à API Spring Boot do TaskFlow. Login e cadastro usam JWT; projetos, tarefas e usuários são carregados do backend.

## Como rodar

```bash
npm install
npm run android
```

Com o celular e o computador na mesma rede Wi-Fi, abra o Expo Go e leia o QR code exibido no terminal. O script inicia o servidor Expo pela rede local; não precisa abrir um emulador Android.

A API deve estar em execução em `http://localhost:8080`. O app usa `http://10.0.2.2:8080` por padrão no emulador Android e `http://localhost:8080` no iOS e web. Para aparelho físico ou outro endereço, defina `EXPO_PUBLIC_API_URL` antes de iniciar o Expo, por exemplo:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.20:8080 npx expo start
```

No PowerShell do Windows, configure a URL antes de iniciar com `$env:EXPO_PUBLIC_API_URL="http://192.168.1.20:8080"; npm run android`. Troque o IP pelo endereço do computador na rede. No celular, `localhost` aponta para o próprio celular, então a API também precisa estar acessível pelo IP da máquina.


O backend precisa ter o banco, `JWT_SECRET` e as chaves de criptografia configurados. Para Expo Web, configure também `CORS_ALLOWED_ORIGINS` no backend com a origem usada pelo Expo.

Para que um APK funcione em qualquer rede Wi-Fi, a API precisa estar publicada em um endereço HTTPS acessível pela internet. Defina `EXPO_PUBLIC_API_URL` no ambiente/perfil usado pelo EAS antes de compilar. Esse endereço fica embutido no APK; `localhost`, `10.0.2.2` e IPs privados só funcionam em ambientes locais específicos.

## Funcionalidades conectadas

- Cadastro e login; o token JWT é enviado nas chamadas autenticadas.
- Listagem e criação de projetos.
- Listagem, criação, atualização de status/prioridade e exclusão de tarefas.
- Checklist persistente nas tarefas e subtarefas, com status e prioridade próprios.
- Recorrência diária, semanal ou mensal, agendada pelo backend.
- Modelos pessoais de tarefas e projetos; modelos de projeto podem incluir tarefas hierárquicas iniciais.
- Lista de usuários e alteração de papel por administradores.

Os status e prioridades exibidos correspondem aos enums da API. A edição/exclusão de tarefa e as alterações no checklist respeitam a regra do backend: apenas quem criou a tarefa ou quem é dono do projeto pode alterá-la.

## Limites atuais da API

O backend ainda não oferece histórico de alterações, notificações, membros/prazo de projeto ou ativação de usuários. Essas opções não são persistidas pelo app. Tarefas podem ter níveis hierárquicos ilimitados. Os papéis disponíveis na API são `ADMIN` e `USER`.

## Estrutura

- `src/api.js`: URL base, autenticação JWT e conversão dos DTOs.
- `src/context/AppContext.js`: chamadas e estado da sessão.
- `src/screens/`: telas do aplicativo.

As migrations Flyway V4–V6 criam o checklist, a hierarquia ilimitada, a recorrência e os modelos. As recorrências são processadas diariamente às 00:10 UTC (`taskflow.recurrence.cron` pode ser alterado por configuração). Na tela **Mais → Modelos**, as linhas de tarefas iniciais de um modelo de projeto usam dois espaços por nível de hierarquia.
