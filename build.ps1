[CmdletBinding()]
param([string]$OutputDirectory = (Join-Path $PSScriptRoot 'dist'),
      [string]$WebViewSdk = (Join-Path $env:ProgramFiles 'Microsoft Office\root\Office16\ADDINS\Microsoft Power Query for Excel Integrated\bin'))
$ErrorActionPreference = 'Stop'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $compiler)) { throw 'Windows .NET Framework x64 compiler is required.' }
$out = [IO.Directory]::CreateDirectory($OutputDirectory).FullName
$app = Join-Path $out 'WolfTracer.exe'
$setup = Join-Path $out 'WolfTracerSetup.exe'
$resources = Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'web') -File | Sort-Object Name | ForEach-Object {
    "/resource:$($_.FullName),$($_.Name)"
}
$common = @('/nologo','/target:winexe','/platform:x64','/optimize+','/utf8output','/codepage:65001','/reference:System.Windows.Forms.dll')
$sdkFiles = @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll')
$references = @('/reference:System.Drawing.dll','/reference:System.Net.Http.dll','/reference:System.Web.Extensions.dll')
foreach ($name in $sdkFiles) {
    $path = Join-Path $WebViewSdk $name
    if (!(Test-Path -LiteralPath $path)) {
        $relative = if ($name -eq 'WebView2Loader.dll') { 'runtimes\win-x64\native' } else { 'lib\net462' }
        $path = Join-Path (Join-Path $WebViewSdk $relative) $name
    }
    if (!(Test-Path -LiteralPath $path)) { throw "Missing x64 WebView2 SDK component: $path" }
    $resources += "/resource:$path,$name"
    if ($name -ne 'WebView2Loader.dll') { $references += "/reference:$path" }
}
& $compiler @common "/out:$app" @resources @references (Join-Path $PSScriptRoot 'Host.cs') (Join-Path $PSScriptRoot 'NativeWindow.cs') (Join-Path $PSScriptRoot 'CompactDesk.cs')
if ($LASTEXITCODE -ne 0) { throw 'Application build failed.' }
& $compiler @common "/out:$setup" "/resource:$app,WolfTracer.exe" (Join-Path $PSScriptRoot 'Setup.cs')
if ($LASTEXITCODE -ne 0) { throw 'Installer build failed.' }
Get-FileHash -Algorithm SHA256 -LiteralPath $app,$setup
