import sys,struct,math,subprocess
src=sys.argv[1]
for exp,name in [(18.49,'S is'),(31.59,'T is'),(66.25,'D is'),(84.70,'E is')]:
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(exp-0.6),'-t','1.2','-i',src,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    n=len(b)//2; x=struct.unpack('<%dh'%n,b); w=160
    env=[math.sqrt(sum(v*v for v in x[i:i+w])/w) for i in range(0,n-w,w)]; mx=max(env)
    on=next((i for i in range(5,len(env)) if env[i]>0.3*mx and max(env[i-5:i])<0.12*mx),None)
    print(name,'expected',exp,'onset',None if on is None else round(exp-0.6+on*0.01,2))
