package com.hamidyarali.lastdrift;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Single-activity WebView shell. Content is served from assets/www via https://appassets.androidplatform.net/ (no network). */
public class MainActivity extends Activity {
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFF06243F);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false); s.setBuiltInZoomControls(false);
        web.setLongClickable(false); web.setHapticFeedbackEnabled(false); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new AssetClient(this));
        web.addJavascriptInterface(new Bridge(this), "AndroidBridge");
        setContentView(web);
        web.loadUrl("https://appassets.androidplatform.net/index.html");
    }
    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(0x1706);
    }
    @Override public void onBackPressed() { web.evaluateJavascript("(window.__ic&&window.__ic.back)?window.__ic.back():'exit'", new BackCb(this)); }
    @Override protected void onPause() { super.onPause(); if (web != null) { web.evaluateJavascript("window.__ic&&window.__ic.pause&&window.__ic.pause()", null); web.onPause(); } }
    @Override protected void onResume() { super.onResume(); if (web != null) { web.onResume(); web.evaluateJavascript("window.__ic&&window.__ic.resume&&window.__ic.resume()", null); } }
    @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }
}
