.class public Lcom/hamidyarali/lastdrift/AssetClient;
.super Landroid/webkit/WebViewClient;
.source "AssetClient.java"

.field private final ctx:Landroid/content/Context;

.method public constructor <init>(Landroid/content/Context;)V
    .locals 0
    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V
    iput-object p1, p0, Lcom/hamidyarali/lastdrift/AssetClient;->ctx:Landroid/content/Context;
    return-void
.end method

.method private static mime(Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    const-string v0, ".html"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n0
    const-string v0, "text/html"
    return-object v0
    :n0
    const-string v0, ".js"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n1
    const-string v0, "application/javascript"
    return-object v0
    :n1
    const-string v0, ".css"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n2
    const-string v0, "text/css"
    return-object v0
    :n2
    const-string v0, ".png"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n3
    const-string v0, "image/png"
    return-object v0
    :n3
    const-string v0, ".svg"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n4
    const-string v0, "image/svg+xml"
    return-object v0
    :n4
    const-string v0, ".woff2"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n5
    const-string v0, "font/woff2"
    return-object v0
    :n5
    const-string v0, ".json"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n6
    const-string v0, "application/json"
    return-object v0
    :n6
    const-string v0, "application/octet-stream"
    return-object v0
.end method

.method private err(I)Landroid/webkit/WebResourceResponse;
    .locals 5
    const/4 v0, 0x0
    new-array v0, v0, [B
    new-instance v1, Ljava/io/ByteArrayInputStream;
    invoke-direct {v1, v0}, Ljava/io/ByteArrayInputStream;-><init>([B)V
    new-instance v2, Landroid/webkit/WebResourceResponse;
    const-string v3, "text/plain"
    const-string v4, "utf-8"
    invoke-direct {v2, v3, v4, v1}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    const-string v3, "Blocked"
    invoke-virtual {v2, p1, v3}, Landroid/webkit/WebResourceResponse;->setStatusCodeAndReasonPhrase(ILjava/lang/String;)V
    return-object v2
.end method

.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .locals 8
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;
    move-result-object v0
    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;
    move-result-object v1
    const-string v2, "appassets.androidplatform.net"
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v3
    if-nez v3, :ok
    const/16 v4, 0x193
    invoke-direct {p0, v4}, Lcom/hamidyarali/lastdrift/AssetClient;->err(I)Landroid/webkit/WebResourceResponse;
    move-result-object v0
    return-object v0
    :ok
    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;
    move-result-object v1
    if-eqz v1, :root
    const-string v2, "/"
    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v3
    if-eqz v3, :haspath
    :root
    const-string v1, "/index.html"
    :haspath
    const/4 v2, 0x1
    invoke-virtual {v1, v2}, Ljava/lang/String;->substring(I)Ljava/lang/String;
    move-result-object v1
    new-instance v2, Ljava/lang/StringBuilder;
    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V
    const-string v3, "www/"
    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v2
    :try_start
    iget-object v3, p0, Lcom/hamidyarali/lastdrift/AssetClient;->ctx:Landroid/content/Context;
    invoke-virtual {v3}, Landroid/content/Context;->getAssets()Landroid/content/res/AssetManager;
    move-result-object v3
    invoke-virtual {v3, v2}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;
    move-result-object v3
    :try_end
    .catch Ljava/io/IOException; {:try_start .. :try_end} :nf
    invoke-static {v1}, Lcom/hamidyarali/lastdrift/AssetClient;->mime(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v4
    new-instance v5, Landroid/webkit/WebResourceResponse;
    const-string v6, "utf-8"
    invoke-direct {v5, v4, v6, v3}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    return-object v5
    :nf
    const/16 v4, 0x194
    invoke-direct {p0, v4}, Lcom/hamidyarali/lastdrift/AssetClient;->err(I)Landroid/webkit/WebResourceResponse;
    move-result-object v0
    return-object v0
.end method
