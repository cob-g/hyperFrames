import sys
from PIL import Image, ImageChops, ImageFilter
P='work/plates/'
pl={k:Image.open(P+'med_%s.png'%k).convert('RGB') for k in ['strategy','snapshot','target','invest','deal']}
deal=pl['deal']
# 1) R tab on target: cursor sat on it; R tab is identical (inactive) on the deal page
box=(912,8,1062,80); pl['target'].paste(deal.crop(box),box[:2])
# 2) active I pill on investigation: rebuild interior = deal-page label (white bg) multiplied by pill fill
inv=pl['invest']; fill=inv.getpixel((1080,30)); print('pill fill',fill)
ib=(1074,22,1195,75)
lab=deal.crop(ib); tint=Image.new('RGB',lab.size,fill)
inv.paste(ImageChops.multiply(lab,tint),ib[:2])
# 2b) Situation step label on the snapshot page: cursor sat on it; same label from the strategy page
sb=(700,148,792,206); pl['snapshot'].paste(pl['strategy'].crop(sb),sb[:2])
# 3) redact account name + avatar on every plate
acc=(1538,10,1708,78)
for k,im in pl.items():
    reg=im.crop(acc).filter(ImageFilter.GaussianBlur(9)); im.paste(reg,acc[:2])
    big=im.resize((3840,1968),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2))
    big.save('assets/plates/%s.png'%k, optimize=True)
    print(k, big.size)
