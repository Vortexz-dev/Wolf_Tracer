param([string]$Dist=(Join-Path $PSScriptRoot '..\dist'))
$ErrorActionPreference='Stop'
$target=Join-Path ([IO.Path]::GetTempPath()) ('wolf-smoke-'+[guid]::NewGuid().ToString('N'))
$setup=(Resolve-Path (Join-Path $Dist 'WolfTracerSetup.exe')).Path
$exe=Join-Path $target 'WolfTracer.exe'
$app=$null
function Package([string]$action,[int]$expected=0) {
    $proc=Start-Process $setup -ArgumentList @($action,('"'+$target+'"')) -PassThru -Wait -WindowStyle Hidden
    if($proc.ExitCode -ne $expected) {throw "Setup $action exited $($proc.ExitCode), expected $expected"}
}
Add-Type @'
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class SmokeWindow {
    public delegate bool Callback(IntPtr hwnd,IntPtr user);
    [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr hwnd,Callback cb,IntPtr user);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern IntPtr SendMessage(IntPtr h,uint msg,IntPtr w,StringBuilder s);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr h,uint msg,IntPtr w,string s);
    [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h,uint msg,IntPtr w,IntPtr l);
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h,uint msg,IntPtr w,IntPtr l);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,StringBuilder name,int size);
    [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr h);
    [DllImport("user32.dll")] public static extern int GetDlgCtrlID(IntPtr h);
    public static string Text(IntPtr h){var s=new StringBuilder(1024);SendMessage(h,13,(IntPtr)s.Capacity,s);return s.ToString();}
    public static IntPtr Find(IntPtr root,string name,string cls){
        IntPtr match=IntPtr.Zero;
        EnumChildWindows(root,(h,p)=>{var c=new StringBuilder(128);GetClassName(h,c,c.Capacity);
            if((name==null||Text(h)==name)&&(cls==null||c.ToString().Contains(cls))){match=h;return false;}return true;},IntPtr.Zero);
        return match;
    }
    public static IntPtr FindText(IntPtr root,string name){return Find(root,name,null);}
    public static IntPtr FindClass(IntPtr root,string name){return Find(root,null,name);}
    public static void Click(IntPtr h){SendMessage(h,245,IntPtr.Zero,IntPtr.Zero);}
    public static void Select(IntPtr combo,int index){
        SendMessage(combo,0x14e,(IntPtr)index,IntPtr.Zero);
        SendMessage(GetParent(combo),0x111,(IntPtr)(0x10000|(GetDlgCtrlID(combo)&0xffff)),combo);
    }
}
'@
try {
    Package '--install'
    $hash=(Get-FileHash -LiteralPath $exe).Hash
    if($hash -ne (Get-FileHash -LiteralPath (Join-Path $Dist 'WolfTracer.exe')).Hash){throw 'Installed payload digest differs'}
    Package '--install'
    $sentinel=Join-Path $target 'unrelated.txt'
    [IO.File]::WriteAllText($sentinel,'preserve')
    Write-Output "PASS install, identical reinstall, digest $hash"
    $start=[Diagnostics.ProcessStartInfo]::new($exe)
    $start.UseShellExecute=$false; $start.RedirectStandardOutput=$true; $start.WindowStyle='Hidden'
    $app=[Diagnostics.Process]::Start($start)
    $ready=$app.StandardOutput.ReadLineAsync()
    if(!$ready.Wait(12000) -or $ready.Result -notmatch '^(\d+) Yer ve Kaynak'){throw 'Native UI did not report ready'}
    $window=[IntPtr]([Int64]$Matches[1])
    $combo=[SmokeWindow]::FindClass($window,'COMBOBOX')
    $query=[SmokeWindow]::FindClass($window,'EDIT')
    $search=[SmokeWindow]::FindText($window,'Araştır')
    $sample=[SmokeWindow]::FindText($window,'Konak örneği')
    $status=[SmokeWindow]::FindText($window,'Beklemede')
    foreach($control in @($combo,$query,$search,$sample,$status)){if($control -eq [IntPtr]::Zero){throw 'Expected normal native control not found'}}
    foreach($index in 0,1){
        [SmokeWindow]::Select($combo,$index)
        [SmokeWindow]::Click($sample)
        $label=[SmokeWindow]::Text($status)
        $count=@(1,2)[$index]
        if($label -ne "Çevrimdışı örnek · $count kayıt"){throw "Fixture status: $label"}
        Write-Output "PASS installed native mode $index -> $label"
        [SmokeWindow]::SendMessage($query,12,[IntPtr]::Zero,'Konak Meydanı') | Out-Null
        [SmokeWindow]::Click($search)
        $deadline=[datetime]::UtcNow.AddSeconds(18)
        do { Start-Sleep -Milliseconds 100; $label=[SmokeWindow]::Text($status) } while($label -eq 'Taranıyor' -and [datetime]::UtcNow -lt $deadline)
        if($label -notmatch '^(Tümü başarısız · 2/2|Kısmen tamamlandı · 1/2|Tamamlandı · 0/2) hata · \d+ kayıt$'){throw "Bad provider status: $label"}
        Write-Output "Actual native public query -> $label"
    }
    [SmokeWindow]::PostMessage($window,16,[IntPtr]::Zero,[IntPtr]::Zero) | Out-Null
    if(!$app.WaitForExit(10000) -or $app.ExitCode -ne 0){throw 'Normal window close failed'}
    Write-Output 'PASS normal native window close and host exit 0'
    Package '--uninstall'
    if((Test-Path $exe) -or !(Test-Path $sentinel)){throw 'Uninstall touched unrelated data'}
    [IO.File]::WriteAllText($exe,'foreign file')
    Package '--install' 1
    Package '--uninstall' 1
    if([IO.File]::ReadAllText($exe) -ne 'foreign file'){throw 'Foreign file changed'}
    Write-Output 'PASS uninstall, unrelated-file preservation, same-name collision handling'
} finally {
    if($app -and !$app.HasExited -and $window) {[SmokeWindow]::PostMessage($window,16,[IntPtr]::Zero,[IntPtr]::Zero)|Out-Null;$app.WaitForExit(5000)|Out-Null}
    $resolved=[IO.Path]::GetFullPath($target)
    if([IO.Path]::GetDirectoryName($resolved).TrimEnd('\') -eq [IO.Path]::GetTempPath().TrimEnd('\') -and [IO.Path]::GetFileName($resolved) -match '^wolf-smoke-[0-9a-f]{32}$' -and (Test-Path -LiteralPath $resolved)) {Remove-Item -LiteralPath $resolved -Recurse -Force}
}
