# Makes sounds/charging.mp3, the charging tone of the AED. Needs numpy, soundfile and ffmpeg.
import numpy as np, soundfile as sf, subprocess
r=44100; T=2.0; n=int(T*r); t=np.arange(n)/r
def make(name,lo,h,am):
    p=2*np.pi*np.cumsum(lo*(2200/lo)**(t/T))/r
    x=np.sin(p)+sum(g*np.sin(k*p) for k,g in h)
    x*=1-am*(.5+.5*np.sign(np.sin(2*np.pi*100*t))*np.minimum(1,np.abs(np.sin(2*np.pi*100*t))*4))   # 100 Hz rasp
    e=np.ones(n); i=int(.05*r); e[:i]=np.linspace(0,1,i); e[-i:]=np.linspace(1,0,i)
    x*=e; x=x/np.abs(x).max()*.2
    sf.write('charging.wav',x,r)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','charging.wav','-b:a','128k',f'{name}.mp3'],check=True)
    print(name,len(x)/r,'s')
B1=[(2,.3),(3,.22),(4,.1),(5,.08)]
make('sounds/charging',900,B1,.25)
