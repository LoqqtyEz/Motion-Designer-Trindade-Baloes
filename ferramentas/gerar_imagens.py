import torch,sys,time,json
from diffusers import StableDiffusionXLPipeline as P,DPMSolverSDEScheduler,EulerDiscreteScheduler
torch.set_num_threads(4)
p=P.from_pretrained('rv',variant='fp16',torch_dtype=torch.bfloat16,use_safetensors=True)
p.vae.to(torch.float32)
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing')
p.unet.to(memory_format=torch.channels_last)
p.set_progress_bar_config(disable=True)
NEG="color cast, cartoon, 3d render, painting, illustration, deformed hands, extra fingers, bad anatomy, text, watermark, logo, frame, blurry, lowres, nudity"
jobs=json.load(open(sys.argv[1]))
for j in jobs:
    for s in j['seeds']:
        t=time.time()
        l=p(j['p'],negative_prompt=NEG+j.get('n',''),num_inference_steps=6,guidance_scale=1.4,width=j.get('w',832),height=j.get('h',1024),generator=torch.Generator().manual_seed(s),output_type='latent').images
        with torch.no_grad(): x=p.vae.decode(l.float()/p.vae.config.scaling_factor).sample
        p.image_processor.postprocess(x)[0].save(f"fontes/ia/{j['id']}_{s}.png"); print(j['id'],s,round(time.time()-t),flush=True)
