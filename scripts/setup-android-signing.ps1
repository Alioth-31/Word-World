# Configure a persistent owner-held signing key for GitHub Actions.
param([string]$Ref = 'dev/release-0.6.0')
$ErrorActionPreference = 'Stop'
$repo = 'Alioth-31/Word-World'
$alias = 'wordworld'
$folder = Join-Path $HOME '.word-world'
$key = Join-Path $folder 'release.p12'
function Check-Exit($operation) {
    if ($LASTEXITCODE -ne 0) { throw "$operation failed (exit $LASTEXITCODE)" }
}
function Set-GhSecret([string]$name, [string]$value) {
    $info = New-Object System.Diagnostics.ProcessStartInfo
    $info.FileName = (Get-Command gh).Source
    $info.Arguments = "secret set $name --repo $repo"
    $info.UseShellExecute = $false
    $info.RedirectStandardInput = $true
    $process = [System.Diagnostics.Process]::Start($info)
    try {
        $process.StandardInput.Write($value)
        $process.StandardInput.Close()
        $process.WaitForExit()
        if ($process.ExitCode -ne 0) { throw "Configure $name failed." }
    } finally { $process.Dispose() }
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'Install GitHub CLI and run gh auth login first.' }
if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) {
    if ($env:JAVA_HOME) { $env:Path = "$env:JAVA_HOME\bin;$env:Path" }
    if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) { throw 'JDK keytool not found.' }
}
gh auth status
Check-Exit 'GitHub authentication'
$names = gh secret list --repo $repo --json name
Check-Exit 'Read existing signing configuration'
$existing = @($names | ConvertFrom-Json | Where-Object { $_.name -eq 'ANDROID_KEYSTORE_BASE64' })
if ($existing.Count -gt 0 -and -not (Test-Path $key)) {
    throw 'A signing key is already configured in GitHub. Restore the original local keystore instead of replacing it.'
}
New-Item -ItemType Directory -Force $folder | Out-Null
$secure = Read-Host 'Enter the persistent keystore password (at least 12 characters)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $env:WORDWORLD_KEY_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    if ($env:WORDWORLD_KEY_PASSWORD.Length -lt 12) { throw 'Use a password of at least 12 characters.' }
    if (-not (Test-Path $key)) {
        $confirm = Read-Host 'Repeat the password' -AsSecureString
        $p2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($confirm)
        try {
            if ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($p2) -cne $env:WORDWORLD_KEY_PASSWORD) { throw 'Passwords do not match.' }
        } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($p2) }
        keytool -genkeypair -alias $alias -keystore $key -storetype PKCS12 -storepass:env WORDWORLD_KEY_PASSWORD -keypass:env WORDWORLD_KEY_PASSWORD -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Word World'
        Check-Exit 'Create signing key'
    }
    keytool -list -keystore $key -storetype PKCS12 -storepass:env WORDWORLD_KEY_PASSWORD -alias $alias
    Check-Exit 'Verify signing key'
    # Set the certificate last: a failed update must not be treated as complete.
    Set-GhSecret 'ANDROID_KEYSTORE_PASSWORD' $env:WORDWORLD_KEY_PASSWORD
    Set-GhSecret 'ANDROID_KEY_PASSWORD' $env:WORDWORLD_KEY_PASSWORD
    Set-GhSecret 'ANDROID_KEY_ALIAS' $alias
    Set-GhSecret 'ANDROID_KEYSTORE_BASE64' ([Convert]::ToBase64String([IO.File]::ReadAllBytes($key)))
    Write-Host "Signing configured. Keep an encrypted backup of $key and its password."
} finally {
    Remove-Item Env:WORDWORLD_KEY_PASSWORD -ErrorAction SilentlyContinue
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}

gh workflow run build-apk.yml --repo $repo --ref $Ref -f sign_release=true
Check-Exit 'Start signed candidate build'
Write-Host "Signed candidate workflow submitted for $Ref."
