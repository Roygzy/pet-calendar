package org.petcalendar.community;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.*;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;

public class CalendarActivity extends Activity {
    static final String HOST="calendar.invalid", ORIGIN="https://"+HOST;
    WebView web;
    ValueCallback<Uri[]> picker;
    PermissionRequest mic;
    File download;
    FileOutputStream sink;
    boolean saving;
    String filename;
    void note(String cn,String en) {
        runOnUiThread(()->Toast.makeText(this,Locale.getDefault().getLanguage().equals("zh")?cn:en,Toast.LENGTH_LONG).show());
    }
    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        web=new WebView(this);
        setContentView(web);
        if(Build.VERSION.SDK_INT>=30)web.setOnApplyWindowInsetsListener((v,i)->{
            Insets b=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(b.left,b.top,b.right,b.bottom);return WindowInsets.CONSUMED;
        });
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest r){
                Uri u=r.getUrl();
                if(!HOST.equals(u.getHost()))return null;
                String p=u.getPath().substring(1);
                if(p.matches("[A-Za-z0-9_/.-]+")&&!p.contains("..")){
                    String ext=p.substring(p.lastIndexOf('.')+1);
                    String type=ext.equals("js")?"text/javascript":ext.equals("svg")?"image/svg+xml":ext.equals("css")?"text/css":ext.equals("html")?"text/html":ext.equals("png")?"image/png":"application/json";
                    try{
                        Map<String,String> h=new HashMap<>();
                        h.put("Content-Security-Policy","default-src 'self'; script-src 'self'; frame-src 'none'; connect-src https:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src blob: data:");
                        return new WebResourceResponse(type,"UTF-8",200,"OK",h,getAssets().open(p));
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","utf-8",404,"Missing",null,null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest r){
                Uri u=r.getUrl();
                if((ORIGIN+"/index.html").equals(u.toString()))return false;
                if(r.isForMainFrame()&&r.hasGesture()&&"https".equals(u.getScheme())){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){note("请安装浏览器","Install a browser");}
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> callback,FileChooserParams p){
                if(picker!=null)picker.onReceiveValue(null);
                picker=callback;
                Intent choose=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
                try{startActivityForResult(choose,11);}catch(Exception e){picker.onReceiveValue(null);picker=null;}
                return true;
            }
            @Override public void onPermissionRequest(PermissionRequest req){
                if(!ORIGIN.equals(req.getOrigin().toString().replaceAll("/$",""))||!Arrays.asList(req.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)||mic!=null){req.deny();return;}
                if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else{mic=req;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},12);}
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest req){if(mic==req)mic=null;}
        });
        web.addJavascriptInterface(new Export(),"Droid");
        web.loadUrl(ORIGIN+"/index.html");
    }
    @Override public void onRequestPermissionsResult(int code,String[] p,int[] g){
        if(code==12&&mic!=null){
            if(g.length>0&&g[0]==PackageManager.PERMISSION_GRANTED)mic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else mic.deny();
            mic=null;
        }
    }
    public final class Export {
        @JavascriptInterface public void shareCard(String data) {
            try{
                if(data==null||data.length()>2800000)throw new IOException();
                Uri uri=CardProvider.publish(CalendarActivity.this,Base64.decode(data,Base64.DEFAULT));
                Intent share=new Intent(Intent.ACTION_SEND).setType("image/jpeg");
                share.putExtra(Intent.EXTRA_STREAM,uri);
                share.setClipData(ClipData.newUri(getContentResolver(),"Pet Calendar",uri));
                share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(()->{
                    try{startActivity(Intent.createChooser(share,null));}
                    catch(Exception e){note("请先保存图片","Please save the image first");}
                });
            }catch(Exception e){note("请先保存图片","Please save the image first");}
        }
        @JavascriptInterface public void begin(String name)throws IOException{
            if(saving||!name.matches("[^/\\\\]{1,90}\\.(zip|jpg|webm|m4a|md|txt|ics)"))throw new IOException();
            if(sink!=null)sink.close();
            if(download!=null)download.delete();
            download=File.createTempFile("gift",".tmp",getCacheDir());
            filename=name;sink=new FileOutputStream(download);
        }
        @JavascriptInterface public void append(String data)throws IOException{
            if(sink==null||data.length()>600000||download.length()>120000000)throw new IOException();
            sink.write(Base64.decode(data,Base64.DEFAULT));
        }
        @JavascriptInterface public void finish()throws IOException{
            sink.close();sink=null;saving=true;
            String type=filename.endsWith(".ics")?"text/calendar":filename.endsWith(".zip")?"application/zip":filename.endsWith(".jpg")?"image/jpeg":filename.endsWith(".m4a")?"audio/mp4":filename.endsWith(".webm")?"audio/webm":"text/plain";
            runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE,filename),13));
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code==11&&picker!=null){
            ArrayList<Uri> list=new ArrayList<>();
            if(result==RESULT_OK&&data!=null){
                ClipData clip=data.getClipData();
                if(clip!=null)for(int i=0;i<Math.min(4,clip.getItemCount());i++)list.add(clip.getItemAt(i).getUri());
                else list.add(data.getData());
            }
            list.removeIf(u->u==null||!"content".equals(u.getScheme()));
            picker.onReceiveValue(list.isEmpty()?null:list.toArray(new Uri[0]));picker=null;
        }
        if(code==13&&saving&&download!=null){
            new Thread(()->{
                try{
                    if(result!=RESULT_OK||data==null||data.getData()==null)return;
                    try(InputStream in=new FileInputStream(download);OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
                        byte[] buf=new byte[65536];int count;
                        while((count=in.read(buf))!=-1)out.write(buf,0,count);
                    }
                    note("已保存到文件","Saved to files");
                }catch(Exception ex){note("保存失败","Could not save");}
                finally{download.delete();saving=false;}
            }).start();
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("if(document.querySelector('dialog').open){dismiss();true}else{false}",v->{if(!"true".equals(v))finish();});
    }
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
