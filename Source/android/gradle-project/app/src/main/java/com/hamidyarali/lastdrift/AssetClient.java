package com.hamidyarali.lastdrift;

import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;

public class AssetClient extends WebViewClient {
    private final Context ctx;
    public AssetClient(Context c) { ctx = c; }
    private WebResourceResponse err(int code) {
        WebResourceResponse r = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        r.setStatusCodeAndReasonPhrase(code, "Blocked"); return r;
    }
    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html"; if (p.endsWith(".js")) return "application/javascript"; if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".png")) return "image/png"; if (p.endsWith(".svg")) return "image/svg+xml"; if (p.endsWith(".woff2")) return "font/woff2"; if (p.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!"appassets.androidplatform.net".equals(u.getHost())) return err(403);
        String p = u.getPath(); if (p == null || p.equals("/")) p = "/index.html"; p = p.substring(1);
        try { InputStream in = ctx.getAssets().open("www/" + p); return new WebResourceResponse(mime(p), "utf-8", in); }
        catch (IOException e) { return err(404); }
    }
}
