import base64, hashlib, hmac, json, os, pathlib, secrets, subprocess, time, urllib.request, urllib.error
key=os.environ["SYNC_KEY"].strip().encode()
assert len(key)>=32
url="https://sjsjsj.top/sjsj-deploy.php"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect)
def call(d):
    body=json.dumps(d,separators=(",",":")).encode()
    assert len(body)<=6000000
    for attempt in range(4):
        t=str(int(time.time())); n=secrets.token_hex(16)
        sig=hmac.new(key,(t+"\n"+n+"\n").encode()+body,hashlib.sha256).hexdigest()
        req=urllib.request.Request(url,data=body,headers={"X-Sync-Time":t,"X-Sync-Nonce":n,"X-Sync-Signature":sig,"Content-Type":"application/json"})
        try:
            with opener.open(req,timeout=45) as r: result=json.load(r)
            if result.get("ok") is not True: raise RuntimeError("Receiver rejected request")
            return result
        except urllib.error.HTTPError as e:
            if e.code not in (429,502,503,504) or attempt==3: raise
        except (urllib.error.URLError,TimeoutError):
            if attempt==3: raise
        time.sleep(2**attempt)
if call({"op":"version"}).get("version") != 2: raise RuntimeError("Receiver v2 required")
# Never publish the branch homepage or reconcile the site manifest in preview.
preview = os.environ.get("GITHUB_REF") != "refs/heads/main"
roots={"index.html","style.css","sw.js"}
dirs={"assets","scripts","media","gallery","admin","downloads"}
paths=[]
for p in subprocess.check_output(["git","ls-files","-z"]).decode().split("\0"):
    if p and (p in roots or p.split("/")[0] in dirs):
        f=pathlib.Path(p)
        if preview and (f.parent != pathlib.Path("scripts/preview/crystal") or f.suffix not in {".css",".js",".html"}):
            continue
        if f.is_symlink() or not f.is_file(): raise RuntimeError("Unexpected file "+p)
        b=f.read_bytes()
        if len(b)>4400000: raise RuntimeError("File too large "+p)
        paths.append((p,b,hashlib.sha256(b).hexdigest()))
paths.sort(key=lambda x:(x[0] in roots, x[0]=="index.html",x[0]=="sw.js",x[0]))
changed=[]
for p,b,s in paths:
    if call({"op":"hash","path":p}).get("sha")!=s: changed.append((p,b,s))
print("Changed:",len(changed),"of",len(paths),flush=True)
for p,b,s in changed:
    if call({"op":"put","path":p,"sha":s,"data":base64.b64encode(b).decode()}).get("sha")!=s: raise RuntimeError("Upload verification failed "+p)
    print("Uploaded",p,flush=True)
for p,b,s in paths:
    if call({"op":"hash","path":p}).get("sha")!=s: raise RuntimeError("Final verification failed "+p)
print("All",len(paths),"files verified",flush=True)

if preview:
    if not paths: raise RuntimeError("Empty preview")
    print("Preview only, site manifest unchanged")
    raise SystemExit(0)
manifest=call({"op":"manifest","files":{p:s for p,b,s in paths}})
if manifest.get("managed")!=len(paths): raise RuntimeError("Manifest verification failed")
print("Managed files:",manifest["managed"],"Removed:",manifest.get("removed"),flush=True)
