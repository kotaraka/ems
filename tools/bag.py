# Makes sounds/bag-in.mp3 (air while the bag is squeezed) and sounds/bag-out.mp3 (the bag refilling).
# Needs numpy, soundfile and ffmpeg. js/ui/sound.js fades bag-in with the button.
import numpy as np, soundfile as sf, subprocess
r=44100; g=np.random.default_rng(4)
def band(n,lo,hi,tilt):
    f=np.fft.rfftfreq(n,1/r); X=np.fft.rfft(g.standard_normal(n))
    m=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4)*(np.maximum(f,100)/1000)**tilt
    x=np.fft.irfft(X*m,n); return x/np.sqrt((x**2).mean())
def env(n,a,b):
    e=np.ones(n); i=int(a*r); j=int(b*r); e[:i]=np.sin(np.linspace(0,np.pi/2,i))**2; e[-j:]=np.cos(np.linspace(0,np.pi/2,j))**2; return e
def squeeze(s=1.0):
    n=int(s*r); t=np.linspace(0,1,n); return band(n,500,5200,-.35)*env(n,.12,.25)*(1-.25*t)
def refill(s=.8):
    n=int(s*r); return band(n,250,2200,-.5)*env(n,.08,.45)*.4
# The level of the sample he picked, then 10 dB down: half as loud to the ear.
gap=lambda q:np.zeros(int(q*r))
peak=np.abs(np.concatenate([squeeze(),refill(),squeeze(),refill()])).max()
def save(name,x):
    sf.write('bag.wav',x/peak*.4*10**(-10/20),r)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','bag.wav','-b:a','96k',f'sounds/{name}.mp3'],check=True)
save('bag-in',band(3*r,500,5200,-.35))
save('bag-out',refill())
