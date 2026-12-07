using System;
using System.Drawing;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

class DeskContracts {
    [System.Runtime.InteropServices.DllImport("user32.dll")]
    static extern IntPtr SendMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
    static void Click(Button button){SendMessage(button.Handle,245,IntPtr.Zero,IntPtr.Zero);}
    static string scenario;
    static async Task<string> Fixture(string address,CancellationToken token) {
        await Task.Delay(scenario=="stop"?3000:15,token);
        string host=new Uri(address).Host;
        if(scenario=="failed" || (scenario=="mixed" && host=="tr.wikipedia.org")) throw new Exception("Fixture HTTP 503");
        bool empty=scenario=="empty";
        if(host=="tr.wikipedia.org") return empty?"{\"query\":{\"search\":[]}}":"{\"query\":{\"search\":[{\"pageid\":15,\"title\":\"Konak Meydanı\"}]}}";
        if(host=="api.crossref.org") return empty?"{\"message\":{\"items\":[]}}":"{\"message\":{\"items\":[{\"DOI\":\"10.1234/sample\",\"title\":[\"Yerleşim çalışması\"]}]}}";
        if(host=="geocoding-api.open-meteo.com") return empty?"{\"generationtime_ms\":1}":"{\"results\":[{\"id\":17,\"name\":\"Konak\",\"latitude\":38.4,\"longitude\":27.1,\"country\":\"Türkiye\"}]}";
        throw new Exception("Unexpected provider: "+host);
    }
    static T Find<T>(Control root,string name) where T:Control {
        return (T)root.Controls.Find(name,true)[0];
    }
    [STAThread]
    static int Main() { try {return Execute();}catch(Exception e){Console.Error.WriteLine(e);return 1;}}
    static int Execute() {
        using(var form=new Form {ShowInTaskbar=false,Opacity=0}) using(var desk=new CompactDesk(Fixture)) {
            form.Controls.Add(desk);form.Show();
            var mode=Find<ComboBox>(desk,"Mode");var query=Find<TextBox>(desk,"Query");
            var search=Find<Button>(desk,"Search");var status=Find<Label>(desk,"Status");var list=Find<ListView>(desk,"Results");
            int cases=0;
            for(int m=0;m<2;m++) {
                mode.SelectedIndex=m;query.Text="Konak";
                foreach(string input in new[]{"complete","failed","empty","mixed","stop"}) {
                    scenario=input;var job=desk.Run();
                    Application.DoEvents();
                    if(input=="stop")Click(Find<Button>(desk,"Stop"));
                    DateTime deadline=DateTime.UtcNow.AddSeconds(3);
                    while(!job.IsCompleted && DateTime.UtcNow<deadline) {Application.DoEvents();Thread.Sleep(5);}
                    if(!job.IsCompleted)throw new Exception("UI search timed out");job.GetAwaiter().GetResult();
                    string expected=input=="failed"?"Tümü başarısız · 2/2 hata · 0 kayıt":input=="mixed"?"Kısmen tamamlandı · 1/2 hata · 1 kayıt":input=="stop"?"Durduruldu":input=="empty"?"Tamamlandı · 0/2 hata · 0 kayıt":"Tamamlandı · 0/2 hata · 2 kayıt";
                    if(status.Text!=expected) throw new Exception(mode.Text+" "+input+": "+status.Text);
                    if(input=="complete" || input=="mixed") {
                        string provider=m==0?"GeoNames":"Crossref";
                        bool matched=false;
                        foreach(ListViewItem row in list.Items) if(row.SubItems[1].Text==provider && Convert.ToString(row.Tag).StartsWith("https://")) matched=true;
                        if(!matched) throw new Exception("Missing provider link "+provider);
                    }
                    Console.WriteLine("PASS "+mode.Text+" "+input+": "+status.Text);cases++;
                }
            }
            Console.WriteLine(cases+" native UI/provider contract cases passed");
        }
        return 0;
    }
}
