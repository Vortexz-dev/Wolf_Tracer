using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class NativeWindow {
    static void Status(Form form, string message) {
        form.Text="Wolf Tracer — "+message;
        Console.WriteLine(form.Handle.ToInt64()+" "+message);
        Console.Out.Flush();
    }
    public static int Run(Uri origin) {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        using(var form=new Form())
        using(var web=new WebView2()) {
            form.Text="Wolf Tracer — Açılıyor";
            form.Size=new Size(1190,820);
            form.MinimumSize=new Size(650,460);
            form.StartPosition=FormStartPosition.CenterScreen;
            form.BackColor=Color.FromArgb(9,13,19);
            web.Dock=DockStyle.Fill;
            var tabs=new TabControl {Dock=DockStyle.Fill};
            var deskTab=new TabPage("Araştırma");
            var richTab=new TabPage("Ayrıntılı çalışma alanı");
            deskTab.Controls.Add(new CompactDesk()); richTab.Controls.Add(web);
            tabs.TabPages.Add(deskTab); tabs.TabPages.Add(richTab);
            form.Controls.Add(tabs);
            form.Shown+=delegate { Status(form,"Yer ve Kaynak"); };
            bool started=false;
            tabs.SelectedIndexChanged+=async delegate {
                if(started || tabs.SelectedTab!=richTab)return;
                started=true;
                string problem="Ayrıntılı görünüm açılamadı. Araştırma sekmesi kullanılabilir.";
                var notice=new Label {Text="Ayrıntılı çalışma alanı açılıyor…",AutoSize=true,Padding=new Padding(10)};
                richTab.Controls.Add(notice); notice.BringToFront();
                var deadline=new System.Windows.Forms.Timer {Interval=6000};
                bool completed=false;
                Action<string> complete=detail=>{
                    if(completed || form.IsDisposed || form.Disposing) return;
                    completed=true;
                    deadline.Stop();
                    if(detail==null) {
                        notice.Visible=false;
                    } else {
                        web.Visible=false;
                        notice.Text=problem+" "+detail;
                        notice.Visible=true;
                        notice.BringToFront();
                    }
                    Status(form,"Yer ve Kaynak");
                };
                deadline.Tick+=delegate {complete("Başlatma zaman aşımına uğradı.");};
                richTab.Disposed+=delegate {deadline.Dispose();};
                deadline.Start();
                try {
                    Status(form,"Başlatılıyor");
                    var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Environment.CurrentDirectory,"profile"));
                    if(completed || form.IsDisposed || form.Disposing) return;
                    await web.EnsureCoreWebView2Async(env);
                    if(completed || form.IsDisposed || form.Disposing) return;
                    web.CoreWebView2.SetVirtualHostNameToFolderMapping(origin.Host,Path.Combine(Environment.CurrentDirectory,"web"),CoreWebView2HostResourceAccessKind.Deny);
                    web.CoreWebView2.Settings.AreHostObjectsAllowed=false;
                    web.CoreWebView2.Settings.IsWebMessageEnabled=false;
                    web.CoreWebView2.NewWindowRequested+=(sender,e)=>{
                        e.Handled=true;
                        Uri link;
                        if(e.IsUserInitiated && Uri.TryCreate(e.Uri,UriKind.Absolute,out link) && link.Scheme=="https")
                            Process.Start(new ProcessStartInfo(link.AbsoluteUri){UseShellExecute=true});
                    };
                    web.CoreWebView2.NavigationStarting+=(sender,e)=>{
                        Uri target;
                        if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out target) || !origin.IsBaseOf(target)) e.Cancel=true;
                    };
                    web.NavigationCompleted+=async (sender,e)=>{
                        if(completed || form.IsDisposed || form.Disposing) return;
                        if(!e.IsSuccess) { complete("Yükleme hatası: "+e.WebErrorStatus); return; }
                        try {
                            string modes=await web.ExecuteScriptAsync("document.querySelectorAll('#modes button').length");
                            complete(modes=="2" ? null : "Araştırma modları yüklenemedi.");
                        } catch(Exception ex) {
                            complete("Yükleme hatası: "+ex.Message);
                        }
                    };
                    web.Source=new Uri(origin,"index.html");
                } catch(Exception ex) {
                    complete(ex.Message);
                }
            };
            Application.Run(form);
        }
        return 0;
    }
}
