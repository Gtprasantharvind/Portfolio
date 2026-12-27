import pikepdf, io, sys
from PIL import Image
from pikepdf import Name
src,dst=sys.argv[1],sys.argv[2]
pdf=pikepdf.open(src)
done=0
imgs=[o for o in pdf.objects if isinstance(o,pikepdf.Stream) and o.get('/Subtype')==Name.Image and '/SMask' not in [] ]
smasks={o.get('/SMask').objgen for o in imgs if '/SMask' in o}
for raw in imgs:
    if raw.objgen in smasks: continue
    if True:
        if raw.get('/Filter')==Name.DCTDecode: continue
        if raw.get('/BitsPerComponent')!=8 or raw.get('/ColorSpace') not in (Name.DeviceRGB,) and not str(raw.get('/ColorSpace','')).startswith('['): pass
        try:
            pim=pikepdf.PdfImage(raw); im=pim.as_pil_image()
        except Exception as e:
            continue
        if im.mode=="RGBA": im=im.convert("RGB")
        if im.mode not in ("RGB",): continue
        w,h=im.size
        if w*h<400_000: continue
        k=0.68                                   # ~300 → ~200 ppi
        im2=im.resize((int(w*k),int(h*k)),Image.LANCZOS)
        b=io.BytesIO(); im2.save(b,"JPEG",quality=84,optimize=True)
        raw.write(b.getvalue(),filter=Name.DCTDecode)
        raw.Width,raw.Height=im2.size; raw.ColorSpace=Name.DeviceRGB; raw.BitsPerComponent=8
        if '/DecodeParms' in raw: del raw['/DecodeParms']
        if '/SMask' in raw:                       # resize the alpha mask to match
            sm=raw.SMask; m=pikepdf.PdfImage(sm).as_pil_image().resize(im2.size,Image.LANCZOS)
            sm.write(__import__('zlib').compress(m.tobytes(),9),filter=Name.FlateDecode)
            sm.Width,sm.Height=im2.size
            if '/DecodeParms' in sm: del sm['/DecodeParms']
        done+=1
pdf.save(dst,compress_streams=True,object_stream_mode=pikepdf.ObjectStreamMode.generate)
print("recompressed",done)
