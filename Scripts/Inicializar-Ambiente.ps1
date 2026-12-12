# Inicializar-Ambiente.ps1
# Script para configurar o ambiente de desenvolvimento

$rootDir = "D:\Downloads\Claude Desktop\Salvamentos"
$projectDir = "$rootDir\Projetos\DivulgaTudoBrasil"
$configDir = "$rootDir\Configuracoes"
$scriptsDir = "$rootDir\Scripts"
$storageDir = "$rootDir\Temporarios"
$cacheDir = "$rootDir\Cache"
$dependenciesDir = "$rootDir\Dependencias"
$modelsIA = "$rootDir\ModelosIA"
$logsDir = "$rootDir\Logs"
$reportsDir = "$rootDir\Relatorios"

# Cria diretórios necessários
$dirsToCreate = @(
    $projectDir,
    $configDir,
    $scriptsDir,
    $storageDir,
    $cacheDir,
    $dependenciesDir,
    $modelsIA,
    $logsDir,
    $reportsDir,
    "$projectDir\src\pages\admin",
    "$projectDir\src\pages\auth",
    "$projectDir\src\components",
    "$projectDir\src\contexts",
    "$projectDir\src\services",
    "$projectDir\src\types",
    "$projectDir\src\hooks"
)

foreach ($dir in $dirsToCreate) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "Criado diretório: $dir"
    }
}

# Configura variáveis de ambiente
$env:TEMP = "$storageDir\temp"
$env:TMP = "$storageDir\temp"
$env:TMPDIR = "$storageDir\temp"
$env:XDG_CACHE_HOME = "$cacheDir"
$env:XDG_DATA_HOME = "$storageDir"
$env:npm_config_cache = "$cacheDir\npm"
$env:npm_config_prefix = "$projectDir"
$env:PIP_CACHE_DIR = "$cacheDir/pip"
$env:UV_CACHE_DIR = "$cacheDir/uv"
$env:UV_PYTHON_INSTALL_DIR = "$cacheDir/python"
$env:PLAYWRIGHT_BROWSERS_PATH = "$storageDir\browsers"
$env:PUPPETEER_CACHE_DIR = "$storageDir\cache\puppeteer"
$env:HF_HOME = "$storageDir\cache\huggingface"
$env:HF_HUB_CACHE = "$storageDir\cache\huggingface"
$env:TORCH_HOME = "$storageDir\cache\torch"
$env:TRANSFORMERS_CACHE = "$storageDir\cache\transformers"
$env:NLTK_DATA = "$storageDir\nltk_data"
$env:CUDA_CACHE_PATH = "$storageDir\cache\cuda"

# Cria diretórios para variáveis de ambiente
foreach ($dir in @(
    "$storageDir\temp",
    $cacheDir,
    $dependenciesDir,
    $modelsIA,
    $logsDir,
    $reportsDir
)) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "Criado diretório para variável de ambiente: $dir"
    }
}

# Salva as variáveis de ambiente no perfil do usuário
$profilePath = "$env:APPDATA\Microsoft\Windows\PowerShell\profile.ps1"
if (Test-Path $profilePath) {
    # Remove entradas antigas
    (Get-Content $profilePath) | Where-Object { $_ -notmatch 'TEMP|TMP|TMPDIR|XDG_CACHE_HOME|XDG_DATA_HOME|npm_config_cache|npm_config_prefix|PIP_CACHE_DIR|UV_CACHE_DIR|UV_PYTHON_INSTALL_DIR|PLAYWRIGHT_BROWSERS_PATH|PUPPETEER_CACHE_DIR|HF_HOME|HF_HUB_CACHE|TORCH_HOME|TRANSFORMERS_CACHE|NLTK_DATA|CUDA_CACHE_PATH' } | Set-Content $profilePath
    # Adiciona novas variáveis
    $envLines = @"
# Environment variables from Inicializar-Ambiente.ps1
`$env:TEMP = '$env:TEMP'
`$env:TMP = '$env:TMP'
`$env:TMPDIR = '$env:TMPDIR'
`$env:XDG_CACHE_HOME = '$env:XDG_CACHE_HOME'
`$env:XDG_DATA_HOME = '$env:XDG_DATA_HOME'
`$env:npm_config_cache = '$env:npm_config_cache'
`$env:npm_config_prefix = '$env:PROJECT_DIR'
`$env:PIP_CACHE_DIR = '$env:PIP_CACHE_DIR'
`$env:UV_CACHE_DIR = '$env:UV_CACHE_DIR'
`$env:UV_PYTHON_INSTALL_DIR = '$env:UV_PYTHON_INSTALL_DIR'
`$env:PLAYWRIGHT_BROWSERS_PATH = '$env:PLAYWRIGHT_BROWSERS_PATH'
`$env:PUPPETEER_CACHE_DIR = '$env:PUPPETEER_CACHE_DIR'
`$env:HF_HOME = '$env:HF_HOME'
`$env:HF_HUB_CACHE = '$env:HF_HUB_CACHE'
`$env:TORCH_HOME = '$env:TORCH_HOME'
`$env:TRANSFORMERS_CACHE = '$env:TRANSFORMERS_CACHE'
`$env:NLTK_DATA = '$env:NLTK_DATA'
`$env:CUDA_CACHE_PATH = '$env:CUDA_CACHE_PATH'
"@
    Add-Content $profilePath $envLines
    Write-Host "Variáveis de ambiente salvas no perfil do usuário"
} else {
    Write-Host "Não foi possível encontrar o perfil do PowerShell para salvar variáveis de ambiente"
}

# Cria script de validação
$validationScript = @"
# Validar-Armazenamento.ps1
\$rootDir = '$rootDir'
\$projectDir = '$projectDir'
\$configDir = '$configDir'
\$scriptsDir = '$scriptsDir'
\$storageDir = '$storageDir'
\$cacheDir = '$cacheDir'
\$dependenciesDir = '$dependenciesDir'
\$modelsIA = '$modelsIA'
\$logsDir = '$logsDir'
\$reportsDir = '$reportsDir'

Write-Host "Verificando armazenamento..."
Write-Host "Raiz autorizada: \$rootDir"

# Verifica se estamos na raiz autorizada
\$currentDir = Get-Location
\$authorizedRoot = Split-Path -Parent \$rootDir

if (\$currentDir -ne \$authorizedRoot) {
    Write-Host "ERRO: Você está em \$currentDir, mas precisa estar em \$authorizedRoot"
    exit 1
}

Write-Host "Verificando diretórios..."
\$dirsToCheck = @(
    \$projectDir,
    \$configDir,
    \$scriptsDir,
    \$storageDir,
    \$cacheDir,
    \$dependenciesDir,
    \$modelsIA,
    \$logsDir,
    \$reportsDir
)

foreach (\$dir in \$dirsToCheck) {
    if (-not (Test-Path \$dir)) {
        Write-Host "ERRO: Diretório '\$dir' não encontrado"
        exit 1
    }
}

Write-Host "Todos os diretórios existem e estão dentro da raiz autorizada."

# Verifica variáveis de ambiente
\$requiredEnvVars = @(
    'TEMP',
    'TMP',
    'TMPDIR',
    'XDG_CACHE_HOME',
    'XDG_DATA_HOME',
    'npm_config_cache',
    'npm_config_prefix',
    'PIP_CACHE_DIR',
    'UV_CACHE_DIR',
    'UV_PYTHON_INSTALL_DIR',
    'PLAYWRIGHT_BROWSERS_PATH',
    'PUPPETEER_CACHE_DIR',
    'HF_HOME',
    'HF_HUB_CACHE',
    'TORCH_HOME',
    'TRANSFORMERS_CACHE',
    'NLTK_DATA',
    'CUDA_CACHE_PATH'
)

foreach (\$var in \$requiredEnvVars) {
    \$value = (Get-Item "env:\$var").Value
    if (-not \$value) {
        Write-Host "ERRO: Variável de ambiente \$var não definida"
        exit 1
    }
}

Write-Host "Todas as variáveis de ambiente estão configuradas corretamente."
"@

$validationScriptPath = "$scriptsDir\Validar-Armazenamento.ps1"
$validationScript | Set-Content -Path $validationScriptPath -Encoding UTF8
Write-Host "Script de validação criado em: $validationScriptPath"

# Cria script de inicialização para o projeto
$initScript = @"
# Inicializar-Ambiente.ps1 - Script de inicialização do projeto DivulgaTudo Brasil

Write-Host "Iniciando ambiente de desenvolvimento para DivulgaTudo Brasil..."
Write-Host "Projeto: DivulgaTudo Brasil"

# Verifica se estamos no diretório correto
\$projectRoot = 'D:\Downloads\Claude Desktop\Salvamentos\Projetos\DivulgaTudoBrasil'
\$currentDir = Get-Location

if (\$currentDir -ne \$projectRoot) {
    Write-Host "ERRO: Você deve executar este script do diretório do projeto: \$projectRoot"
    Write-Host "Atualmente em: \$currentDir"
    exit 1
}

Write-Host "Criando diretórios necessários..."
# Cria diretórios se não existirem
\$dirs = @(
    'src\pages',
    'src\components',
    'src\contexts',
    'src\services',
    'src\types',
    'src\hooks',
    'Temporarios',
    'Cache',
    'Dependencias',
    'ModelosIA',
    'Logs',
    'Relatorios'
)

foreach (\$dir in \$dirs) {
    \$fullPath = Join-Path \$projectRoot \$dir
    if (-not (Test-Path \$fullPath)) {
        New-Item -ItemType Directory -Path \$fullPath -Force | Out-Null
        Write-Host "Criado: \$dir"
    }
}

Write-Host "Configurando variáveis de ambiente..."
# Configura variáveis de ambiente para o projeto
\$env:TEMP = Join-Path \$rootDir 'Temporarios\temp'
\$env:TMP = Join-Path \$rootDir 'Temporarios\temp'
\$env:TMPDIR = Join-Path \$rootDir 'Temporarios\temp'
\$env:XDG_CACHE_HOME = Join-Path \$rootDir 'Cache'
\$env:XDG_DATA_HOME = Join-Path \$rootDir
\$env:npm_config_cache = Join-Path \$rootDir 'Cache\npm'
\$env:npm_config_prefix = \$projectRoot
\$env:PIP_CACHE_DIR = Join-Path \$rootDir 'Cache\pip'
\$env:UV_CACHE_DIR = Join-Path \$rootDir 'Cache\uv'
\$env:UV_PYTHON_INSTALL_DIR = Join-Path \$rootDir 'Cache\python'
\$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path \$rootDir 'Temporarios\browsers'
\$env:PUPPETEER_CACHE_DIR = Join-Path \$rootDir 'Cache\puppeteer'
\$env:HF_HOME = Join-Path \$rootDir 'Cache\huggingface'
\$env:HF_HUB_CACHE = Join-Path \$rootDir 'Cache\huggingface'
\$env:TORCH_HOME = Join-Path \$rootDir 'Cache\torch'
\$env:TRANSFORMERS_CACHE = Join-Path \$rootDir 'Cache\transformers'
\$env:NLTK_DATA = Join-Path \$rootDir 'nltk_data'
\$env:CUDA_CACHE_PATH = Join-Path \$rootDir 'Cache\cuda'

Write-Host "Variáveis de ambiente configuradas."

Write-Host "Ambiente de desenvolvimento inicializado com sucesso!"
Write-Host "Para iniciar o projeto, execute: npm install && npm run dev"
"@

$initScriptPath = "$scriptsDir\Inicializar-Ambiente.ps1"
$initScript | Set-Content -Path $initScriptPath -Encoding UTF8
Write-Host "Script de inicialização criado em: $initScriptPath"

Write-Host "Scripts de ambiente inicializados com sucesso!"
Write-Host "Para usar, execute o script Inicializar-Ambiente.ps1 na raiz do projeto."