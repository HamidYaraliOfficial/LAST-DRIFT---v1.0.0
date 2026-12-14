package com.hamidyarali.lastdrift;

import android.app.Activity;
import android.webkit.ValueCallback;

public class BackCb implements ValueCallback<String> {
    private final Activity act;
    public BackCb(Activity a) { act = a; }
    @Override public void onReceiveValue(String v) { if (v == null || v.contains("exit") || v.equals("null")) act.finish(); }
}
