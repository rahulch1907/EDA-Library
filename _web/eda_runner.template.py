#!/usr/bin/env python3
"""Rahul's EDA Library v17. Run the original, fixed sample programs locally.
Python 3.9+ on Linux or WSL. No pip packages. Use -I -B when launching.
"""
import argparse, base64, datetime, hashlib, hmac, io, json, os, platform
from pathlib import Path
import secrets, shutil, signal, subprocess, sys, tempfile, threading, time, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# Filled by the release build or the portable-job exporter.
BUNDLE = json.loads(base64.b64decode("___PAYLOAD___"))
PACKS = {item["key"]:item for item in BUNDLE["packs"]}
ROOT = Path(__file__).resolve().parent.parent
HASH = BUNDLE.get("pageHash")
LIMIT = 65536
LOCK = threading.Lock()
VERS = "eda.run/4"
TIMEOUT = 8

def stamp():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00","Z")

def system_info():
    dist = os.environ.get("WSL_DISTRO_NAME")
    kind = "WSL" if dist or "microsoft" in platform.release().lower() else "Linux"
    tools = {name:bool(shutil.which(name)) for name in
             ["bash","tclsh","yosys","openroad","sta","klayout","ngspice","Xyce","iverilog","verilator","netgen","magic","docker"]}
    return {"system":kind, "distro":(dist or platform.system())[:80],
            "python":platform.python_version(),"tools":tools,"count":len(PACKS)}

def checked_bytes(p):
    if "embedded" in p:
        raw = base64.b64decode(p["embedded"],validate=True)
    else:
        path = ROOT / p["path"]
        if not path.is_file():
            raise ValueError("Missing archive. Extract the complete V17 ZIP and keep the folder structure.")
        with path.open("rb") as f:
            raw = f.read(p["bytes"]+1)
    if len(raw)!=p["bytes"] or hashlib.sha256(raw).hexdigest()!=p["sha256"]:
        raise ValueError("Package checksum mismatch. Restore the original release archive.")
    return raw

def validate(item):
    if type(item)!=dict or set(item) not in ({"key","mode"},{"key","mode","input"}):
        raise ValueError("Expected only key, mode and optional lab input.")
    key = item["key"]
    if type(key)!=str or key not in PACKS:
        raise ValueError("Choose a built-in runnable package.")
    if item["mode"] not in ("both","sample","alternate","custom"):
        raise ValueError("Unknown run mode.")
    if item["mode"]=="custom":
        v = item.get("input")
        if not PACKS[key]["lab"] or type(v)!=str or not v.strip() or len(v.encode())>LIMIT or "\x00" in v:
            raise ValueError("Use a supported lab and 1 to 65,536 bytes of text.")
    elif "input" in item:
        raise ValueError("Only custom mode accepts lab data.")
    return PACKS[key]

def execute(script, filename, directory, language):
    if language=="Python":
        cmd = [sys.executable,"-I","-B",script,filename]
    elif language=="Bash":
        cmd = ["/usr/bin/bash","--noprofile","--norc",script,filename]
    elif language=="Tcl":
        cmd = ["/usr/bin/tclsh",script,filename]
    else:
        raise ValueError("Unknown interpreter.")
    if not os.path.isfile(cmd[0]):
        raise ValueError(language+" is missing. See Environment for setup instructions.")
    env={"HOME":str(directory),"PATH":"/usr/bin:/bin","LANG":"C.UTF-8","LC_ALL":"C.UTF-8","TMPDIR":str(directory)}
    with tempfile.TemporaryFile() as out,tempfile.TemporaryFile() as err:
        child = subprocess.Popen(cmd,cwd=directory,stdin=subprocess.DEVNULL,stdout=out,stderr=err,
                                 env=env,start_new_session=True)
        try:
            code=child.wait(timeout=TIMEOUT)
        except subprocess.TimeoutExpired:
            try: os.killpg(child.pid, signal.SIGKILL)
            except ProcessLookupError: pass
            child.wait()
            raise ValueError("Time limit exceeded for this example.")
        out.seek(0)
        err.seek(0)
        result = out.read(LIMIT+1)
        if len(result)>LIMIT:
            raise ValueError("Output exceeds 64 KiB. Use a smaller input.")
        return code, result.decode("utf-8","replace"),err.read(4096).decode("utf-8","replace")

def run_one(item):
    p=validate(item)
    started=time.monotonic()
    row={"key":p["key"],"mode":item["mode"],"sha256":p["sha256"],"tests":[],"status":"error","message":""}
    modes=("sample","alternate") if item["mode"]=="both" else [item["mode"]]
    try:
        with zipfile.ZipFile(io.BytesIO(checked_bytes(p))) as package, tempfile.TemporaryDirectory(prefix="eda-v4-") as td:
            folder=Path(td)
            script=p["entry"]
            (folder/script).write_bytes(package.read(script))
            for mode in modes:
                name=p["other"] if mode=="alternate" else p["sample"]
                if mode=="custom":
                    data=item["input"].encode("utf8")
                    target=None
                else:
                    data=package.read(name)
                    target=package.read("alternate-expected.txt" if mode=="alternate" else "expected.txt").decode()
                (folder/name).write_bytes(data)
                s=time.monotonic()
                code,actual,error=execute(script,name,folder,p["language"])
                state="error" if code else "computed" if target is None else "match" if actual==target else "different"
                row["tests"].append({"example":mode,"status":state,"ms":round(1000*(time.monotonic()-s)),
                    "code":code,"out":actual,"expected":target,"error":error,"inputHash":hashlib.sha256(data).hexdigest()})
        row["status"]=next(s for s in ["error","different","computed","match"] if any(x["status"]==s for x in row["tests"]))
    except (ValueError,OSError,KeyError,zipfile.BadZipFile,RuntimeError) as e:
        row["message"]=str(e)[:500]
    row["ms"]=round(1000*(time.monotonic()-started))
    return row

def run_job(jobs):
    if not jobs or len(jobs)>len(PACKS):
        raise ValueError("Select one or more packages.")
    report={"schema":VERS,"started":stamp(),"environment":system_info(),"rows":[],"source":"terminal"}
    for i,item in enumerate(jobs):
        result=run_one(item)
        print("[%d/%d] %-10s %s"%(i+1,len(jobs),result["status"],item["key"]),flush=True)
        report["rows"].append(result)
    report["finished"]=stamp()
    return report

def write_report(report,path):
    # Exclusive creation keeps earlier runs intact.
    with path.open("x",encoding="utf8") as f:
        json.dump(report,f,ensure_ascii=False,indent=2)
        f.write("\n")

class Local(BaseHTTPRequestHandler):
    server_version="EDA4"
    sys_version=""
    def log_message(self,*args): pass

    def reply(self,status,obj):
        page=isinstance(obj,bytes)
        content=obj if page else json.dumps(obj,ensure_ascii=True).encode()
        self.send_response(status)
        self.send_header("Content-Type",("text/html" if page else "application/json")+"; charset=utf-8")
        self.send_header("Content-Length",str(len(content)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(content)

    def trusted_host(self):
        return self.headers.get_all("Host")==[self.server.host]

    def do_GET(self):
        if not self.trusted_host() or self.path not in ("/","/index.html"):
            return self.reply(404,{"error":"Unavailable"})
        return self.reply(200,self.server.page)

    def do_POST(self):
        if (not self.trusted_host() or self.headers.get("Origin")!="http://"+self.server.host
            or not hmac.compare_digest(self.headers.get("X-EDA-Session","").encode(), self.server.session.encode())):
            return self.reply(403,{"error":"Reopen the launch link shown in your WSL terminal."})
        if self.path not in ("/v4/info","/v4/run","/v4/native"):
            return self.reply(404,{"error":"Unknown operation."})
        if self.headers.get_content_type()!="application/json" or self.headers.get("Transfer-Encoding"):
            return self.reply(415,{"error":"Use JSON requests."})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 1<=n<=400000:
                raise ValueError("Request too large or empty.")
            item=json.loads(self.rfile.read(n))
            if self.path=="/v4/info":
                return self.reply(200,system_info())
            if self.path=="/v4/native":
                if (not BUNDLE.get("native") or type(item)!=dict or set(item)!={"job"} or
                    item["job"] not in ["controls","inventory","klayout","magic","netgen","ngspice","sky130","yosys","openroad","sky130-view","gf180-view","ihp-view"]):
                    return self.reply(400,{"error":"Select a fixed local check."})
            else:
                validate(item)
        except (TypeError,ValueError,RecursionError):
            return self.reply(400,{"error":"Choose a bundled program and valid input up to 64 KiB."})
        if not LOCK.acquire(False):
            return self.reply(409,{"error":"Another run is active. Retry when it finishes."})
        try:
            if self.path=="/v4/native":
                try:
                    proc=subprocess.run([sys.executable,"-I","-B","-c",BUNDLE["native"],item["job"]],
                          capture_output=True,timeout=90,stdin=subprocess.DEVNULL)
                    result=json.loads(proc.stdout)
                except (ValueError,subprocess.TimeoutExpired,OSError):
                    return self.reply(500,{"error":"The local tool did not return a valid report."})
                return self.reply(200,result)
            self.reply(200,run_one(item))
        finally:
            LOCK.release()

class Loopback(ThreadingHTTPServer):
    daemon_threads=True
    def get_request(self):
        sock,addr=super().get_request()
        sock.settimeout(25)
        return sock,addr

def launch(port, auto):
    if not HASH: raise ValueError("Use the ZIP edition to start the interactive session.")
    page=(ROOT/"index.html").read_bytes()
    if hashlib.sha256(page).hexdigest()!=HASH:
        raise ValueError("The V17 page has changed. Use the original index.html and matching launcher.")
    with Loopback(("127.0.0.1",port),Local) as server:
        server.page=page
        server.host="127.0.0.1:"+str(server.server_port)
        server.session=secrets.token_hex(24)
        url="http://"+server.host+"/#eda="+server.session
        print("Rahul's EDA Library v17  |  "+system_info()["distro"],flush=True)
        print("Open this private link on this PC. Keep the link to yourself.\n"+url,flush=True)
        print("Keep this terminal open. Press Ctrl+C to stop the local runner.",flush=True)
        if auto:
            start=Path("/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe")
            if start.is_file():
                try:
                    subprocess.Popen([str(start),"-NoProfile","-NonInteractive","-Command","Start-Process '"+url+"'"],
                                     stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                except OSError: pass
        try: server.serve_forever()
        except KeyboardInterrupt: print("\nSession closed.")

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument("--serve",action="store_true",help="Start a private browser session on this computer")
    mode.add_argument("--all",action="store_true",help="Check both fixtures for each bundled job")
    mode.add_argument("--info",action="store_true",help="List local interpreter and EDA tool availability")
    parser.add_argument("--port",type=int,default=8765,help="Local port for --serve. Use 0 for an available port")
    parser.add_argument("--open",action="store_true",help="Open the Windows browser when under WSL")
    parser.add_argument("--report",type=Path,help="Write a new JSON file here. An existing file is never overwritten")
    args=parser.parse_args()
    if sys.version_info < (3,9) or sys.platform!="linux":
        parser.error("Use Python 3.9+ inside Ubuntu or another Linux distribution.")
    if args.info:
        print(json.dumps(system_info(),indent=2));return 0
    if args.serve:
        if not 0<=args.port<=65535:parser.error("Choose a port from 0 to 65535.")
        launch(args.port,args.open);return 0
    jobs=[{"key":key,"mode":"both"} for key in PACKS] if args.all else BUNDLE.get("jobs")
    if not jobs:
        parser.error("Use --serve, --info or --all.")
    report=run_job(jobs)
    dest=args.report or Path.cwd()/("EDA-results-"+datetime.datetime.now().strftime("%Y%m%d-%H%M%S")+"-"+secrets.token_hex(2)+".json")
    write_report(report,dest)
    print("Open Run center and import",dest)
    return int(any(row["status"] in ("different","error") for row in report["rows"]))

if __name__=="__main__":
    try: sys.exit(main())
    except (OSError,ValueError) as e:
        sys.exit(str(e)+"\nCheck the setup notes. If the port is busy, use --serve --port 0.")

