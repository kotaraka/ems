# Makes sounds/shock.mp3, the thud when the AED delivers its shock. Needs numpy, soundfile and ffmpeg.
import numpy as np, soundfile as sf, subprocess
r=44100; g=np.random.default_rng(7)
def low(x,hz):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/r); return np.fft.irfft(X/(1+(f/hz)**4),len(x))
def save(name,x,peak=.6):
    x=np.concatenate([x,np.zeros(int(.05*r))]); x=x/np.abs(x).max()*peak
    sf.write('thud.wav',x,r); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','thud.wav','-b:a','128k',f'sounds/{name}.mp3'],check=True); print(name,round(len(x)/r,2),'s')
n=int(.5*r); t=np.arange(n)/r
# body: a drop from 150 to 55 Hz; overtones so that phone speakers can play it
p=2*np.pi*np.cumsum(55+95*np.exp(-t/.035))/r
body=np.tanh(2.2*np.sin(p)*np.exp(-t/.11))
knock=low(g.standard_normal(n),900)*np.exp(-t/.018); knock/=np.abs(knock).max()
a=body+.45*knock; a*=np.minimum(1,t/.002)
save('shock',a)
