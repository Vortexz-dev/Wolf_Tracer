$ErrorActionPreference='Stop'
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$binary=Join-Path ([IO.Path]::GetTempPath()) ('wolf-contract-'+[guid]::NewGuid().ToString('N')+'.exe')
try {
    & $compiler /nologo /platform:x64 /codepage:65001 /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll "/out:$binary" (Join-Path $PSScriptRoot 'DeskContracts.cs') (Join-Path $PSScriptRoot '..\CompactDesk.cs')
    if($LASTEXITCODE -ne 0) { throw 'Contract harness build failed.' }
    & $binary
    if($LASTEXITCODE -ne 0) { throw 'Native UI contract tests failed.' }
} finally {if(Test-Path -LiteralPath $binary){Remove-Item -LiteralPath $binary}}
