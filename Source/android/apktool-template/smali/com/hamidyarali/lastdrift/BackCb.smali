.class public Lcom/hamidyarali/lastdrift/BackCb;
.super Ljava/lang/Object;
.implements Landroid/webkit/ValueCallback;
.source "BackCb.java"

.field private final act:Landroid/app/Activity;

.method public constructor <init>(Landroid/app/Activity;)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/hamidyarali/lastdrift/BackCb;->act:Landroid/app/Activity;
    return-void
.end method

.method public onReceiveValue(Ljava/lang/Object;)V
    .locals 3
    if-nez p1, :check
    goto :quit
    :check
    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;
    move-result-object v0
    const-string v1, "exit"
    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z
    move-result v2
    if-nez v2, :quit
    const-string v1, "null"
    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v2
    if-nez v2, :quit
    return-void
    :quit
    iget-object v0, p0, Lcom/hamidyarali/lastdrift/BackCb;->act:Landroid/app/Activity;
    invoke-virtual {v0}, Landroid/app/Activity;->finish()V
    return-void
.end method
