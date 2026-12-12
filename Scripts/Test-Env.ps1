$rootDir = 'D:\Downloads\Claude Desktop\Salvamentos'
$projectDir = "$rootDir\Projetos\DivulgaTudoBrasil"
$storageDir = "$rootDir\Temporarios"
$cacheDir = "$rootDir\Cache"

Write-Host "Setting environment variables..."

# Set environment variables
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

Write-Host "TEMP = $env:TEMP"
Write-Host "XDG_CACHE_HOME = $env:XDG_CACHE_HOME"
Write-Host "npm_config_cache = $env:npm_config_cache"

# Now validate - use Get-Item for dynamic access
$requiredEnvVars = @(
    'TEMP','TMP','TMPDIR','XDG_CACHE_HOME','XDG_DATA_HOME',
    'npm_config_cache','npm_config_prefix','PIP_CACHE_DIR','UV_CACHE_DIR',
    'UV_PYTHON_INSTALL_DIR','PLAYWRIGHT_BROWSERS_PATH','PUPPETEER_CACHE_DIR',
    'HF_HOME','HF_HUB_CACHE','TORCH_HOME','TRANSFORMERS_CACHE',
    'NLTK_DATA','CUDA_CACHE_PATH'
)

$missing = @()
foreach ($var in $requiredEnvVars) {
    $value = (Get-Item "env:$var").Value
    Write-Host "Checking $var = [$value]"
    if (-not $value) {
        $missing += $var
    }
}

if ($missing.Count -gt 0) {
    Write-Host "ERRO: Variáveis de ambiente ausentes:"
    foreach ($v in $missing) { Write-Host "  - $v" }
    exit 1
} else {
    Write-Host "SUCESSO: Todas as variáveis de ambiente estão configuradas corretamente."
}