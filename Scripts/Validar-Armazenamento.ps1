# Validar-Armazenamento.ps1
# Script para validar o armazenamento e configurações do projeto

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

Write-Host "Verificando armazenamento e configurações..."

# Verifica se estamos dentro da raiz autorizada
$currentDir = Get-Location
$currentPath = $currentDir.Path
$authorizedRoot = $rootDir

if (-not $currentPath.StartsWith($authorizedRoot)) {
    Write-Host "ERRO: Você está em $currentPath, mas precisa estar dentro de $authorizedRoot"
    Write-Host "Por favor, navegue para dentro da raiz autorizada e execute o script novamente."
    exit 1
}

Write-Host "Verificando diretórios..."
$dirsToCheck = @(
    $projectDir,
    $configDir,
    $scriptsDir,
    $storageDir,
    $cacheDir,
    $dependenciesDir,
    $modelsIA,
    $logsDir,
    $reportsDir
)

$allDirectoriesExist = $true
foreach ($dir in $dirsToCheck) {
    if (-not (Test-Path $dir)) {
        Write-Host "ERRO: Diretório '$dir' não encontrado"
        $allDirectoriesExist = $false
    } else {
        Write-Host "OK: $dir"
    }
}

if (-not $allDirectoriesExist) {
    Write-Host "Por favor, execute o script Inicializar-Ambiente.ps1 para criar os diretórios necessários."
    exit 1
}

Write-Host "Todos os diretórios existem."

# Verifica variáveis de ambiente
$requiredEnvVars = @(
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

$missingEnvVars = @()
foreach ($var in $requiredEnvVars) {
    $value = (Get-Item "env:$var").Value
    if (-not $value) {
        $missingEnvVars += $var
    }
}

if ($missingEnvVars.Count -gt 0) {
    Write-Host "ERRO: Variáveis de ambiente ausentes:"
    foreach ($var in $missingEnvVars) {
        Write-Host "  - $var"
    }
    Write-Host "Execute Inicializar-Ambiente.ps1 para configurar as variáveis de ambiente."
    exit 1
}

Write-Host "Todas as variáveis de ambiente estão configuradas corretamente."

# Verifica se os scripts existem
$scriptsToCheck = @(
    "$scriptsDir\Inicializar-Ambiente.ps1",
    "$scriptsDir\Validar-Armazenamento.ps1"
)

$scriptsExist = $true
foreach ($script in $scriptsToCheck) {
    if (-not (Test-Path $script)) {
        Write-Host "ERRO: Script '$script' não encontrado"
        $scriptsExist = $false
    }
}

if (-not $scriptsExist) {
    Write-Host "Por favor, execute o script Inicializar-Ambiente.ps1 para criar os scripts necessários."
    exit 1
}

Write-Host "Todos os scripts existem e estão no local correto."