# leggi.py <pagina>...: nelle bozze, le righe segnate "DA LEGGERE: Tesseract legge «...»" (testo diverso fra le due
# edizioni) prendono il testo letto da Tesseract, ripulito degli errori tipici (Ibs, virgolette, puntini guida);
# l'intestazione no. Ogni riga cambiata si controlla poi a vista sulla sovrapposizione con la scansione.
import re, sys, os
Q = os.path.dirname(os.path.abspath(__file__))
def pulisci(t):
    t = t.replace('Ibs', 'lbs').replace('"', '”').replace(' ,', ',')
    t = re.sub(r'(\s*\.){3,}\s*', ' ', t)          # puntini guida
    return re.sub(r'\s+', ' ', t).strip()
for n in sys.argv[1:]:
    f = f'{Q}/{n}.txt'; L = open(f, encoding='utf-8').read().split('\n'); k = 0
    for i, l in enumerate(L[:-1]):
        m = re.match(r'# DA LEGGERE: Tesseract legge «(.*)»$', l)
        if not m or L[i + 1].startswith('#') or ' | ' not in L[i + 1]: continue
        testa, vecchio = L[i + 1].split(' | ', 1)
        if re.match(r'(Page|Edition|Reims|Flight Manual)', vecchio): continue
        L[i + 1] = testa + ' | ' + pulisci(m.group(1)); L[i] = '# LETTO DA TESSERACT (era: ' + vecchio + ')'; k += 1
    open(f, 'w', encoding='utf-8').write('\n'.join(L)); print(n, k, 'righe lette')
