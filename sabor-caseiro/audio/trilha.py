# Trilha + efeitos + voz do vídeo de Ano Novo do Sabor Caseiro.  Uso: python trilha.py   ->  mix.wav (48 kHz, estéreo, 16 bits, 30,5 s)
# Opções: --voz outro.npy (voz alternativa) | --saida outro.wav | --pistas PASTA (salva as pistas separadas para conferência)
#
# INSTRUMENTOS: FluidR3 GM SoundFont, de Frank Wen (c) 2000-2002, 2008 - licença MIT (uso comercial permitido).
#   Instalar (Debian/Ubuntu):  apt-get update && apt-get install -y fluidsynth fluid-soundfont-gm
#   O banco (141 MB) fica em /usr/share/sounds/sf2/FluidR3_GM.sf2, fora do repositório. Dá para apontar outro com SF2=/caminho.sf2
#   FluidSynth é LGPL-2.1 e só é usado como programa para tocar as notas; não impõe licença sobre o áudio gerado.
# COMPOSIÇÃO, SURDO, TAMBORIM, PALMAS E TODOS OS EFEITOS: originais, calculados aqui em numpy (nenhum banco de efeitos de terceiros).
# Tudo é determinístico: cada som tem sua própria semente, então mudar um horário não altera os outros sons.
import os, sys, struct, subprocess, tempfile, warnings, zlib
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly, lfilter
AQUI = os.path.dirname(os.path.abspath(__file__))
SR = 48000; DUR = 30.5; N = int(SR*DUR)

# =====================================================================================================================
# 1) TABELA DE MARCAÇÕES DOS EFEITOS  -  é aqui que se mexe nos tempos (segundos do vídeo)
#    (início, fim, som, volume dB, lado -1..+1, opções).  fim=None: som de batida, o ataque cai exatamente em "início".
# =====================================================================================================================
EFEITOS = [
 # --- abertura: o ovo
 ( 0.05,  0.30, 'vento',      -17,  .00, dict(f=(2600, 620), pico=.75, larg=.55)),            # ovo caindo
 ( 0.30,  None, 'toc_casca',   -7,  .10, {}),                                                 # casca bate na borda da panela
 ( 0.67,  0.80, 'chocalho',   -21,  .05, {}),                                                 # tremidinha da casca
 ( 0.80,  None, 'quebra',    -5.5,  .05, {}),                                                 # casca abre + 2 caquinhos
 ( 0.85,  1.17, 'escorre',    -17,  .00, {}),                                                 # gema escorrendo
 ( 1.17,  None, 'splat',     -6.5,  .00, dict(f=150, molhado=1.0)),                           # cai na panela
 ( 1.17,  3.30, 'fritura',    -18,  .00, dict(some=2.05)),                                    # chiado da fritura (começa a sumir em "some")
 ( 2.05,  2.60, 'vento',      -14,  .00, dict(f=(260, 1500), pico=.42, larg=1.0, abre=1, grave=.8)), # câmera recua
 ( 2.37,  None, 'numeral',    -11, -.35, dict(f=88)),                                         # numerais de cerâmica na mesa
 ( 2.47,  None, 'numeral',    -11,  .00, dict(f=82)),
 ( 2.57,  None, 'numeral',     -9,  .35, dict(f=74)),
 ( 3.33,  None, 'brilho',     -19,  .15, {}),                                                 # "Feliz ano novo"
 ( 4.20,  None, 'esmaga',     -15,  .00, {}),                                                 # aperto de borracha
 ( 4.40,  None, 'elastico',   -14,  .00, {}),                                                 # lançamento
 ( 4.60,  None, 'bloop',      -12,  .00, {}),                                                 # tela cheia
 # --- receita
 ( 5.72,  None, 'estalo_suco',-12,  .05, {}),                                                 # bola vira rodela de laranja
 ( 6.50,  6.72, 'vento',      -17, -.20, dict(f=(700, 1100), pico=.5, larg=.8, pan=(.5, -.7), rola=1)), # rola para a esquerda
 ( 6.70,  None, 'tigela',     -11, -.30, dict(f=640)),
 ( 7.33,  7.58, 'vento',      -18,  .20, dict(f=(700, 2400), pico=.6, larg=.7, pan=(0, .35))),# sobe
 ( 7.58,  None, 'tigela',     -11,  .30, dict(f=735)),
 ( 8.75,  9.85, 'lentilha',   -18,  .00, {}),                                                 # lentilhas enchendo (crescendo)
 ( 9.85, 10.35, 'lentilha_cai',-17, .00, {}),                                                 # lentilhas caindo fora
 # --- "ainda melhor que 2026"
 (10.15,  None, 'quique',     -14, -.15, dict(f=150)),
 (10.55,  None, 'quique',     -14,  .15, dict(f=190)),
 (11.02,  None, 'pouso',       -9,  .00, {}),
 (11.05, 11.55, 'onda_cascas',-19,  .00, {}),
 (11.12,  None, 'carimbo',    -11,  .00, {}),
 (12.28, 12.60, 'vento',      -12,  .00, dict(f=(350, 2600), pico=.93, larg=1.0, abre=1, grave=.5)), # zoom, termina cheio
 # --- ingrediente principal / equipe
 (13.95, 14.22, 'suga',       -16,  .00, {}),
 (14.25,  None, 'coracao',     -9,  .00, dict(f=52)),
 (14.45,  None, 'coracao',    -11,  .00, dict(f=60)),
 (14.75, 15.15, 'vento',      -14,  .00, dict(f=(300, 1200), pico=.4, larg=1.1, abre=1, grave=.6)),
 (15.15,  None, 'balao',      -28,  .30, {}),
 (18.60,  None, 'fogos',      -13, -.45, dict(longe=.45)),
 (18.86,  None, 'fogos',      -10,  .40, dict(longe=.30)),
 (19.15,  None, 'fogos',      -13, -.10, dict(longe=.50)),
 # --- convite para o almoço
 (19.74, 20.04, 'vento',      -14,  .00, dict(f=(500, 1700), pico=.6, larg=.9, pan=(-.6, .5))),
 (20.04,  None, 'prato',      -11,  .00, {}),
 (20.15,  None, 'arroz',      -15, -.20, {}),
 (20.25,  None, 'talher',     -22, -.50, dict(f=2350)),
 (20.30,  None, 'splat',      -14,  .15, dict(f=190, molhado=.8)),                            # feijão
 (20.40,  None, 'talher',     -21,  .50, dict(f=1820)),
 (20.45,  None, 'salada',     -16,  .25, {}),
 (20.60,  None, 'splat',      -16, -.10, dict(f=260, molhado=.55)),                           # clara
 (20.85,  None, 'quique',     -18, -.05, dict(f=230)),                                        # gema
 (21.15,  None, 'tim_tim',    -19,  .35, {}),
 # --- endereço: câmera recua, rua vindo na direção da câmera, prato vira placa pendurada, cartão de vidro
 (21.70, 22.14, 'vento',      -18,  .00, dict(f=(320, 1300), pico=.5, larg=.9, abre=1, grave=.4)),   # recuo + íris fechando
 (21.75, 22.78, 'estrada',    -18,  .00, {}),                                                 # faixas da rua passando e freando
 (22.06, 22.30, 'cabos',      -24,  .00, {}),                                                 # dois cabos descem
 (22.16, 22.50, 'moeda',      -18,  .05, {}),                                                 # prato gira como moeda
 (22.30,  None, 'talher',     -25, -.20, dict(f=2780)),                                       # engate metálico dos cabos
 (22.50,  None, 'placa',      -12,  .00, {}),                                                 # vira placa de madeira
 (22.85,  None, 'rangido',    -33, -.15, {}),                                                 # balanço da placa (quase subliminar)
 (22.90,  None, 'baque',      -13,  .00, {}),                                                 # a rua assenta, junto do "426"
 (23.42,  None, 'vidro',      -21,  .10, {}),                                                 # cartão de vidro líquido
 (23.55,  None, 'rangido',    -34,  .15, {}),
 (23.86, 24.24, 'vento',      -22,  .00, dict(f=(520, 1500), pico=.5, larg=.55, pan=(-.35, .2))),    # gema voa em arco
 (24.26,  None, 'gema_vidro', -12,  .10, {}),                                                 # gema encaixa no cartão ("Barueri")
 (24.74, 24.96, 'vento',      -18,  .00, dict(f=(800, 3200), pico=.65, larg=.5)),             # cabos recolhem para cima
 (24.85, 25.10, 'vento',      -12,  .00, dict(f=(400, 2400), pico=.9, larg=1.0, abre=1, grave=.5)),
 # --- assinatura
 (25.12,  None, 'impacto',     -8,  .00, {}),
 (25.30,  None, 'fogos',      -20, -.60, dict(longe=.85)),
 (26.00,  None, 'fogos',      -20,  .60, dict(longe=.85)),
 (27.20,  None, 'fogos',      -19, -.30, dict(longe=.80)),
 (26.72, 27.06, 'vento',      -20,  .00, dict(f=(400, 1500), pico=.6, larg=.9)),              # o prato sobe
 (27.06,  None, 'prato',      -19,  .00, {}),
 (27.92,  None, 'vidro',      -24,  .00, {}),                                                 # convite
 (28.35,  None, 'fogos',      -10, -.45, dict(longe=.25, cauda=1.0)),                         # "mesa"
 (28.43,  None, 'fogos',      -12,  .45, dict(longe=.35, cauda=1.0)),
]

# 2) MARCAÇÕES DA MÚSICA (segundos). A grade é 120 BPM desde t=0; estes acentos caem de propósito fora dela, colados na imagem.
VOLTA   = 14.75    # acorde grande da foto da equipe
PICO    = 18.86    # "ano novo"
FINAL   = 28.35    # último ataque, na palavra "mesa"
SILENCIO = (29.35, 30.38)   # fade final: começa / termina

# 3) MESA DE SOM:  pista -> (nível em LUFS do trecho mais forte, lado, corte de graves Hz, corte de agudos Hz, sala, salão)
MESA = {
 'baixo':    (-20.8,  .00,  38,  4200, .03, .00),
 'violao':   (-21.5, -.52, 110,  9500, .16, .05),
 'cavaco':   (-22.5,  .56, 260, 10500, .16, .04),
 'piano':    (-22.5, -.15,  90,  9000, .08, .22),
 'cordas':   (-23.0,  .00, 170,  8000, .05, .35),
 'metais':   (-21.5,  .18, 160,  8500, .18, .14),
 'flauta':   (-22.0, -.12, 240,  9500, .14, .16),
 'marimba':  (-25.0,  .30, 180,  9000, .18, .06),
 'surdo':    (-20.8,  .00,  34,  3000, .07, .00),
 'pandeiro': (-24.0, -.28,  70, 12000, .14, .00),
 'chocalho': (-29.5,  .30, 900, 12000, .10, .00),
 'tamborim': (-27.0, -.62, 380, 10000, .20, .00),
 'agogo':    (-29.5,  .62, 400,  9000, .20, .05),
 'palmas':   (-24.5,  .00, 420,  9500, .30, .04),
 'pratos':   (-26.5,  .00, 320, 11000, .04, .12),
}
GANHO_MUSICA, GANHO_EFEITOS, GANHO_VOZ = 0.7, 3.0, 0.7      # dB gerais
DUCK_MUSICA = (9.5, 12.5)   # quanto a música abaixa sob a voz: (graves/agudos, faixa da fala 350-5000 Hz), em dB
DUCK_EFEITOS = 4.5          # idem para os efeitos
ALIVIO = [(0, 1), (14.70, 1), (14.75, .85), (15.4, .85), (15.9, 1), (18.80, 1), (PICO, .78), (19.4, .78), (19.7, 1), (28.30, 1), (FINAL, .5), (30.5, .5)]   # nos acentos grandes a música abaixa menos (1 = tudo)
AUTOMACAO = [(0, 0), (14.1, 0), (14.3, -1), (15.4, -1), (15.9, 0), (19.5, 0), (19.9, -2), (21.4, -2), (21.8, 0), (25.0, 0), (25.3, -2.5), (28.25, -2.5), (28.34, -1), (28.6, -1), (29.3, -2.5), (30.5, -5)]   # fader da música (s, dB)
ALVO_LUFS, TETO_DBTP = -14.0, -1.4

# =====================================================================================================================
# FERRAMENTAS
# =====================================================================================================================
def arg(nome, padrao=None): return sys.argv[sys.argv.index(nome)+1] if nome in sys.argv else padrao
db = lambda x: 10**(x/20)
tt = lambda d: np.arange(int(d*SR))/SR
def sorte(*chave): return np.random.RandomState(zlib.crc32(repr(chave).encode()) & 0x7fffffff)
def filtro(x, lo=None, hi=None, o=2, zero=False):
    if lo and hi: s = butter(o, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif lo: s = butter(o, lo, 'high', fs=SR, output='sos')
    else: s = butter(o, hi, 'low', fs=SR, output='sos')
    return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)
def estereo(x, pan=0.):                       # pan de potência constante; aceita mono ou estéreo
    if x.ndim == 1: x = np.stack([x, x], 1)
    a = (pan+1)*np.pi/4; return x*np.array([np.cos(a), np.sin(a)])*np.sqrt(2)
def soma(dest, x, t):
    i = int(round(t*SR)); x = x if i >= 0 else x[-i:]; i = max(i, 0); n = min(len(x), len(dest)-i)
    if n > 0: dest[i:i+n] += x[:n]
def pico1(x): return x/(np.abs(x).max()+1e-12)
def pontas(x, a=.001, b=.01):                 # entrada/saída suaves para nunca estalar
    n, m = max(2, int(a*SR)), max(2, int(b*SR)); w = np.ones(len(x)); w[:n] *= np.linspace(0, 1, n); w[-m:] *= np.linspace(1, 0, m)
    return x*(w if x.ndim == 1 else w[:, None])

# Medição de loudness ITU-R BS.1770 (ponderação K + blocos de 400 ms)
def pond_k(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]
    b2, a2 = [1., -2., 1.], [1, -1.99004745483398, .99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)
def blocos(x):
    p = np.cumsum(np.vstack([np.zeros((1, 2)), pond_k(x)**2]), 0); h, w = int(.1*SR), int(.4*SR)
    i = np.arange(0, len(x)-w+1, h); return ((p[i+w]-p[i])/w).sum(1)+1e-12
lufs = lambda e: -.691+10*np.log10(e)
def lufs_integrado(x):
    e = blocos(x); e = e[lufs(e) > -70]; return lufs(e[lufs(e) > lufs(e.mean())-10].mean())
def pico_real(x): return 20*np.log10(max(np.abs(resample_poly(x[:, c], 4, 1)).max() for c in (0, 1))+1e-12)

# Ambientes sintéticos: primeiras reflexões + cauda de ruído com agudos morrendo antes
def ambiente(nome, t60, corte, pre, d):
    r = sorte('amb', nome); t = tt(d); h = np.zeros((len(t), 2))
    for c in (0, 1):
        for lo, hi, k, g in ((180, 700, 1.05, 1.), (700, 2500, 1., .8), (2500, corte, .55, .5)):
            h[:, c] += filtro(r.randn(len(t)), lo, hi)*np.exp(-6.91*t/(t60*k))*g
        for _ in range(9): i = int(r.uniform(.15, 1)**1.5*.045*SR); h[i, c] += r.choice([-1, 1])*r.uniform(2, 5)
    h = np.vstack([np.zeros((int(pre*SR), 2)), h]); return h/np.sqrt((h**2).sum(0).mean())
SALA = ambiente('sala', .42, 7000, .004, .6); SALAO = ambiente('salao', 1.7, 6000, .018, 2.1)
def eco(x, ir): return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)

# =====================================================================================================================
# EFEITOS  -  cada função devolve (áudio, segundos até o ataque dentro do áudio)
# =====================================================================================================================
def ruido_movel(r, d, fc, larg, nf=1024):     # ruído com faixa que se move: fc(u) em Hz e larg em oitavas, u=0..1
    h = nf//4; m = int(d*SR)//h+5; f = np.fft.rfftfreq(nf, 1/SR)+1; o = np.zeros(m*h+nf); w = np.hanning(nf)
    for i in range(m):
        c = fc(float(np.clip((i*h-nf/2)/(d*SR), 0, 1))); s = np.exp(-.5*(np.log2(f/c)/larg)**2)
        s = s/np.sqrt((s**2).sum()); o[i*h:i*h+nf] += w*np.fft.irfft(s*(r.randn(len(f))+1j*r.randn(len(f))), nf)
    return o[nf//2:nf//2+int(d*SR)]*np.sqrt(nf)
def modos(r, fs, amps, t60, d, at=.0004):     # corpo batido: soma de modos amortecidos
    t = tt(d); x = sum(a*np.sin(2*np.pi*f*t+r.uniform(0, .6))*np.exp(-6.91*t/q) for f, a, q in zip(fs, amps, t60)); return x*(1-np.exp(-t/at))
def estalos(r, d, taxa, fx, t60, vars_=14, aberto=.8, cauda=1.3):   # milhares de grãozinhos: taxa(t) por segundo, fx=(lo, hi) Hz
    t = tt(d); o = np.zeros((len(t), 2)); p = taxa(t)/SR/vars_
    for v in range(vars_):
        f = fx[0]*(fx[1]/fx[0])**r.rand(); q = t60*r.uniform(.6, 1.6); k = tt(q*1.3)
        g = np.sin(2*np.pi*f*k+r.rand()*6)*np.exp(-6.91*k/q)+.5*filtro(r.randn(len(k)), fx[0]*.7, min(fx[1]*1.3, 20000))*np.exp(-6.91*k/q*1.6)
        imp = (r.rand(len(t)) < p)*np.exp(cauda*r.randn(len(t)))*.35; a = r.uniform(-aberto, aberto)
        o += estereo(fftconvolve(imp, g)[:len(t)], a)
    return o
def bolhas(r, d, n, f, sobe=1.6, q=.03, quando=None):   # bolhas de líquido: senoides curtas que sobem de tom
    o = np.zeros(int(d*SR))
    for _ in range(n):
        k = tt(q*3*r.uniform(.7, 1.4)); f0 = f[0]*(f[1]/f[0])**r.rand(); u = k/k[-1]
        x = np.sin(2*np.pi*np.cumsum(f0*(1+(sobe-1)*u**1.5))/SR)*np.exp(-k/q*1.4)*(1-np.exp(-k/.0015))
        i = int((r.rand()*max(d-k[-1]-.002, .001) if quando is None else quando(r))*SR); m = max(0, min(len(x), len(o)-i)); o[i:i+m] += x[:m]*r.uniform(.3, 1)
    return o

def fx_vento(r, d, f=(500, 1500), pico=.6, larg=.9, pan=None, abre=0, grave=0, rola=0):   # deslocamento de ar
    cauda = .16*d+.05; D = d+cauda; t = tt(D); u = t/d
    env = np.where(u < pico, (np.clip(u/pico, 0, 1))**2.1, np.exp(-(np.clip(u-pico, 0, 9)/(.55*(1.06-pico)+.10))**1.5*1.9))*np.clip((D-t)/cauda, 0, 1)**.7
    fc = lambda v: f[0]*(f[1]/f[0])**min(1, v*D/d)
    L, R, C = (ruido_movel(r, D, fc, larg) for _ in range(3)); ar = ruido_movel(r, D, lambda v: min(9000, fc(v)*4), .8)*.22
    lg = .25+.75*np.clip(u, 0, 1) if abre else .4
    x = np.stack([C+ar+lg*L, C+ar+lg*R], 1)
    if grave: x += (grave*1.5*ruido_movel(r, D, lambda v: 95+60*v, .5))[:, None]
    if rola: x *= (1+.55*np.sin(2*np.pi*np.cumsum(24-9*np.clip(u, 0, 1))/SR))[:, None]; x += (.9*ruido_movel(r, D, lambda v: 190, .5))[:, None]
    x = x*env[:, None]
    if pan: a = (np.interp(np.clip(u, 0, 1), [0, 1], pan)+1)*np.pi/4; x = x*np.stack([np.cos(a), np.sin(a)], 1)*np.sqrt(2)
    return pontas(x), 0
def fx_toc_casca(r, d):
    w = tt(.09); a = modos(r, [1180, 1910, 2780, 4150], [1, .7, .4, .18], [.035, .028, .02, .012], .09)
    c = filtro(r.randn(len(a)), 1500, 7000)*np.exp(-w*900)*.5; tum = np.sin(2*np.pi*330*w)*np.exp(-w*90)*.5
    m = modos(r, [1630, 2465, 3390, 4720, 6010], [.5, 1, .7, .35, .2], [.5, .42, .3, .2, .12], .7)*.12
    x = m.copy(); x[:len(a)] += a+c+tum; i = int(.062*SR); x[i:i+len(a)] += .2*(a+c)*np.linspace(1, .6, len(a)); return pontas(x, .0003, .1), 0
def casca(r, f=None):                         # tique de casca de ovo (calcita fina e oca)
    f = f or r.uniform(2100, 4300); k = tt(.03); return (np.sin(2*np.pi*f*k)+.6*np.sin(2*np.pi*f*1.63*k+1)+.9*filtro(r.randn(len(k)), 1800, 9000))*np.exp(-k*260)*(1-np.exp(-k/.0002))
def fx_chocalho(r, d):
    o = np.zeros((int((d+.05)*SR), 2)); t = 0
    while t < d: soma(o, estereo(casca(r), r.uniform(-.3, .3))*r.uniform(.35, 1), t); t += r.uniform(.009, .022)
    return o, 0
def fx_quebra(r, d):
    o = np.zeros((int(.42*SR), 2)); k = tt(.05)
    corpo = np.sin(2*np.pi*720*k)*np.exp(-k*110)*.55+np.sin(2*np.pi*410*k)*np.exp(-k*90)*.5+filtro(r.randn(len(k)), 900, 7500)*np.exp(-k*130)*1.2; soma(o, estereo(corpo), 0)
    for i in range(46): t = .11*r.rand()**2.1; soma(o, estereo(casca(r, r.uniform(1400, 5200)), r.uniform(-.55, .55))*r.uniform(.15, .8)*np.exp(-t*12), t)
    for t, p, f in ((.135, -.55, 2900), (.215, .5, 3500)): soma(o, estereo(casca(r, f), p)*.55, t); soma(o, estereo(casca(r, f*1.1), p)*.2, t+.028)
    return o, 0
def fx_escorre(r, d):
    D = d+.06; t = tt(D); u = np.clip(t/d, 0, 1); n = ruido_movel(r, D, lambda v: 1700*(.28**v), .38); g = 1+.7*np.sin(2*np.pi*np.cumsum(19+16*u+6*np.sin(2*np.pi*3*t))/SR)
    f = 620*(.42**u); garg = np.sin(2*np.pi*np.cumsum(f)/SR+1.2*np.sin(2*np.pi*np.cumsum(f*.5)/SR))*.28
    x = (n*g*.8+garg*g)*np.sin(np.pi*np.clip(t/D, 0, 1)**1.3)**1.1+.5*bolhas(r, D, 12, (350, 1100), 1.5, .02)*u; return pontas(x, .01, .03), 0
def fx_splat(r, d, f=150, molhado=1.):
    D = .5; t = tt(D); baque = np.sin(2*np.pi*(f*.5*t+f*.012*(1-np.exp(-t*38))))*np.exp(-t*20)
    tapa = ruido_movel(r, D, lambda v: 1900*(.3**min(1, v*4)), 1.0)*np.exp(-t*34)*1.3+filtro(r.randn(len(t)), 700, 6000)*np.exp(-t*150)*.8
    gotas = bolhas(r, D, int(26*molhado), (420, 2300), 1.7, .016, lambda q: .012+.26*q.rand()**1.8)*.6*np.exp(-t*3.5)
    x = estereo((baque*.9+tapa)*(1-np.exp(-t/.0006)))+np.stack([gotas, np.roll(gotas, 260)*.9], 1)*molhado*.8; return pontas(x, .0005, .05), 0
def fx_fritura(r, d, some=2.05, t0=0):
    t = tt(d); s = some-t0; e = (1-np.exp(-t/.012))*(.42+.58*np.exp(-t*2.6))*np.where(t < s, 1, np.cos(np.pi/2*np.clip((t-s)/(d-s), 0, 1))**2)
    base = np.stack([1.15*ruido_movel(r, d, lambda v: 6800, .62)+.42*ruido_movel(r, d, lambda v: 1500, .8) for _ in (0, 1)], 1)
    fl = filtro(r.randn(len(t)), None, 9); base *= np.clip(1+.35*fl/fl.std(), .4, 1.8)[:, None]
    c1 = estalos(r, d, lambda q: 1100+1500*np.exp(-q*4), (4300, 9800), .0035, 26, cauda=.8)*.62; c2 = estalos(r, d, lambda q: 110+120*np.exp(-q*3), (1300, 3400), .007, 16, cauda=.8)*.75
    b = bolhas(r, d, int(60*d), (260, 800), 1.4, .012)*.16; return pontas((base+c1+c2+b[:, None])*e[:, None], .002, .05), 0
def fx_numeral(r, d, f=82):                   # peça pesada de cerâmica assentando na madeira
    D = .5; t = tt(D); g = np.sin(2*np.pi*(f*t+f*.006*(1-np.exp(-t*45))))*np.exp(-t*15); m = modos(r, [f*2.4, f*3.9, f*5.3], [.5, .35, .2], [.13, .09, .07], D)
    c = modos(r, [f*11.3, f*17.9, f*26.1, f*37.5], [.34, .26, .14, .06], [.11, .085, .06, .035], D); n = filtro(r.randn(len(t)), 250, 4200)*np.exp(-t*120)*.55
    x = g*1.1+m+c+n; i = int(.034*SR); x[i:] += .16*(m+c+n)[:-i]; return pontas(x, .0004, .06), 0
def fx_brilho(r, d):                          # sininhos afinados em Ré (Ré-Lá-Si-Ré-Fá#) + poeira brilhante
    o = np.zeros((int(1.5*SR), 2))
    for i, n in enumerate((86, 93, 95, 98, 102)):
        f = 440*2**((n-69)/12); soma(o, estereo(modos(r, [f, f*2.76, f*5.4], [1, .3, .08], [1.1, .5, .2], 1.3), -.5+.25*i)*(.95-.11*i), i*.042)
    return pontas(o+estalos(r, 1.5, lambda q: 260*np.exp(-q*3.6), (6500, 11500), .012, 10)*.10*(1-np.exp(-tt(1.5)*30))[:, None], .0005, .2), 0
def fx_esmaga(r, d):
    D = .24; t = tt(D); u = t/D; fl = filtro(r.randn(len(t)), None, 60); f = 265*(.5**u)*(1+.05*fl/fl.std()); s = (np.cumsum(f)/SR) % 1*2-1
    x = filtro(s, 180, 1900)*(.75+.25*np.sin(2*np.pi*41*t))*.7+ruido_movel(r, D, lambda v: 900*(.6**v), .5)*.5; b = np.sin(2*np.pi*95*t)*np.exp(-t*26)
    return pontas(x*np.minimum(1, t/.006)*(1-u)**.8+b*.8, .001, .03), 0
def fx_elastico(r, d):
    D = .34; t = tt(D); f = 150+330*(1-np.exp(-t*11)); v = 1+.10*np.exp(-t*9)*np.sin(2*np.pi*27*t); p = 2*np.pi*np.cumsum(f*v)/SR
    x = (np.sin(p)+.45*np.sin(2*p+.4)+.22*np.sin(3*p))*np.exp(-t*12); a = filtro(r.randn(len(t)), 300, 3800)*np.exp(-t*190)
    return pontas(filtro(x, None, 2200)+a*.9+ruido_movel(r, D, lambda q: 600+1500*q, .7)*np.exp(-t*9)*.28, .0008, .05), 0
def fx_bloop(r, d):
    D = .42; t = tt(D); f = 105+235*(1-np.exp(-t*13)); x = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)*(1-np.exp(-t/.0025))
    return pontas(x+.5*bolhas(r, D, 7, (380, 850), 1.9, .03, lambda q: .03+.13*q.rand())+filtro(r.randn(len(t)), 250, 1800)*np.exp(-t*70)*.3, .001, .05), 0
def fx_estalo_suco(r, d):
    D = .46; t = tt(D); k = np.sin(2*np.pi*np.cumsum(430+420*(1-np.exp(-t*70)))/SR)*np.exp(-t*58); n = filtro(r.randn(len(t)), 500, 6500)*np.exp(-t*230)
    e = np.clip((t-.018)/.02, 0, 1)*np.exp(-np.clip(t-.035, 0, 9)*15); s = ruido_movel(r, D, lambda v: 4300*(.55**v), .6)*e*.55*(1+.4*np.sin(2*np.pi*33*t))
    g = bolhas(r, D, 24, (800, 2600), 1.6, .011, lambda q: .03+.27*q.rand()**1.4)*.55; return pontas(estereo(k+n)+np.stack([s+g, np.roll(s, 190)+np.roll(g, 320)], 1), .0004, .05), 0
def ceramica(r, f, d):
    return modos(r, [f*k*r.uniform(.99, 1.01) for k in (1, 1.83, 2.71, 3.66, 4.9, 6.35)], [.8, 1, .62, .36, .17, .07], [.34, .26, .19, .13, .085, .05], d)
def fx_tigela(r, d, f=640):
    D = .6; t = tt(D); c = ceramica(r, f, D); mad = modos(r, [118, 205, 347], [1, .5, .3], [.15, .1, .07], D); n = filtro(r.randn(len(t)), 400, 5200)*np.exp(-t*210)
    a = .55*c+mad*.95+n*.5; x = a.copy()
    for q, g in ((.052, .30), (.088, .15), (.113, .08)): i = int(q*SR); x[i:] += g*a[:-i]
    return pontas(x, .0004, .08), 0
def fx_lentilha(r, d):
    u = lambda t: np.clip(t/d, 0, 1); D = d+.12; t = tt(D); x = estalos(r, D, lambda q: 260+5200*u(q)**1.7, (1900, 6800), .0055, 26, .75, .8)
    b = estalos(r, D, lambda q: 80+900*u(q)**1.5, (620, 1500), .013, 12, .5, .8)*.8; g = np.stack([ruido_movel(r, D, lambda v: 320+260*v, .7) for _ in (0, 1)], 1)*.16*(u(t)**1.6)[:, None]
    e = (.30+.70*u(t)**1.3)*np.where(t < d, 1, np.exp(-np.clip(t-d, 0, 9)*26))*np.minimum(1, t/.05); return pontas((x+b+g)*e[:, None], .002, .03), 0
def fx_lentilha_cai(r, d):
    D = d+.1; t = tt(D); u = np.clip(t/d, 0, 1); x = estalos(r, D, lambda q: 3800*(1-np.clip(q/d, 0, 1))**1.6+60, (1300, 4600), .006, 20, .95, .8); g = ruido_movel(r, D, lambda v: 1500*(.22**v), .8)*.55
    return pontas((x*(1-.55*u)[:, None]+g[:, None])*((1-.93*u)**1.1)[:, None], .006, .05), 0
def fx_quique(r, d, f=150):                   # bola macia: o tom sobe um pouco quando ela descomprime
    D = .26; t = tt(D); p = 2*np.pi*np.cumsum(f*(.82+.5*(1-np.exp(-t*30))))/SR; x = (np.sin(p)+.35*np.sin(2.03*p)+.14*np.sin(3.1*p))*np.exp(-t*21)
    return pontas(x+filtro(r.randn(len(t)), 300, 2600)*np.exp(-t*150)*.55+ruido_movel(r, D, lambda v: 700+900*v, .5)*np.exp(-t*30)*.25, .0008, .04), 0
def fx_pouso(r, d):
    D = .6; t = tt(D); b = np.sin(2*np.pi*(58*t+1.5*(1-np.exp(-t*30))))*np.exp(-t*10); m = modos(r, [124, 212, 318], [.6, .4, .25], [.16, .1, .08], D); n = filtro(r.randn(len(t)), 200, 3600)*np.exp(-t*85)*.6
    q, _ = fx_esmaga(r, 0); x = b*1.15+m+n; i = int(.02*SR); x[i:i+len(q)] += q*.35; return pontas(x, .0006, .08), 0
def fx_onda_cascas(r, d):
    o = np.zeros((int((d+.06)*SR), 2)); soma(o, estereo(casca(r, 2600)), 0)
    for i in range(150): u = r.rand()**.85; soma(o, estereo(casca(r, r.uniform(2300, 5200)), np.clip(r.choice([-1, 1])*u+r.uniform(-.1, .1), -1, 1))*r.uniform(.2, 1)*(1-.72*u), u*d)
    return o, 0
def fx_carimbo(r, d):
    D = .36; t = tt(D); b = np.sin(2*np.pi*(105*t+.7*(1-np.exp(-t*50))))*np.exp(-t*24); m = modos(r, [265, 540, 890, 1420], [.6, .45, .3, .14], [.07, .05, .04, .025], D); n = filtro(r.randn(len(t)), 500, 5000)*np.exp(-t*140)
    x = b+m+n*.9; i = int(.115*SR); k = modos(r, [760, 1290, 2150], [.5, .4, .2], [.03, .025, .015], .08)+ruido_movel(r, .08, lambda v: 2200, .7)*np.exp(-tt(.08)*60)*.4; x[i:i+len(k)] += k*.35; return pontas(x, .0005, .04), 0
def fx_suga(r, d):
    t = tt(d); u = t/d; x = ruido_movel(r, d, lambda v: 420+2300*v**2, .6)+.7*ruido_movel(r, d, lambda v: 130+220*v, .5)
    s = np.sin(2*np.pi*np.cumsum(90+190*u**2)/SR)*.5; return pontas((x+s)*u**1.7*np.clip((1-u)/.07, 0, 1), .01, .012), 0
def fx_coracao(r, d, f=52):                   # segundo harmônico para ser ouvido também no alto-falante do celular
    D = .42; t = tt(D); p = 2*np.pi*(f*t+1.0*(1-np.exp(-t*26))); x = (np.sin(p)+.42*np.sin(2*p)+.16*np.sin(3*p))*np.exp(-t*12)*(1-np.exp(-t/.004))
    return pontas(x+filtro(r.randn(len(t)), 80, 420)*np.exp(-t*45)*.9, .001, .06), 0
def fx_balao(r, d):
    D = .24; t = tt(D); u = t/D; f = 620*(1+.35*u+.06*np.sin(2*np.pi*23*t)); x = filtro((np.cumsum(f)/SR) % 1*2-1, 600, 3200); return pontas(x*np.sin(np.pi*u)**.8*(.55+.45*np.sin(2*np.pi*52*t)), .01, .03), .022
def fx_fogos(r, d, longe=.5, cauda=.6):       # assobio discreto antes, estouro, crepitar largo; "longe" abafa e afasta
    A = .62; D = A+2.1+cauda*.5; t = tt(D); o = np.zeros((len(t), 2)); ia = int(A*SR); w = tt(A-.05); u = w/w[-1]
    f = r.uniform(950, 1250)*(1+.75*np.sin(np.pi*u*.62)); ph = 2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*17*w)))/SR
    a = (np.sin(ph)*.45+ruido_movel(r, A-.05, lambda v: 1500+900*v, .35)*.5)*np.sin(np.pi*u**.8)**1.5; soma(o, estereo(a, r.uniform(-.3, .3))*.07, 0)
    b = tt(D-A); corpo = np.sin(2*np.pi*(43*b+1.9*(1-np.exp(-b*22))))*np.exp(-b*6.2)*1.1
    for c in (0, 1):
        n = ruido_movel(r, D-A, lambda v: 900*(.16**min(1, v*3.2)), 1.25); k = (corpo+n*np.exp(-b*9)*2.4+.5*n*np.exp(-b*2.6)+.5*filtro(r.randn(len(b)), 300, 3500)*np.exp(-b*60))*(1-np.exp(-b/.0012)); k = k[:len(o)-ia]; o[ia:ia+len(k), c] += k
    cr = estalos(r, D-A, lambda q: 210*np.clip((q-.14)/.16, 0, 1)*np.exp(-np.clip(q-.34, 0, 9)*(4.6-2.6*cauda))*np.clip((.95+.65*cauda-q)/.4, 0, 1), (1300, 5200), .014, 18, 1., .8); q = np.percentile(np.abs(cr), 99.6); cr = np.tanh(cr/q)*.34*(1-.35*longe)   # estalinhos sem picos soltos
    o = o+eco(o, SALAO)*(.30+.7*longe); soma(o, cr+eco(cr, SALAO)*.10, A); o = filtro(o, None, 7500*(1-longe)+1500, 1); return pontas(o, .01, .5), A
def fx_prato(r, d):
    D = 1.1; t = tt(D); c = modos(r, [418, 935, 1540, 2270, 3130, 4260], [.55, 1, .75, .42, .2, .08], [.6, .5, .4, .28, .18, .1], D); m = modos(r, [112, 188, 301], [1, .55, .3], [.16, .11, .08], D); n = filtro(r.randn(len(t)), 400, 5000)*np.exp(-t*190)
    x = .5*c+m*.9+n*.5; a = (.5*c+n*.35)
    for q, g in ((.075, .26), (.135, .19), (.18, .14), (.213, .10), (.238, .07), (.256, .05)): i = int(q*SR); x[i:] += g*a[:-i]
    return pontas(x, .0004, .2), 0
def fx_arroz(r, d):
    D = .34; t = tt(D); b = np.sin(2*np.pi*(118*t+.8*(1-np.exp(-t*40))))*np.exp(-t*27)*.9+ruido_movel(r, D, lambda v: 650*(.5**v), .8)*np.exp(-t*30)*1.1
    return pontas(estereo(b*(1-np.exp(-t/.001)))+estalos(r, D, lambda q: 2600*np.exp(-q*17), (1500, 4300), .005, 14, .5, .7)*.5, .0006, .05), 0
def fx_talher(r, d, f=2350):
    D = .6; y = modos(r, [f, f*1.57, f*2.31, f*3.02], [1, .5, .25, .1], [.36, .26, .16, .09], D); i = int(.041*SR); y = y+filtro(r.randn(len(y)), 1500, 7000)*np.exp(-tt(D)*420)*.4
    x = y.copy(); x[i:] += .33*y[:-i]; return pontas(x, .0004, .1), 0
def fx_salada(r, d):
    D = .36; x = estalos(r, D, lambda q: 2300*np.exp(-((q-.05)/.055)**2)+1500*np.exp(-((q-.17)/.05)**2)+1800*(q < .012), (1700, 6200), .006, 20, .6, 1.); t = tt(D)
    n = ruido_movel(r, D, lambda v: 2700, .7)*(np.exp(-t*60)+.5*np.exp(-((t-.17)/.04)**2)); return pontas(x+.45*n[:, None], .0006, .05), 0
def fx_tim_tim(r, d):
    D = 1.5; x = modos(r, [1760, 4085, 7480], [1, .42, .1], [1.25, .6, .25], D)+.55*modos(r, [1771.5, 4110], [1, .3], [1.1, .5], D)+filtro(r.randn(int(D*SR)), 2500, 9000)*np.exp(-tt(D)*600)*.35; return pontas(x, .0005, .3), 0
def fx_pop(r, d):
    D = .2; t = tt(D); x = np.sin(2*np.pi*np.cumsum(360+520*(1-np.exp(-t*55)))/SR)*np.exp(-t*42); return pontas(filtro(x, None, 2600)+filtro(r.randn(len(t)), 350, 5500)*np.exp(-t*260)*1.1+np.sin(2*np.pi*120*t)*np.exp(-t*45)*.6, .0005, .03), 0
def fx_vidro(r, d):                           # vidro líquido: parciais altas (acorde de Ré) entrando em ondas + fiozinho de água
    D = 1.15; t = tt(D); o = np.zeros((len(t), 2))
    for i, n in enumerate((81, 86, 90, 93, 98, 102)):
        f = 440*2**((n-69)/12); a = np.clip(t-.02-.045*i, 0, 9); e = (1-np.exp(-a/.018))*np.exp(-a*(3.8+.5*i)); v = 1+.0035*np.sin(2*np.pi*(5+.7*i)*t+i)
        for c, det in ((0, .9985), (1, 1.0015)): o[:, c] += np.sin(2*np.pi*np.cumsum(f*v*det)/SR)*e*(.9-.11*i)*(.8+.35*np.sin(2*np.pi*3.1*t+i*1.3+c))
    a = ruido_movel(r, D, lambda v: 3200+3200*v, .45)*np.sin(np.pi*np.clip(t/.55, 0, 1))**2*.28; b = bolhas(r, D, 9, (900, 2000), 1.5, .03, lambda q: .05+.4*q.rand())*.22
    k = modos(r, [2900, 4700], [.4, .2], [.05, .03], D)*.8; return pontas(o+np.stack([a+b+k, np.roll(a, 300)+np.roll(b, 400)+k], 1), .0006, .25), .014
def fx_estrada(r, d):                         # ar + faixas passando: começa rápido, cada faixa demora mais que a anterior, e freia
    D = d+.12; t = tt(D); u = np.clip(t/d, 0, 1); vel = (1-u)**1.7; fase = np.cumsum(13*vel+.6)/SR; pulso = .28+.72*np.clip(np.sin(2*np.pi*fase), 0, 1)**1.6
    x = np.stack([ruido_movel(r, D, lambda v: 260+1750*(1-v)**1.6, .75)*(.8+.3*q) for q in (0, 1)], 1); g = ruido_movel(r, D, lambda v: 75+70*(1-v), .45)*.38
    return pontas((x*pulso[:, None]+g[:, None])*((.10+.90*(1-u)**1.15)*np.minimum(1, t/.07)*np.clip((D-t)/.12, 0, 1))[:, None], .01, .03), 0
def fx_cabos(r, d):                           # cabo de aço descendo: chiado fino que desacelera, um de cada lado
    D = d+.03; t = tt(D); u = np.clip(t/d, 0, 1); a, b = (ruido_movel(r, D, lambda v: 4200*(.45**v), .35)*(.6+.4*np.sin(2*np.pi*np.cumsum(q*(1.2-u))/SR)) for q in (92, 81))
    e = np.sin(np.pi*np.clip(t/D, 0, 1)**.8); return pontas(np.stack([a+.3*b, b+.3*a], 1)*e[:, None], .006, .01), 0
def fx_moeda(r, d):                           # prato girando no ar: sopro pulsado (meia-volta = um pulso) + anel de louça bem leve
    D = d+.04; t = tt(D); u = np.clip(t/d, 0, 1); p = .25+.75*np.abs(np.sin(np.pi*np.cumsum(19-8*u)/SR))**1.5; e = np.sin(np.pi*np.clip(t/D, 0, 1)**.75)**.9
    return pontas((ruido_movel(r, D, lambda v: 900+1100*np.sin(np.pi*v), .7)+.16*np.sin(2*np.pi*935*t)+.10*np.sin(2*np.pi*1540*t))*p*e, .005, .02), 0
def fx_placa(r, d):                           # toque seco de madeira oca
    D = .32; t = tt(D); x = modos(r, [176, 322, 548, 870, 1390], [.9, 1, .55, .3, .12], [.13, .10, .07, .045, .03], D)+filtro(r.randn(len(t)), 350, 3800)*np.exp(-t*190)*.5; i = int(.058*SR); y = x.copy(); y[i:] += .22*x[:-i]; return pontas(y, .0005, .05), 0
def fx_rangido(r, d):                         # corda/gancho rangendo: atrito que gruda e solta
    D = .34; t = tt(D); u = t/D; f = 62+34*np.sin(np.pi*u); imp = np.diff(np.floor(np.cumsum(f)/SR), prepend=0)*r.uniform(.5, 1, len(t)); k = tt(.03); g = sum(a*np.sin(2*np.pi*q*k) for q, a in ((640, 1), (1130, .6), (1870, .3)))*np.exp(-k*170)
    return pontas(filtro(fftconvolve(imp, g)[:len(t)], 320)*np.sin(np.pi*u)**.8, .01, .04), .045
def fx_baque(r, d):
    D = .4; t = tt(D); x = (np.sin(2*np.pi*(64*t+.8*(1-np.exp(-t*36))))+.35*np.sin(2*np.pi*131*t))*np.exp(-t*15)+filtro(r.randn(len(t)), 120, 1300)*np.exp(-t*75)*.5; return pontas(x*(1-np.exp(-t/.0015)), .0008, .06), 0
def fx_gema_vidro(r, d):                      # estalinho macio e molhado + resposta curta do vidro
    D = .5; x = np.zeros(int(D*SR)); p, _ = fx_pop(r, 0); x[:len(p)] += p; x += modos(r, [1760, 2640, 4150], [.16, .09, .04], [.38, .28, .15], D)+bolhas(r, D, 5, (700, 1500), 1.7, .014, lambda q: .02+.07*q.rand())*.35; return pontas(x, .0005, .1), 0
def fx_impacto(r, d):
    D = 1.7; t = tt(D); p = 2*np.pi*(36.7*t+2.1*(1-np.exp(-t*20))); x = (np.sin(p)+.5*np.sin(2*p)+.18*np.sin(3*p))*np.exp(-t*4.2)+filtro(r.randn(len(t)), 90, 1100)*np.exp(-t*19)*.9
    return pontas(x*(1-np.exp(-t/.0012)), .001, .4), 0

def pista_efeitos():
    o, sala, salao = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2)); seco = {'vento', 'suga', 'coracao', 'bloop', 'fritura', 'fogos', 'lentilha'}; rep = {}
    textura = {'fritura', 'lentilha', 'lentilha_cai', 'onda_cascas', 'salada', 'escorre', 'chocalho'}   # texturas: segura os grãos isolados, para o volume valer para o todo
    for t0, t1, som, g, pan, op in EFEITOS:
        k = rep[som] = rep.get(som, -1)+1; op = dict(op)
        if som == 'fritura': op['t0'] = t0
        x, a = globals()['fx_'+som](sorte(som, k), (t1-t0) if t1 else 0, **op)
        if som in textura: q = np.percentile(np.abs(x), 99); x = np.tanh(x/q*.55)
        x = estereo(pico1(x), pan)*db(g)
        soma(o, x, t0-a); soma(sala, x*(.05 if som in seco else .15), t0-a)
        if som in ('brilho', 'tim_tim', 'vidro', 'impacto', 'prato'): soma(salao, x*.16, t0)
    return filtro(o+eco(sala, SALA)+eco(salao, SALAO), 30)

# =====================================================================================================================
# MÚSICA  -  samba / partido-alto em Ré maior. Unidade de tempo "s" = semicolcheia (0,125 s); compasso 2/4 = 8 semicolcheias.
# Gancho de 5 notas, na prosódia "sa-BOR ca-SEI-ro":  Lá  FÁ#  Mi  RÉ  Si   (na última vez resolve:  Lá FÁ# Mi DÓ# RÉ)
# =====================================================================================================================
ACORDES = {   # baixo, quinta do baixo, violão, cavaco
 'A7sus': (33, 40, (55, 59, 62, 64), (67, 71, 74, 76)), 'D69':  (38, 33, (54, 59, 64, 69), (69, 74, 78, 81)), 'G6':   (43, 38, (59, 62, 64, 67), (67, 71, 76, 79)),
 'A7':    (33, 40, (55, 61, 64, 69), (67, 73, 76, 81)), 'A13':  (33, 40, (55, 61, 66, 71), (67, 73, 78, 81)), 'B7b9': (35, 42, (57, 60, 63, 66), (69, 72, 75, 78)),
 'Em7':   (40, 35, (55, 59, 62, 64), (67, 74, 76, 79)), 'D7':   (36, 33, (54, 60, 64, 69), (66, 72, 76, 81)), 'G7M':  (43, 38, (59, 62, 66, 69), (66, 71, 74, 78)),
 'Gm6':   (43, 38, (58, 62, 64, 67), (70, 74, 76, 79)), 'D/F#': (42, 38, (57, 62, 66, 69), (69, 74, 78, 81)), 'Bm7':  (35, 42, (57, 62, 66, 69), (69, 74, 78, 81)),
 'F#m7':  (42, 37, (57, 61, 64, 69), (69, 73, 76, 81))}
CIFRA = [(0, 'A7sus'), (20, 'D69'), (28, 'G6'), (32, 'A7'), (36, 'D69'), (44, 'B7b9'), (52, 'Em7'), (60, 'A13'), (68, 'D69'), (72, 'D7'), (76, 'G7M'), (84, 'Gm6'), (88, 'D/F#'), (92, 'B7b9'),
 (96, 'Em7'), (98, 'A7sus'), (100, 'Bm7'), (108, 'G7M'), (112, 'A7sus'), (118, 'G7M'), (128, 'F#m7'), (132, 'Bm7'), (136, 'Em7'), (144, 'A7sus'), (148, 'A7'), (151, 'D69'), (156, 'Em7'), (158, 'A7'),
 (160, 'D69'), (168, 'Em7'), (172, 'A7'), (176, 'D69'), (184, 'G6'), (192, 'Em7'), (196, 'A7'), (200, 'D69'), (208, 'G6'), (212, 'Gm6'), (216, 'Em7'), (221, 'A7'), (227, 'D69')]
def acorde(s): return ACORDES[[c for i, c in CIFRA if i <= s+1e-6][-1]]
BALANCO = (0., .002, -.008, -.012)            # suingue do samba: 3ª e 4ª semicolcheias um pouco adiantadas
RM = sorte('mao')                             # pequenas variações de mão (tempo e força)
def hora(s, solto=.0025): return s*.125+BALANCO[int(round(s)) % 4]*(abs(s-round(s)) < .01)+RM.uniform(-solto, solto)
NOTAS = {}; CTRL = {}
def toca(p, t, n, d, v): NOTAS.setdefault(p, []).append((t, n, d, int(np.clip(v*RM.uniform(.93, 1.05), 1, 127))))
def nota(p, s, n, d, v): toca(p, hora(s), n, d*.125, v)
def rasga(p, s, ns, d, v, passo=.009, sobe=False, t=None):      # rasgueado: cordas soam em sequência
    t = hora(s) if t is None else t; ns = ns[::-1] if sobe else ns
    for i, n in enumerate(ns): toca(p, t+i*passo*RM.uniform(.8, 1.2), n, d*.125, v*(1-.05*i))
def frase(p, s, seq, v):                      # seq: (deslocamento, nota, duração, força relativa)
    for ds, n, d, f in seq: nota(p, s+ds, n, d, v*f)
GANCHO  = [(1, 69, .9, .8), (2, 78, 2.7, 1.1), (5, 76, .9, .85), (6, 74, 2.5, 1.05), (9, 71, 3.4, .95)]
TECO = {0: 1., 2: .62, 4: .5, 5: 1., 7: .95, 9: 1., 11: .6, 13: .95, 14: .55}          # "teleco-teco", a clave do samba do Estácio
PARTIDO = {0: .9, 3: .75, 5: 1., 7: .9, 9: .55, 10: .8, 13: 1., 15: .7}                # levada de partido-alto do violão

def cavaco(a, b, v, curto=.8, abafa=True):
    for s in range(a, b):
        k = (s-a) % 16
        if k in TECO: rasga('cavaco', s, acorde(s+1 if s % 4 == 3 else s)[3], curto*(1.5 if TECO[k] > .9 else .8), v*(.55+.5*TECO[k]), .006, sobe=k % 2 == 1)
        elif abafa: rasga('cavaco', s, acorde(s)[3][:3], .22, v*.34, .003, sobe=k % 2 == 1)
def violao(a, b, v, d=1.5, so=None):
    for s in range(a, b):
        k = (s-a) % 16
        if k in PARTIDO and (so is None or k in so): rasga('violao', s, acorde(s+1 if s % 4 == 3 else s)[2], d, v*(.6+.45*PARTIDO[k]), .007)
def baixo(a, b, v, seco=False):
    for s in range(a, b):
        k = (s-a) % 8; f, q = acorde(s)[:2]; g = acorde(s+1)[0]; L = .6 if seco else 1.
        if k == 0: nota('baixo', s, f, 2.6*L, v)
        elif k == 3: nota('baixo', s, q, .8*L, v*.78)
        elif k == 4: nota('baixo', s, q if acorde(s)[0] == acorde(s-4)[0] else f, 2.5*L, v*1.06)
        elif k == 7: nota('baixo', s, g, .8, v*.82)
        elif k == 6 and (s//8) % 2: nota('baixo', s, q, .5, v*.5)
PERC = {k: np.zeros((N, 2)) for k in ('surdo', 'tamborim', 'palmas')}
def surdo_som(r, f, t60, v):                  # couro grande: fundamental que cede, modos da membrana e a batida do macete
    d = t60*1.25; t = tt(d); p = 2*np.pi*(f*t+f*.0045*(1-np.exp(-t*30))); x = np.sin(p)*np.exp(-6.91*t/t60)+.32*np.sin(1.59*p)*np.exp(-6.91*t/t60*2.2)+.16*np.sin(2.3*p)*np.exp(-6.91*t/t60*3)
    return pontas((x+.35*v*filtro(r.randn(len(t)), 150, 1400)*np.exp(-t*65))*(1-np.exp(-t/.0016)), .0005, .05)
def tamborim_som(r, v):
    t = tt(.16); k = r.uniform(.985, 1.015); x = modos(r, [655*k, 1045*k, 1490*k, 1980*k, 2760*k], [.7, 1, .6, .35, .16], [.09, .075, .055, .04, .025], .16, .0002)
    return pontas(x+.8*filtro(r.randn(len(t)), 1800, 7500)*np.exp(-t*420), .0002, .02)
def palma_som(r):                             # roda de gente batendo palma: 6 pessoas, cada mão com sua ressonância
    o = np.zeros((int(.3*SR), 2))
    for i in range(6):
        t = tt(.16); f = r.uniform(950, 2300); n = r.randn(len(t)); x = filtro(n, f*.72, f*1.4)*np.exp(-t*r.uniform(70, 110))*2+filtro(n, 700, 6500)*np.exp(-t*260)
        soma(o, estereo(x*(1-np.exp(-t/.0003)), -.8+.32*i)*r.uniform(.6, 1), 0 if i == 2 else r.uniform(0, .017))
    return pontas(o, .0003, .03)
def bate(p, t, v, **k):
    r = sorte(p, round(t, 4)); x = {'surdo': lambda: surdo_som(r, k.get('f', 73.4), k.get('q', .55), v), 'tamborim': lambda: tamborim_som(r, v), 'palmas': lambda: palma_som(r)}[p]()
    soma(PERC[p], estereo(x)*v**1.3, t)
def surdo(a, b, v, abafado=True):             # marcação: 1 abafado, 2 aberto (o coração do samba)
    for s in range(a, b):
        k = (s-a) % 8
        if k == 0 and abafado: bate('surdo', hora(s), v*.62, f=82, q=.22)
        if k == 4: bate('surdo', hora(s), v, f=73.4, q=.62)
        if k == 7 and ((s-a)//8) % 2: bate('surdo', hora(s), v*.42, f=98, q=.2)
def pandeiro(a, b, v):
    for s in range(a, b):
        k = s % 4; toca('pandeiro', hora(s), 54, .1, v*(.62, .30, .42, .80)[k]*(1.1 if s % 8 == 3 else 1))
        if k == 0: toca('pandeiro', hora(s), 64, .12, v*.62)
        if s % 8 == 6: toca('pandeiro', hora(s), 62, .1, v*.55)
def chocalho(a, b, v):
    for s in range(a, b): toca('chocalho', hora(s), 82, .1, v*(.95, .45, .6, .75)[s % 4])
def tamborim(a, b, v):
    for s in range(a, b):
        k = (s-a) % 16; bate('tamborim', hora(s), v*(.5+.5*TECO[k]) if k in TECO else v*.20)
def agogo(a, b, v):
    for s in range(a, b):
        k = (s-a) % 16
        if k in (0, 2, 5, 7, 9, 13, 14): nota('agogo', s, 81 if k in (0, 2, 7, 9) else 76, .8, v*(1 if k in (0, 5, 9) else .75))
def palmas(a, b, v, onde=(0, 3, 6)):          # palma de samba de roda 3-3-2
    for s in range(a, b):
        if (s-a) % 8 in onde: bate('palmas', hora(s), v*(1 if (s-a) % 8 == onde[0] else .82))
def virada(a, b, v0, v1, p='tamborim'):       # rufo crescendo para entrar na próxima parte
    for s in range(a, b): u = (s-a)/max(1, b-a-1); bate(p, hora(s), (v0+(v1-v0)*u)*(1 if (s-a) % 2 == 0 else .7))
def stab(s, ns, d, v):                        # metais curtos
    for n in ns: nota('metais', s, n, d, v)
def prato(t, v, n=49): toca('pratos', t, n, 2.5, v)

def compoe():
    # 0,0-2,4  TENSÃO: violão em nota pedal (Lá), poucos toques, abre espaço para o ovo; escala sobe e empurra para a virada
    for s, n, v in ((0, 45, 74), (3, 64, 50), (4, 57, 44), (6, 66, 54), (8, 45, 70), (11, 67, 56), (12, 57, 54), (13, 59, 48), (14, 61, 56), (15, 64, 56), (16, 66, 68), (17, 67, 70), (18, 69, 78), (19, 73, 86)): nota('violao', s, n, .7 if s > 11 else 1.3, v)
    for s in range(6, 20): toca('chocalho', hora(s), 82, .1, 30+s*2.2*(.9, .5, .7, 1)[s % 4])
    for s, v in ((3, .22), (6, .3), (10, .25), (11, .32), (14, .35)): bate('tamborim', hora(s), v)
    virada(16, 20, .3, .7); nota('baixo', 16, 33, 3.2, 74)
    # 2,5-4,6  GROOVE INTEIRO + GANCHO ("Feliz ano novo!")
    prato(2.5, 92); baixo(20, 36, 92); surdo(20, 36, .95); pandeiro(20, 36, 96); chocalho(20, 36, 88); tamborim(20, 34, .75); palmas(20, 34, .8); cavaco(20, 35, 88); violao(20, 32, 78); agogo(20, 36, 84)
    frase('flauta', 20, GANCHO, 92); frase('violao', 20, [(a, n-12, d, f) for a, n, d, f in GANCHO], 92); frase('marimba', 20, GANCHO, 78)
    for s, ns in ((29, (62, 67, 71)), (33, (61, 67, 69)), (34, (64, 69, 73))): stab(s, ns, .9 if s > 32 else 1.6, 88)
    frase('violao', 32, [(0, 45, .9, .9), (1, 47, .9, .9), (2, 49, .9, 1), (3, 52, .9, 1.05)], 92)            # baixaria de sete cordas
    # 4,7-9,8  RECEITA: brincalhão, marimba e flauta respondem nos respiros da locução
    baixo(36, 76, 84, seco=True); surdo(36, 76, .78); pandeiro(36, 76, 80); cavaco(36, 76, 72, .6); violao(44, 76, 62, .9, so=(0, 3, 5, 10, 13)); tamborim(52, 72, .5)
    frase('marimba', 36, [(1, 69, .7, .8), (2, 78, 1.2, 1), (5, 76, .7, .8), (6, 74, 1.2, .95)], 80); frase('marimba', 44, [(1, 66, .7, .8), (2, 75, 1.2, 1), (5, 72, .7, .8), (6, 69, 1.2, .9)], 76)
    frase('flauta', 48, [(4, 74, .6, .8), (5, 76, .6, .9), (6, 79, 1.1, 1)], 76); frase('marimba', 52, [(1, 67, .7, .8), (2, 76, 1.2, 1), (5, 74, .7, .8), (6, 71, 1.2, .9)], 76)
    frase('marimba', 60, [(1, 66, .7, .8), (2, 73, 1.2, 1), (4, 76, .6, .8), (5, 78, .6, .9), (6, 79, .6, 1), (7, 81, .6, 1.05)], 78); frase('marimba', 68, [(1, 69, .7, .8), (2, 78, 1.2, 1), (5, 76, .7, .8), (6, 74, 1.2, .95)], 78)
    virada(72, 78, .25, .7); chocalho(68, 76, 74)
    frase('violao', 72, [(0, 48, .9, .9), (1, 47, .9, .85), (2, 45, .9, .9), (3, 42, .9, 1)], 84)
    # 9,85-12,3  CURIOSO: staccato leve, pizzicato; sobe em 11,0
    for s, n in ((76, 43), (80, 50), (84, 43), (86, 46)): nota('baixo', s, n, 1., 72)
    frase('pizz', 76, [(3, 66, .6, .8), (4, 69, .6, .9), (6, 74, .6, 1), (9, 70, .6, .8), (10, 67, .6, .9)], 84); violao(78, 88, 54, .7, so=(0, 3, 5, 10)); chocalho(76, 88, 56)
    for s in (79, 82, 85, 87): bate('tamborim', hora(s), .42)
    prato(11.0, 62, 55); baixo(88, 99, 86); surdo(88, 99, .85); pandeiro(88, 99, 86); cavaco(88, 99, 80); chocalho(88, 99, 76); palmas(88, 99, .55); violao(88, 99, 66, 1.)
    frase('pizz', 88, [(0, 69, .6, .9), (1, 74, .6, .9), (2, 78, .8, 1), (4, 75, .6, .9), (5, 78, .6, .9), (6, 81, .8, 1)], 86)
    frase('flauta', 96, [(0, 74, .8, .8), (1, 76, .8, .85), (2, 79, .8, .95), (3, 81, 1., 1)], 82); virada(94, 100, .25, .6)
    # 12,6-14,2  QUASE SILÊNCIO: piano e violão bem suaves + coração, sob a pergunta
    for s, ns, v, d in ((100, (35, 54, 62, 66, 73), 54, 7.6), (108, (43, 54, 59, 66, 69), 50, 4.4), (111.5, (45, 55, 62, 64, 71), 44, 2.6)):
        for i, n in enumerate(ns): toca('piano', s*.125+.018*i, n, d*.125, v*(1 if i in (0, len(ns)-1) else .8))
    for s, n in ((102, 66), (103, 69), (104, 74), (106, 73), (109.5, 66), (110.5, 71)): nota('violao', s, n, 3, 40)
    for t in (12.75, 13.50): bate('surdo', t, .42, f=55, q=.30); bate('surdo', t+.2, .30, f=62, q=.26)
    # 14,75-19,5  EQUIPE: acorde largo, cordas cantam o gancho aumentado (Lá Fá# Mi Ré Si) e sobem até o pico
    piano = lambda t, ns, d, v: [toca('piano', t+.007*i, n, d, v*(1 if i in (0, len(ns)-1) else .86)) for i, n in enumerate(ns)]
    piano(VOLTA, (31, 43, 59, 62, 66, 69, 74), 1.2, 84); nota('baixo', 118, 31, 8, 92); prato(VOLTA, 78, 57); bate('surdo', VOLTA, .9, f=65.4, q=.7); rasga('violao', 118, (43, 50, 55, 59, 66, 69), 9, 78, .014, t=VOLTA)
    for s, ns, v in ((126, (59, 66, 74), 60), (128, (42, 57, 64, 73), 74), (131, (57, 64, 69), 58), (132, (35, 57, 62, 66), 74), (135, (59, 62, 66), 58), (136, (40, 55, 62, 71), 76), (139, (59, 62, 67), 60), (141, (59, 62, 67), 62), (143, (55, 59, 64), 64), (144, (33, 55, 62, 64), 78), (147, (59, 62, 67), 68), (148, (33, 55, 61, 64), 82), (150, (61, 64, 67), 74)): piano(hora(s), ns, .36 if s < 150 else .09, v)
    for s, d, ns in ((118, 9.1, (55, 62, 66, 69, 78)), (128, 4, (57, 64, 69, 76)), (132, 4, (54, 62, 69, 74)), (136, 4, (55, 62, 64, 71)), (140, 4, (59, 64, 67, 74)), (144, 3.1, (57, 62, 67, 76)), (148, 2.8, (57, 61, 67, 79))): [toca('cordas', s*.125, n, d*.125+.05, 88) for n in ns]
    toca('cordas', 14.22, 69, .55, 70); toca('cordas', 14.22, 81, .55, 60)                                      # cordas nascem do coração
    CTRL['cordas'] = [(0, 100), (14.2, 8), (14.35, 20), (14.5, 42), (14.62, 70), (14.74, 104), (15.2, 92), (16.0, 84), (17.0, 88), (17.6, 96), (18.0, 104), (18.4, 114), (18.8, 125), (19.3, 110), (24.0, 100), (28.3, 118), (28.9, 104), (29.4, 84), (29.9, 60)]
    baixo(120, 150, 84); surdo(120, 152, .8); chocalho(120, 152, 78); violao(124, 150, 64, 1.3); pandeiro(128, 152, 82); cavaco(136, 150, 70); tamborim(136, 148, .55); agogo(136, 150, 70); palmas(144, 151, .7); virada(146, 151, .35, .95)
    frase('flauta', 136, [(2, 78, 1.4, .8), (4, 79, .9, .85), (5, 81, .9, .9), (6, 83, 3.4, 1), (10, 81, 1.3, .9), (12, 79, 1.8, .9), (14, 81, .8, 1)], 80)
    for n in (62, 66, 69, 74): toca('metais', PICO, n, .62, 104)                                            # PICO "ano novo"
    for n in (57, 66, 74, 81, 86): toca('cordas', PICO, n, .75, 100)
    piano(PICO, (38, 50, 62, 66, 69, 74, 78), .7, 100); toca('baixo', PICO, 38, .55, 104); prato(PICO, 106); bate('surdo', PICO, 1., f=73.4, q=.7); bate('palmas', PICO, 1.); rasga('cavaco', 151, (69, 74, 78, 81), 5, 100, .008, t=PICO); rasga('violao', 151, (50, 57, 62, 66, 69), 5, 96, .01, t=PICO)
    pandeiro(152, 160, 90); chocalho(152, 160, 82); surdo(152, 156, .8, False); virada(156, 160, .5, 1.); frase('baixo', 156, [(0, 40, .8, .9), (1, 42, .8, .9), (2, 44, .8, .95), (3, 45, .8, 1)], 92)
    for s, ns in ((156, (62, 67, 71)), (158, (61, 67, 73)), (159, (64, 69, 76))): stab(s, ns, .8, 92)
    # 20,0-21,7  ALMOÇO: groove inteiro, metais respondem
    prato(20.0, 84, 57); baixo(160, 176, 92); surdo(160, 176, .95); pandeiro(160, 176, 92); chocalho(160, 176, 84); cavaco(160, 175, 86); violao(160, 172, 74); tamborim(160, 172, .7); palmas(160, 174, .75, (4,)); agogo(160, 176, 76)
    for s, ns in ((162, (66, 69, 74)), (165, (66, 69, 76)), (170, (62, 67, 71)), (173, (61, 67, 73))): stab(s, ns, .9, 82)
    frase('flauta', 166, [(0, 78, .8, .9), (1, 76, .8, .85), (2, 74, 1.6, 1)], 76); frase('violao', 172, [(0, 45, .9, .9), (1, 49, .9, .9), (2, 52, .9, .95), (3, 49, .9, 1)], 90)
    # 22,0-25,0  ENDEREÇO: mais enxuto e firme, sem solistas; cresce no fim
    baixo(176, 200, 88, seco=True); surdo(176, 200, .9); pandeiro(176, 200, 84); cavaco(176, 199, 76, .55); violao(176, 196, 62, .8, so=(0, 5, 7, 13)); palmas(176, 199, .62, (4,)); tamborim(184, 196, .45)
    frase('marimba', 183, [(0, 74, .6, .85), (1, 79, 1.2, 1)], 74); frase('marimba', 191, [(0, 76, .6, .85), (1, 79, 1.2, 1)], 74); chocalho(192, 200, 78); virada(195, 200, .35, .95)
    frase('violao', 196, [(0, 45, .9, .9), (1, 47, .9, .95), (2, 49, .9, 1), (3, 52, .9, 1.05)], 90); frase('metais', 198, [(0, 61, .8, .8), (0, 67, .8, .8), (1, 64, .8, 1), (1, 69, .8, 1)], 90)
    # 25,0-28,35  ASSINATURA: todo mundo, gancho nos metais + flauta; breque em 28,0 e a última nota do gancho cai em "mesa"
    prato(25.0, 100); baixo(200, 224, 94); surdo(200, 224, 1.); pandeiro(200, 224, 98); chocalho(200, 224, 90); cavaco(200, 224, 92); violao(200, 224, 78); tamborim(200, 222, .8); palmas(200, 224, .85); agogo(200, 224, 86)
    for p, tr, v in (('metais', 0, 92), ('metais', -5, 74), ('flauta', 12, 84), ('marimba', 0, 76)):
        g = [(a, n+tr if tr != -5 else {69: 66, 78: 74, 76: 73, 74: 69, 71: 67}[n], d, f) for a, n, d, f in GANCHO]; frase(p, 200, g, v)
        g2 = [(1, 69, .9, .8), (2, 78, 2.7, 1.1), (5, 76, .9, .9), (6, 73, 2.2, 1.05)]; g2 = [(a, n+tr if tr != -5 else {69: 64, 78: 74, 76: 73, 73: 67}[n], d, f) for a, n, d, f in g2]; frase(p, 216, g2, v)
    for n in (55, 62, 67, 71): toca('cordas', 25.97, n, .55, 84)
    for n in (55, 62, 67, 70): toca('cordas', 26.47, n, .5, 84)
    for n in (55, 59, 64, 71): toca('cordas', 26.97, n, .6, 88)
    for n in (57, 61, 67, 76): toca('cordas', 27.58, n, .7, 96)
    for s, v in ((224, 1.), (225, .55), (226, .8)): bate('tamborim', hora(s), v); bate('surdo', hora(s), v*.6, f=98, q=.2)
    for n in (61, 64, 67): toca('metais', 28.0, n, .09, 92)
    toca('baixo', 28.0, 33, .2, 94)
    t = FINAL; toca('baixo', t, 38, 1.9, 108); toca('baixo', t, 26, 1.9, 80); piano(t, (38, 50, 57, 62, 66, 69, 74, 78), 1.8, 102); prato(t, 112); prato(t, 84, 57); bate('surdo', t, 1., f=73.4, q=1.1); bate('palmas', t, .95)
    rasga('violao', 227, (38, 45, 50, 54, 59, 64), 15, 100, .012, t=t); rasga('cavaco', 227, (69, 74, 78, 81), 12, 98, .010, t=t)
    for n in (62, 66, 69, 74): toca('metais', t, n, .5, 106)
    for n in (74, 86): toca('flauta', t, n, .5, 90)
    for n in (50, 57, 66, 71, 74, 81): toca('cordas', t, n, 1.7, 100)
    toca('marimba', t, 74, 1, 96); toca('marimba', t, 86, 1, 88)

# ---- do papel ao som: cada pista vira um MIDI e é tocada pelo FluidSynth com os instrumentos gravados do FluidR3
# (programa GM, volume dB, demora do ataque em ms medida na gravação: a nota é mandada antes para o som cair no tempo certo)
PROGRAMAS = {'baixo': [(32, 0., 14), (33, -7., 28)], 'violao': [(24, 0., 9)], 'cavaco': [(25, 0., 9), (24, -4., 7)], 'piano': [(0, 0., 7)], 'cordas': [(48, 0., 55)], 'metais': [(61, 0., 32), (56, -3., 8), (57, -5., 36)],
 'flauta': [(73, 0., 34)], 'marimba': [(12, 0., 4)], 'pizz': [(45, 0., 7)], 'agogo': [(113, 0., 3)], 'pandeiro': [('bateria', 0., 5)], 'chocalho': [('bateria', 0., 31)], 'pratos': [('bateria', 0., 7)]}
PRE = .5
def midi(notas, prog, antes, ctrl=()):
    tpq = 9600; ev = []; tk = lambda t: int(round((t+PRE)*tpq*2)); ch = 9 if prog == 'bateria' else 0
    for t, n, d, v in notas: ev += [(tk(t-antes), 2, bytes([0x90 | ch, n, v])), (max(tk(t-antes)+60, tk(t-antes*.5+d)), 1, bytes([0x80 | ch, n, 0]))]
    for i, (t, v) in enumerate(ctrl):          # expressão (CC11) em rampas suaves
        t1, v1 = ctrl[i+1] if i+1 < len(ctrl) else (t+.01, v)
        for q in np.arange(t, t1, .02): ev.append((tk(q), 0, bytes([0xB0, 11, int(v+(v1-v)*(q-t)/(t1-t))])))
    if prog != 'bateria': ev.append((0, 0, bytes([0xC0, prog])))
    def var(n):
        b = [n & 127]; n >>= 7
        while n: b.insert(0, n & 127 | 128); n >>= 7
        return bytes(b)
    trk = b'\x00\xff\x51\x03'+(500000).to_bytes(3, 'big'); ult = 0
    for t, _, m in sorted(ev): trk += var(t-ult)+m; ult = t
    trk += var(tk(DUR)-ult if tk(DUR) > ult else 0)+b'\xff\x2f\x00'
    return b'MThd'+struct.pack('>IHHH', 6, 0, 1, tpq)+b'MTrk'+struct.pack('>I', len(trk))+trk
def sf2():
    for p in (os.environ.get('SF2', ''), '/usr/share/sounds/sf2/FluidR3_GM.sf2', '/usr/share/soundfonts/FluidR3_GM.sf2'):
        if p and os.path.exists(p): return p
    sys.exit('Soundfont não encontrado. Instale com: apt-get update && apt-get install -y fluidsynth fluid-soundfont-gm  (ou informe SF2=/caminho/FluidR3_GM.sf2)')
def render(nome, pasta, banco):
    o = np.zeros((N, 2))
    for i, p in enumerate(PROGRAMAS[nome]):
        prog, g, ms = p; base = os.path.join(pasta, f'{nome}{i}'); open(base+'.mid', 'wb').write(midi(NOTAS[nome], prog, ms/1000, CTRL.get(nome, ())))
        subprocess.run(['fluidsynth', '-q', '-n', '-i', '-R', '0', '-C', '0', '-g', '0.4', '-r', str(SR), '-o', 'synth.dynamic-sample-loading=1', '-T', 'wav', '-O', 'float', '-F', base+'.wav', banco, base+'.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with warnings.catch_warnings(): warnings.simplefilter('ignore'); _, x = wavfile.read(base+'.wav')
        soma(o, x[int(PRE*SR):].astype(float)*db(g), 0); os.remove(base+'.wav'); os.remove(base+'.mid')
    return o

def pistas_musica():
    compoe(); banco = sf2(); P = dict(PERC)
    with tempfile.TemporaryDirectory(prefix='trilha_') as pasta:
        for k in PROGRAMAS: P[k] = render(k, pasta, banco)
    P['marimba'] = P['marimba']+P.pop('pizz')*db(-1)
    saida = {}; sala, salao = np.zeros((N, 2)), np.zeros((N, 2))
    for k, (nivel, lado, lo, hi, s1, s2) in MESA.items():
        x = filtro(filtro(P[k], lo), None, hi); m = x.mean(1, keepdims=True); x = m+(x-m)*(.25 if k in ('baixo', 'surdo') else .6 if k != 'cordas' else .9)   # graves no centro
        x = estereo(x, lado); x *= db(nivel-lufs(blocos(x).max())); saida[k] = x; sala += x*s1*1.6; salao += x*s2*1.3
    saida['sala'] = filtro(eco(sala, SALA), 160); saida['salao'] = filtro(eco(salao, SALAO), 200); return saida

# =====================================================================================================================
# VOZ, MIXAGEM E MASTERIZAÇÃO
# =====================================================================================================================
def controle(x, ataque, solta, q=48):         # seguidor de envoltória em passo de 1 ms -> amostras
    n = len(x)//q; e = np.sqrt((x[:n*q].reshape(n, q)**2).mean(1)); a, r = np.exp(-1/ataque), np.exp(-1/solta); y = np.zeros(n); v = 0.
    for i in range(n): v = (a if e[i] > v else r)*v+(1-(a if e[i] > v else r))*e[i]; y[i] = v
    return y
def alonga(y, q=48): return np.interp(np.arange(N), np.arange(len(y))*q+q/2, y)
def compressor(x, limiar, razao, ataque, solta):
    e = 20*np.log10(controle(x if x.ndim == 1 else np.sqrt((x**2).mean(1)), ataque, solta)+1e-9); g = -np.clip(e-limiar, 0, 99)*(1-1/razao); return db(alonga(g))
def sino(x, f, g, q):                         # equalizador paramétrico
    A = 10**(g/40); w = 2*np.pi*f/SR; al = np.sin(w)/2/q; b = [1+al*A, -2*np.cos(w), 1-al*A]; a = [1+al/A, -2*np.cos(w), 1-al/A]; return lfilter(np.array(b)/a[0], np.array(a)/a[0], x, axis=0)
def nivela(v, quanto=.75):                    # "fader" automático: aproxima o volume das frases antes de comprimir
    q = int(.01*SR); e = np.sqrt((v[:len(v)//q*q].reshape(-1, q)**2).mean(1)); on = e > db(-40); fr = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j:j+14].any(): j += 1
            fr.append((i, j)); i = j
        else: i += 1
    xs, gs = [], []
    for i, j in fr:
        x = pond_k(v[i*q:j*q]); p = (x[:len(x)//q*q].reshape(-1, q)**2).mean(1); n = 10*np.log10(p[p > p.max()*.01].mean()); g = np.clip((-20-n)*quanto, -6, 6); xs += [i, j]; gs += [g, g]
    return db(np.interp(np.arange(len(v)), np.array(xs)*q, gs))
def trata_voz(v):
    v = filtro(v.astype(float), 85, o=2); ativo = np.abs(v) > .03; v *= db(-20)/np.sqrt((v[ativo]**2).mean()); v *= nivela(v)
    v = sino(sino(sino(v, 290, -1.8, .9), 3100, 2.2, .7), 7400, -1.5, 1.2); v *= compressor(v, -24, 2.6, 5, 90); v *= compressor(v, -14, 4, 1.5, 50)
    v *= db(-16)/np.sqrt((v[ativo]**2).mean()); return v
def limitador(x, teto):                       # limitador com antecipação de 4 ms, olhando o pico real (4x)
    p = np.maximum(*(np.abs(resample_poly(x[:, c], 4, 1)).reshape(-1, 4).max(1) for c in (0, 1))); g = np.minimum(1, db(teto)/(p+1e-12)); L = int(.004*SR)
    g = minimum_filter1d(g, 2*L+1); q = 48; n = len(g)//q+1; gc = np.append(g, np.ones(n*q-len(g))).reshape(n, q).min(1); y = np.zeros(n); v = 1.; r = 1-np.exp(-1/70)
    for i in range(n): v = gc[i] if gc[i] < v else v+(gc[i]-v)*r; y[i] = v
    g = np.minimum(np.repeat(y, q)[:len(x)], g); w = np.hanning(2*L+1); w /= w.sum(); g = np.convolve(np.pad(g, L, 'edge'), w, 'valid'); return x*g[:, None], g

def mixa(caminho_voz, saida, pasta_pistas=None):
    voz = np.load(caminho_voz); voz = np.pad(voz, (0, max(0, N-len(voz))))[:N]; voz = trata_voz(voz)*db(GANHO_VOZ)
    # presença da voz: 0..1, com 60 ms de antecipação e soltura macia, para a música "respirar" em volta da fala
    e = np.clip(controle(np.roll(voz, -int(.06*SR)), 12, 170)/db(-27), 0, 1); e = (alonga(e**.7)*np.interp(np.arange(N)/SR, *zip(*ALIVIO)))[:, None]
    M = pistas_musica(); mus = sum(M.values())*db(GANHO_MUSICA+np.interp(np.arange(N)/SR, *zip(*AUTOMACAO)))[:, None]; fala = filtro(mus, 350, 5000, 1, zero=True); mus_d = (mus-fala)*db(-DUCK_MUSICA[0]*e)+fala*db(-DUCK_MUSICA[1]*e)
    fx = pista_efeitos()*db(GANHO_EFEITOS); fx_d = fx*db(-DUCK_EFEITOS*e)
    v2 = np.stack([voz, voz], 1); v2 = v2+filtro(eco(v2, SALA), 250, 5500)*.045
    base = mus_d+fx_d; mix = base+v2
    meio, lado = mix.mean(1), (mix[:, 0]-mix[:, 1])/2; lado = filtro(lado, 120); mix = filtro(np.stack([meio+lado, meio-lado], 1), 28)       # graves em mono
    cola = compressor(mix, -17, 1.6, 25, 220); mix *= cola[:, None]; t = np.arange(N)/SR
    fade = np.cos(np.pi/2*np.clip((t-SILENCIO[0])/(SILENCIO[1]-SILENCIO[0]), 0, 1))**1.6*np.minimum(1, t/.004); mix *= fade[:, None]
    g = ALVO_LUFS-lufs_integrado(mix)
    for _ in range(6): y, gl = limitador(mix*db(g), TETO_DBTP); d = ALVO_LUFS-lufs_integrado(y); g += d
    y, gl = limitador(mix*db(g), TETO_DBTP); ruido = sorte('dither'); y16 = np.clip(np.round(y*32767+(ruido.rand(*y.shape)-ruido.rand(*y.shape))*(fade > 1e-4)[:, None]), -32768, 32767).astype('<i2')
    wavfile.write(saida, SR, y16)
    fala_on = np.abs(alonga(controle(voz, 5, 60))) > db(-30); rms = lambda x: 10*np.log10((x[fala_on]**2).mean()); k = lambda x: rms(pond_k(x))
    print(f'{saida}: {lufs_integrado(y):.2f} LUFS, pico real {pico_real(y):.2f} dBTP, limitador até {20*np.log10(gl.min()):.1f} dB')
    print(f'voz x base sob a fala: RMS {rms(v2)-rms(base):.1f} dB | ponderado K {k(v2)-k(base):.1f} dB | só música (K) {k(v2)-k(mus_d):.1f} dB | só efeitos (K) {k(v2)-k(fx_d):.1f} dB')
    if pasta_pistas:
        os.makedirs(pasta_pistas, exist_ok=True); m = (cola*fade*db(g))[:, None]
        for n, x in {'voz': v2*m, 'musica': mus_d*m, 'musica_solta': mus, 'efeitos': fx_d*m, 'efeitos_solto': fx, 'base': base*m, **{'m_'+k: x for k, x in M.items()}}.items(): wavfile.write(os.path.join(pasta_pistas, n+'.wav'), SR, x.astype('f4'))

if __name__ == '__main__':
    mixa(arg('--voz', os.path.join(AQUI, 'voz.npy')), arg('--saida', os.path.join(AQUI, 'mix.wav')), arg('--pistas'))
