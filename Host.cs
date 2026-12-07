using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

// The browser receives only packaged, read-only files. No provider proxy or filesystem API.
internal static class Host {
    static readonly Assembly App = typeof(Host).Assembly;
    static readonly HashSet<string> Files = new HashSet<string>(App.GetManifestResourceNames().Where(n => !n.EndsWith(".dll",StringComparison.OrdinalIgnoreCase)));
    static readonly string Session = Guid.NewGuid().ToString("N");
    static TcpListener server;

    [STAThread]
    static int Main(string[] args) {
        if(args.Length==1 && args[0]=="--window") {
            AppDomain.CurrentDomain.AssemblyResolve += delegate(object sender,ResolveEventArgs e) {
                var name=new AssemblyName(e.Name).Name+".dll";
                if(name!="Microsoft.Web.WebView2.Core.dll" && name!="Microsoft.Web.WebView2.WinForms.dll") return null;
                using(var input=App.GetManifestResourceStream(name)) using(var bytes=new MemoryStream()) {
                    input.CopyTo(bytes); return Assembly.Load(bytes.ToArray());
                }
            };
            return NativeWindow.Run(new Uri("https://wolf-tracer.invalid/"));
        }
        bool serve = args.Length == 1 && args[0] == "--serve";
        string profile = null;
        try {
            if (serve) {
                server = new TcpListener(IPAddress.Loopback, 0);
                server.Start(16);
                int port = ((IPEndPoint)server.LocalEndpoint).Port;
                string url = "http://127.0.0.1:" + port + "/" + Session + "/";
                var thread = new Thread(delegate() { Accept(port); });
                thread.IsBackground = true;
                thread.Start();
                Console.WriteLine(url);
                Console.Out.Flush();
                Console.ReadLine();
                return 0;
            }
            profile = Path.Combine(Path.GetTempPath(), "WolfTracer-" + Session);
            Directory.CreateDirectory(profile);
            string assets=Directory.CreateDirectory(Path.Combine(profile,"web")).FullName;
            foreach(string file in Files) {
                using(var input=App.GetManifestResourceStream(file))
                using(var dest=File.Create(Path.Combine(assets,file))) input.CopyTo(dest);
            }
            using(var input=App.GetManifestResourceStream("WebView2Loader.dll"))
            using(var dest=File.Create(Path.Combine(profile,"WebView2Loader.dll"))) input.CopyTo(dest);
            var options = new ProcessStartInfo(App.Location, "--window");
            options.WorkingDirectory=profile;
            options.UseShellExecute=false;
            options.RedirectStandardOutput=true;
            options.RedirectStandardError=true;
            options.EnvironmentVariables["PATH"]=profile+Path.PathSeparator+Environment.GetEnvironmentVariable("PATH");
            using(var window=Process.Start(options)) {
                window.OutputDataReceived+=(sender,e)=>{if(e.Data!=null) Console.WriteLine(e.Data);};
                window.ErrorDataReceived+=(sender,e)=>{if(e.Data!=null) Console.Error.WriteLine(e.Data);};
                window.BeginOutputReadLine(); window.BeginErrorReadLine();
                window.WaitForExit(); return window.ExitCode;
            }
        } catch (Exception e) {
            if (serve) Console.Error.WriteLine(e.Message);
            else MessageBox.Show(e.Message, "Wolf Tracer", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        } finally {
            if (server != null) server.Stop();
            if (profile != null) for (int attempt=0; attempt<12 && Directory.Exists(profile); attempt++) {
                try { Directory.Delete(profile,true); }
                catch (IOException) { Thread.Sleep(250); }
                catch (UnauthorizedAccessException) { Thread.Sleep(250); }
            }
        }
    }
    static void Accept(int port) {
        try {
            while(true) {
                var client = server.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(delegate { Serve(client,port); });
            }
        } catch (SocketException) { } catch (ObjectDisposedException) { }
    }
    static void Serve(TcpClient client, int port) {
        try {
            using(client) using(var stream=client.GetStream()) {
                stream.ReadTimeout=3000; stream.WriteTimeout=3000;
                var bytes=new List<byte>(512);
                while (bytes.Count<8192) {
                    int b=stream.ReadByte(); if (b<0) return; bytes.Add((byte)b);
                    int n=bytes.Count;
                    if(n>=4 && bytes[n-4]==13 && bytes[n-3]==10 && bytes[n-2]==13 && bytes[n-1]==10) break;
                }
                string[] lines=Encoding.ASCII.GetString(bytes.ToArray()).Split(new[]{"\r\n"},StringSplitOptions.None);
                string[] request=lines[0].Split(' ');
                bool host=lines.Any(l=>String.Equals(l,"Host: 127.0.0.1:"+port,StringComparison.OrdinalIgnoreCase));
                string prefix="/"+Session+"/";
                string path=request.Length==3?request[1].Split('?')[0]:"";
                string file=path.StartsWith(prefix,StringComparison.Ordinal)?path.Substring(prefix.Length):null;
                if(file=="") file="index.html";
                bool ok=bytes.Count<8192 && host && request[0]=="GET" && file!=null && Files.Contains(file);
                string type=ok?(file.EndsWith(".html")?"text/html; charset=utf-8":file.EndsWith(".css")?"text/css; charset=utf-8":file.EndsWith(".svg")?"image/svg+xml":"text/javascript; charset=utf-8"):"text/plain";
                using(Stream body=ok?App.GetManifestResourceStream(file):new MemoryStream()) {
                    string header="HTTP/1.1 "+(ok?"200 OK":"404 Not Found")+"\r\nContent-Type: "+type+"\r\nContent-Length: "+body.Length+"\r\nConnection: close\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'\r\n\r\n";
                    byte[] head=Encoding.ASCII.GetBytes(header); stream.Write(head,0,head.Length); body.CopyTo(stream);
                }
            }
        } catch (IOException) { } catch (SocketException) { }
    }
}
