param([switch]$Offline, [switch]$IntegrationTests)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (!$env:JAVA_HOME) {
    $jdk = Get-ChildItem "$env:ProgramFiles\Java" -Directory -Filter 'jdk-*' | Sort-Object Name -Descending | Select-Object -First 1
    $env:JAVA_HOME = $jdk.FullName
}
$maven = (Get-Command mvn.cmd -ErrorAction SilentlyContinue).Source
if (!$maven) {
    $maven = Get-ChildItem "$env:ProgramFiles\JetBrains\*\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" |
        Select-Object -First 1 -ExpandProperty FullName
}
if (!$maven -or !$env:JAVA_HOME) { throw 'Set JAVA_HOME to JDK 21 or later and install Maven.' }
$flags = @('package','dependency:copy-dependencies','-DincludeScope=runtime','-DoutputDirectory=target/bundle')
if ($Offline) { $flags += '-o' }
if ($IntegrationTests) { $flags += @('-Dmysql.test=true','-Drender.test=true') }
& $maven @flags
if ($LASTEXITCODE) { throw 'Build or tests failed' }
Copy-Item 'target\lantern-market-1.0.jar' 'target\bundle\'
$destination = 'build'
if (Test-Path 'build\Lantern Market') { $destination = "build\$(Get-Date -Format yyyyMMdd-HHmmss)" }
& "$env:JAVA_HOME\bin\jpackage.exe" --type app-image --input target/bundle --dest $destination `
    --name 'Lantern Market' --main-jar lantern-market-1.0.jar --main-class market.Main `
    --add-modules 'java.desktop,java.sql,java.naming,java.management,java.security.jgss,jdk.crypto.ec,jdk.unsupported,jdk.charsets,jdk.localedata' `
    --java-options '--enable-native-access=ALL-UNNAMED' --app-version 1.0
if ($LASTEXITCODE) { throw 'Cannot create Windows package' }
Write-Host "Built $destination\Lantern Market\Lantern Market.exe"
