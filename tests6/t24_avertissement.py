# 6.18.1 : l'avertissement santé bloque l'app jusqu'au « OK », une seule fois par appareil (Chrome headless).
import sys,subprocess,time,os
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else './'
srv=subprocess.Popen([sys.executable,'-m','http.server','8771'],cwd=base,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
n=f=0
def ok(c,m):
  global n,f;n+=1;f+=0 if c else 1;print(('✅ ' if c else '❌ ')+m)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8771/');pg.wait_for_timeout(3000)
    ok(pg.is_visible('#avertissement-sante'),'première ouverture : l’avertissement s’affiche')
    t=pg.inner_text('#avertissement-sante')
    ok('pas un avis médical' in t and 'sante.fr' in t and 'ministère' in t and 'ne peut être tenu responsable' in t,'texte : pas un avis médical, sources officielles, pas de responsabilité')
    # un clic derrière la fenêtre ne passe pas
    vis=pg.evaluate("()=>{const r=document.getElementById('avertissement-sante').getBoundingClientRect();return r.width>=innerWidth&&r.height>=innerHeight}")
    ok(vis,'la fenêtre couvre tout l’écran (impossible d’utiliser l’app sans valider)')
    pg.screenshot(path=os.environ.get('SHOT','/tmp/avertissement.png'))
    pg.click('#avt-ok');pg.wait_for_timeout(300)
    ok(not pg.is_visible('#avertissement-sante'),'« J’ai compris, OK » ferme la fenêtre')
    pg.reload();pg.wait_for_timeout(2500)
    ok(not pg.is_visible('#avertissement-sante'),'rechargement : plus redemandé sur cet appareil')
    pg.evaluate("()=>SRAvertissement.montrer(true)");ok(pg.is_visible('#avertissement-sante'),'relisible depuis le Profil');pg.click('#avt-ok')
    ok(not err,'aucune erreur JavaScript'+(': '+err[0] if err else ''))
    b.close()
finally:
  srv.terminate()
print(f'{n-f}/{n}');sys.exit(1 if f else 0)
