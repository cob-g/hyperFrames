import json,re,difflib
from pathlib import Path
s=Path('assets/narration-script.txt').read_text();a=' '.join(x['text'] for x in json.loads(Path('assets/qa-asr.json').read_text())['transcription'])
def norm(t):return re.findall(r"[a-z0-9]+(?:'[a-z]+)?",t.lower())
x,y=norm(s),norm(a);ops=[{'operation':o,'expected':x[i:j],'recognized':y[k:l]} for o,i,j,k,l in difflib.SequenceMatcher(a=x,b=y).get_opcodes() if o!='equal'];Path('assets/asr-comparison.json').write_text(json.dumps({'expectedWords':len(x),'recognizedWords':len(y),'differences':ops,'pass':not ops},indent=2));print('ASR lexical differences',ops)
