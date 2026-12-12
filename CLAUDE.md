# Bizerra Storage Control Policy

## STORAGE_POLICY

### 1. DIRETÓRIO EXCLUSIVO AUTORIZADO
D:\Downloads\Claude Desktop\Salvamentos

### 2. PROIBIÇÃO DE ARMAZENAMENTO NO DISCO C:
É expressamente proibido criar arquivos de trabalho no disco C:.
Não utilize como destino:
* C:\Users
* C:\Windows\Temp
* AppData\Local
* AppData\Roaming
* Downloads do usuário
* Desktop do usuário
* Documentos do usuário
* OneDrive
* .cache
* .npm
* Pastas temporárias do sistema
* Diretórios padrão de downloads
* Diretórios padrão de renderização
* Diretórios padrão de instalação de dependências

### 3. ESTRUTURA OBRIGATÓRIA
Crie, quando necessário, os seguintes diretórios dentro da raiz autorizada:
* Projetos
* Videos
* Audios
* Imagens
* Filmagens
* Downloads
* Renderizacoes
* Previews
* Exportacoes
* Temporarios
* Cache
* Dependencias
* ModelosIA
* Ferramentas
* Scripts
* Backups
* Logs
* Relatorios
* Assets
* Memes
* EfeitosSonoros
* TrilhasSonoras
* Legendas
* Configuracoes
* Workspaces

Preserve todos os projetos e diretórios existentes.
Não duplique motores, dependências ou modelos desnecessariamente.

### 4. REDIRECIONAMENTO DE VARIÁVEIS DE AMBIENTE
Configure os processos de trabalho para utilizarem exclusivamente subdiretórios da raiz autorizada.
Redirecione, quando suportado:
* TEMP
* TMP
* TMPDIR
* XDG_CACHE_HOME
* XDG_DATA_HOME
* npm_config_cache
* npm_config_prefix
* PIP_CACHE_DIR
* UV_CACHE_DIR
* UV_PYTHON_INSTALL_DIR
* PLAYWRIGHT_BROWSERS_PATH
* PUPPETEER_CACHE_DIR
* HF_HOME
* HF_HUB_CACHE
* TORCH_HOME
* TRANSFORMERS_CACHE
* NLTK_DATA
* CUDA_CACHE_PATH
* GRADLE_USER_HOME
* CARGO_HOME
* RUSTUP_HOME

Utilize diretórios específicos dentro de Cache, Temporarios, Dependencias e ModelosIA.
Configure essas variáveis no ambiente dos processos de trabalho antes de iniciar qualquer operação.
Não altere globalmente TEMP e TMP do Windows.
Não modifique variáveis essenciais do sistema operacional.
Não altere configurações globais que possam impedir outros programas de funcionar.

### 5. FERRAMENTAS OBRIGATORIAMENTE CONTROLADAS
Garanta que as operações executadas por estas ferramentas utilizem a raiz autorizada:
* Node.js
* NPM
* NPX
* Python
* PIP
* UV
* UVX
* FFmpeg
* FFprobe
* Remotion
* Chromium
* Puppeteer
* Playwright
* Kokoro TTS
* Faster Whisper
* XTTS
* Hugging Face
* PyTorch
* Git
* yt-dlp
* Ferramentas MCP
* Geradores de imagens
* Geradores de vídeos
* Ferramentas de processamento audiovisual

Utilize os parâmetros específicos de cada ferramenta para definir destinos, caches, arquivos temporários e saídas.
Não invente parâmetros ou variáveis que não sejam suportados.

### 6. PRODUÇÃO DE VÍDEOS
Preserve o motor existente:
D:\Downloads\Claude Desktop\Salvamentos\BizerraStudioV2

Continue utilizando:
* Produzir.ps1
* src/verified-index.tsx
* VerifiedProduction
* Skill bizerra-cinematic-studio

Todas as etapas de produção deverão ocorrer dentro da raiz autorizada, incluindo:
* Roteiros.
* Narrações.
* Transcrições.
* Legendas.
* Storyboards.
* Filmagens.
* Imagens.
* Mapas.
* Memes.
* Efeitos sonoros.
* Trilhas sonoras.
* Manifestos.
* Bundles do Webpack.
* Cache do Remotion.
* Arquivos temporários do Chromium.
* Frames intermediários.
* Prévias.
* Renderizações finais.
* Relatórios de validação.

Antes de executar o Remotion, configure TEMP e TMP para um subdiretório de Temporarios dentro da raiz autorizada.
Não permita que o Webpack utilize AppData\Local\Temp para arquivos de produção quando houver redirecionamento suportado.
Não reconstrua nem reinstale o motor de vídeo.

### 7. VALIDAÇÃO OBRIGATÓRIA DE CAMINHOS
Antes de qualquer operação de escrita:

1. Identifique o caminho absoluto de destino.
2. Resolva caminhos relativos.
3. Normalize o caminho.
4. Verifique links simbólicos e junctions.
5. Confirme que o destino real permanece dentro da raiz autorizada.
6. Rejeite caminhos externos.
7. Rejeite qualquer destino no disco C:.
8. Redirecione automaticamente para um subdiretório autorizado quando possível.
9. Se o redirecionamento não for possível, interrompa a operação e informe o motivo.

Não considere um caminho autorizado apenas porque começa com uma letra D:.
O destino real deverá estar dentro de:
D:\Downloads\Claude Desktop\Salvamentos

### 8. CONTROLE DE DOWNLOADS
Todos os downloads deverão possuir destino explícito.
Nunca utilize automaticamente a pasta Downloads do Windows.
Configure ferramentas de download, navegadores automatizados e scripts para armazenar arquivos dentro da raiz autorizada.
Não utilize diretórios temporários externos durante downloads quando houver alternativa suportada.

### 9. CONTROLE DE DEPENDÊNCIAS
Antes de instalar qualquer dependência:

* Verifique se já está instalada.
* Reutilize ferramentas existentes.
* Utilize ambientes virtuais locais aos projetos.
* Utilize node_modules dentro dos projetos autorizados.
* Utilize caches dentro da raiz autorizada.
* Evite instalações globais.
* Evite duplicação de bibliotecas.
* Não reinstale ferramentas funcionais.
* Não instale dependências no disco C:.

Se uma instalação exigir acesso de escrita ao disco C:, interrompa e informe o bloqueio.

### 10. CONFIGURAÇÃO PERMANENTE
Registre esta política no arquivo:
D:\Downloads\Claude Desktop\Salvamentos\CLAUDE.md

Preserve todas as instruções existentes nesse arquivo.
Adicione uma seção permanente denominada STORAGE_POLICY.
Crie também:
D:\Downloads\Claude Desktop\Salvamentos\Configuracoes\STORAGE_POLICY.md
D:\Downloads\Claude Desktop\Salvamentos\Configuracoes\storage-policy.json
D:\Downloads\Claude Desktop\Salvamentos\Scripts\Inicializar-Ambiente.ps1
D:\Downloads\Claude Desktop\Salvamentos\Scripts\Validar-Armazenamento.ps1

O script Inicializar-Ambiente.ps1 deverá configurar as variáveis de ambiente da sessão, criar os diretórios necessários e definir a raiz autorizada.
O script Validar-Armazenamento.ps1 deverá verificar destinos, variáveis, caches e configurações, identificando caminhos não autorizados.

Implemente scripts funcionais, não apenas arquivos com instruções ou placeholders.
Atualize as skills existentes dentro do workspace para que respeitem esta política.
Preserve todas as funcionalidades originais das skills.
Garanta que os processos filhos recebam as variáveis configuradas.

### 11. AUDITORIA INICIAL
Identifique configurações e scripts que ainda apontem para:
* Disco C:
* D:\ClaudeStorage
* Diretórios temporários externos
* Pastas de cache externas
* Diretórios antigos de produção
* Caminhos absolutos desatualizados

Corrija referências de armazenamento dos projetos para a raiz autorizada quando isso puder ser feito com segurança.
Não altere referências necessárias a executáveis instalados ou componentes do sistema.
Não mova automaticamente instalações, modelos ou dados existentes sem verificar dependências, integridade e espaço disponível.
Não exclua arquivos existentes.

Apresente separadamente os itens que necessitam de migração.

### 12. TESTES OBRIGATÓRIOS
Realize testes reais e pequenos de:
* Criação de arquivo
* Download
* Arquivo temporário
* Cache NPM
* Cache Python
* Execução de FFmpeg
* Compilação Remotion
* Geração de arquivo de saída

Verifique o destino real dos arquivos criados.
Não renderize vídeos completos durante os testes.
Registre os resultados em:
D:\Downloads\Claude Desktop\Salvamentos\Relatorios\Auditoria-Armazenamento.md

Não declare que o disco C: deixou de receber arquivos sem evidências.
Diferencie arquivos de trabalho controláveis de arquivos internos do Windows e do aplicativo Claude Desktop.

### 13. PROIBIÇÕES ADICIONAIS
É proibido:
* Excluir arquivos pessoais
* Excluir arquivos do Windows
* Alterar permissões do sistema operacional
* Bloquear o acesso global ao disco C:
* Alterar o registro do Windows sem autorização
* Desativar mecanismos de segurança
* Criar junctions automaticamente
* Mover AppData integralmente
* Quebrar instalações existentes
* Reinstalar o Claude Desktop
* Reconstruir motores funcionais
* Declarar sucesso sem testes reais

### 14. REGRA PARA TODAS AS PRÓXIMAS TAREFAS
Antes de iniciar qualquer tarefa, carregue e respeite a STORAGE_POLICY.
Todo arquivo de trabalho deverá ser armazenado exclusivamente dentro de:
D:\Downloads\Claude Desktop\Salvamentos

Esta política deverá ser aplicada a novos projetos, novas conversas no workspace, produção de vídeos, programação, downloads, pesquisas, instalações, processamento de áudio e imagens.
Execute agora a configuração permanente, os testes e a auditoria.
Não se limite a explicar como fazer.
Implemente efetivamente as configurações e scripts necessários, preservando os projetos existentes.
Ao finalizar, apresente os caminhos configurados, os testes executados, os arquivos criados e eventuais limitações que impeçam o armazenamento exclusivo na raiz autorizada.