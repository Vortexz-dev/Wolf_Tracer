using System;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;

internal static class Setup {
    const string Product = "WolfTracer.exe";
    static Stream Payload() { return typeof(Setup).Assembly.GetManifestResourceStream(Product); }
    static string Digest(Stream stream) {
        using (var hash = SHA256.Create()) return Convert.ToBase64String(hash.ComputeHash(stream));
    }
    static bool Matches(string path) {
        using (var src=Payload()) using (var dst=File.OpenRead(path)) return Digest(src)==Digest(dst);
    }
    [STAThread]
    static int Main(string[] args) {
        bool interactive=args.Length==0;
        try {
            string target;
            bool remove;
            if (interactive) {
                Application.EnableVisualStyles();
                var choice=MessageBox.Show("Kurmak için Evet, kaldırmak için Hayır seçin.","Wolf Tracer Masaüstü",MessageBoxButtons.YesNoCancel,MessageBoxIcon.Question);
                if(choice==DialogResult.Cancel) return 0;
                remove=choice==DialogResult.No;
                using(var dialog=new FolderBrowserDialog()) {
                    dialog.Description="Wolf Tracer uygulama klasörünü seçin. Dosya buraya yerleştirilir.";
                    dialog.SelectedPath=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                    if(dialog.ShowDialog()!=DialogResult.OK) return 0;
                    target=Path.Combine(dialog.SelectedPath,"Wolf Tracer");
                }
            } else {
                if(args.Length!=2 || (args[0]!="--install" && args[0]!="--uninstall"))
                    throw new ArgumentException("WolfTracerSetup.exe --install|--uninstall <klasör>");
                remove=args[0]=="--uninstall"; target=args[1];
            }
            target=Path.GetFullPath(target);
            string path=Path.Combine(target,Product);
            if(File.Exists(path) && !Matches(path))
                throw new IOException("Hedefte farklı içerikli WolfTracer.exe var. Başka bir klasör seçin.");
            if(remove) {
                if(File.Exists(path)) File.Delete(path);
            } else if(!File.Exists(path)) {
                Directory.CreateDirectory(target);
                string tmp=Path.Combine(target,Guid.NewGuid().ToString("N")+".tmp");
                try {
                    using(var dest=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                    using(var src=Payload()) src.CopyTo(dest);
                    if(!Matches(tmp)) throw new IOException("Paket doğrulaması başarısız.");
                    File.Move(tmp,path);
                } finally { if(File.Exists(tmp)) File.Delete(tmp); }
            }
            if(interactive) MessageBox.Show(remove?"Kaldırıldı.":"Kuruldu. Uygulamayı şu dosyadan açabilirsiniz:\n"+path,"Wolf Tracer");
            return 0;
        } catch(Exception e) {
            if(interactive) MessageBox.Show(e.Message,"Wolf Tracer",MessageBoxButtons.OK,MessageBoxIcon.Error);
            else Console.Error.WriteLine(e.Message);
            return 1;
        }
    }
}
