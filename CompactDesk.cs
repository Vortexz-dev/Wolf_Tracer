using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Linq;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

internal sealed class CompactDesk : UserControl {
    readonly ComboBox mode=new ComboBox {Name="Mode",DropDownStyle=ComboBoxStyle.DropDownList,Width=135};
    readonly TextBox query=new TextBox {Name="Query",Width=230,MaxLength=160,AccessibleName="Araştırma ipucu"};
    readonly Button search=new Button {Name="Search",Text="Araştır",AutoSize=true};
    readonly Button sample=new Button {Name="Example",Text="Konak örneği",AutoSize=true};
    readonly Button cancel=new Button {Name="Stop",Text="Durdur",Enabled=false,AutoSize=true};
    readonly Label status=new Label {Name="Status",Text="Beklemede",AutoSize=true,AccessibleName="Tarama durumu"};
    readonly ListView records=new ListView {Name="Results",View=View.Details,FullRowSelect=true,Dock=DockStyle.Fill,AccessibleName="Kaynaklar"};
    readonly Func<string,CancellationToken,Task<string>> retrieve;
    static readonly HttpClient Http=new HttpClient {Timeout=TimeSpan.FromSeconds(10),MaxResponseContentBufferSize=2*1024*1024};
    CancellationTokenSource current;
    public CompactDesk() : this((url, token)=>GetText(url,token)) {}
    static async Task<string> GetText(string url,CancellationToken token) {
        using(var response=await Http.GetAsync(url,token)) {
            response.EnsureSuccessStatusCode(); return await response.Content.ReadAsStringAsync();
        }
    }
    public CompactDesk(Func<string,CancellationToken,Task<string>> fetch) {
        retrieve=fetch; Name="CompactDesk"; Dock=DockStyle.Fill; Padding=new Padding(24);
        BackColor=Color.FromArgb(17,23,31); ForeColor=Color.WhiteSmoke;
        Font=new Font("Segoe UI",10);
        var layout=new TableLayoutPanel {Dock=DockStyle.Fill,ColumnCount=1,RowCount=5};
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize)); layout.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize)); layout.RowStyles.Add(new RowStyle(SizeType.Percent,100));
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize)); Controls.Add(layout);
        layout.Controls.Add(new Label {Text="Yer ve kaynak araştırması",Font=new Font("Segoe UI",18,FontStyle.Bold),AutoSize=true},0,0);
        layout.Controls.Add(new Label {Text="Kamusal bir yer adı, eser veya yayın başlığı girin. Kaynağı açmak için sonuca çift tıklayın.",AutoSize=true,Margin=new Padding(3,6,3,12)},0,1);
        var bar=new FlowLayoutPanel {Dock=DockStyle.Fill,AutoSize=true,WrapContents=true};
        mode.Items.AddRange(new object[]{"Yer / Konum","Kaynak"}); mode.SelectedIndex=0;
        foreach(Control control in new Control[]{mode,query,search,cancel,sample}) { control.ForeColor=SystemColors.ControlText; bar.Controls.Add(control); }
        layout.Controls.Add(bar,0,2); layout.Controls.Add(records,0,3);layout.Controls.Add(status,0,4);
        records.BackColor=Color.FromArgb(24,33,44);records.ForeColor=Color.WhiteSmoke;
        records.Columns.Add("Başlık",280); records.Columns.Add("Kaynak",190);records.Columns.Add("Kanıt / konum",410);
        search.Click+=async (s,e)=>await Run();
        query.KeyDown+=(s,e)=>{if(e.KeyCode==Keys.Enter && search.Enabled){e.SuppressKeyPress=true;search.PerformClick();}};
        cancel.Click+=(s,e)=>{if(current!=null) current.Cancel();};
        mode.SelectedIndexChanged+=(s,e)=>{records.Items.Clear();status.Text="Beklemede";};
        records.ItemActivate+=(s,e)=>{if(records.SelectedItems.Count==1) {
            Uri uri; if(Uri.TryCreate(records.SelectedItems[0].Tag as string,UriKind.Absolute,out uri) && uri.Scheme=="https")
                Process.Start(new ProcessStartInfo(uri.AbsoluteUri){UseShellExecute=true});
        }};
        sample.Click+=(s,e)=>{
            records.Items.Clear();
            if(mode.SelectedIndex==0)Add("Konak Meydanı, İzmir","İzmir İl Kültür ve Turizm Müdürlüğü","Saat Kulesi · 1901-09-01","https://izmir.ktb.gov.tr/TR-77373/saat-kulesi.html");
            else {
                Add("İzmir Saat Kulesi","Wikimedia Commons","Kamera: 2006-03-31 · yükleme: 2006-10-03","https://commons.wikimedia.org/wiki/File:%C4%B0zmir_clock_tower.jpg");
                Add("Kırpılmış kopya","Wikimedia Commons","Türetilmiş dosya: 2009-06-27","https://commons.wikimedia.org/wiki/File:%C4%B0zmir_Clock_Tower.jpg");
            } status.Text="Çevrimdışı örnek · "+records.Items.Count+" kayıt";
        };
    }
    void Add(string title,string source,string details,string url) { records.Items.Add(new ListViewItem(new[]{title,source,details}){Tag=url}); }
    static Dictionary<string,object> Obj(object item) { return item as Dictionary<string,object> ?? new Dictionary<string,object>(); }
    static object Field(Dictionary<string,object> obj,string key) {object value;return obj.TryGetValue(key,out value)?value:null;}
    static IEnumerable<object> Items(object v) { return v is object[]?(object[])v:new object[0]; }
    static string Str(Dictionary<string,object> obj,string key){return Convert.ToString(Field(obj,key));}
    async Task<bool> Collect(string provider,string url,CancellationToken token) {
        try {
            var data=Obj(new JavaScriptSerializer().DeserializeObject(await retrieve(url,token)));
            token.ThrowIfCancellationRequested();
            if(data.ContainsKey("error")) throw new FormatException();
            if(provider=="Wikipedia TR") {
                object rows=Field(Obj(Field(data,"query")),"search");
                if(!(rows is object[]))throw new FormatException();
                foreach(var item in Items(rows).Select(Obj)) {
                    int id; if(!int.TryParse(Str(item,"pageid"),out id)||id<1)continue;
                    Add(Str(item,"title"),provider,"Ansiklopedi kaydı","https://tr.wikipedia.org/?curid="+id);
                }
            } else if(provider=="GeoNames") {
                foreach(var item in Items(Field(data,"results")).Select(Obj)) {
                    int id;if(!int.TryParse(Str(item,"id"),out id)||id<1)continue;
                    Add(Str(item,"name"),provider,Str(item,"country")+" · "+Str(item,"latitude")+", "+Str(item,"longitude"),"https://www.geonames.org/"+id);
                }
            } else {
                object rows=Field(Obj(Field(data,"message")),"items");
                if(!(rows is object[])) throw new FormatException();
                foreach(var item in Items(rows).Select(Obj)) {
                    string doi=Str(item,"DOI"); if(!doi.StartsWith("10.")||!doi.Contains("/")) continue;
                    Add(Convert.ToString(Items(Field(item,"title")).FirstOrDefault()),provider,doi,"https://doi.org/"+doi);
                }
            }
            return true;
        } catch(OperationCanceledException) {if(token.IsCancellationRequested) throw; return false;}
        catch(Exception) {return false;}
    }
    internal async Task Run() {
        if(current!=null)return;
        string term=query.Text.Trim();
        if(term.Length==0){status.Text="Bir arama ipucu girin.";return;}
        string q=Uri.EscapeDataString(term);
        records.Items.Clear();search.Enabled=mode.Enabled=sample.Enabled=false;cancel.Enabled=true;
        var cts=new CancellationTokenSource();current=cts;status.Text="Taranıyor";
        try {
            bool place=mode.SelectedIndex==0;
            var outcomes=await Task.WhenAll(Collect("Wikipedia TR","https://tr.wikipedia.org/w/api.php?action=query&list=search&srlimit=6&format=json&srsearch="+q,cts.Token),
                place?Collect("GeoNames","https://geocoding-api.open-meteo.com/v1/search?count=6&language=tr&name="+q,cts.Token):Collect("Crossref","https://api.crossref.org/works?rows=6&query="+q,cts.Token));
            if(IsDisposed)return;
            cts.Token.ThrowIfCancellationRequested();
            int failed=outcomes.Count(x=>!x);
            status.Text=(failed==outcomes.Length?"Tümü başarısız":failed>0?"Kısmen tamamlandı":"Tamamlandı")+" · "+failed+"/2 hata · "+records.Items.Count+" kayıt";
        } catch(OperationCanceledException) {if(!IsDisposed) status.Text="Durduruldu";}
        finally {
            if(!IsDisposed){search.Enabled=mode.Enabled=sample.Enabled=true;cancel.Enabled=false;}
            current=null;cts.Dispose();
        }
    }
    protected override void Dispose(bool disposing) {if(disposing && current!=null) current.Cancel();base.Dispose(disposing);}
}
