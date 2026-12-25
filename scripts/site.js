(() => {
  'use strict'
  const all = (q, root=document) => [...root.querySelectorAll(q)]
  const one = q => document.querySelector(q)
  const header = one('header'), menu = one('.menu')
  const compact = window.matchMedia('(max-width: 760px)')
  const setOpen = on => {
    header.classList.toggle('open',on)
    menu.setAttribute('aria-expanded',String(on))
  }
  header.classList.add('ready')
  menu.hidden = false
  menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'))
  document.addEventListener('click',e=>{ if(!header.contains(e.target) || e.target.closest('a')) setOpen(false) })
  document.addEventListener('focusin',e=>{if(!header.contains(e.target)) setOpen(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.classList.contains('open')) {setOpen(false);menu.focus()}
  })
  compact.addEventListener('change',()=>setOpen(false))

  function group(key, update) {
    const buttons=all('[data-'+key+']')
    if(!buttons.length) return
    const select=button=>{
      buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)))
      update(button.dataset[key])
    }
    buttons.forEach(button=>button.addEventListener('click',()=>select(button)))
    select(buttons[0])
    buttons[0].parentElement.hidden=false
  }
  group('view',v=>{
    const real=v==='real'
    one('.engraving').hidden=real
    one('.built').hidden=!real
    one('.stage').classList.toggle('photos',real)
  })
  group('load',i=>all('[data-load-panel]').forEach(n=>n.hidden=n.dataset.loadPanel!==i))
  group('select',i=>all('[data-case]').forEach(n=>n.hidden=n.dataset.case!==i))
  group('lang',lang=>all('[data-case]').forEach(article=>{
    const open=article.querySelector('[data-language]:not([hidden]) details')?.open ?? false
    all('[data-language]',article).forEach(n=>{
      n.hidden=n.dataset.language!==lang
      if(!n.hidden) n.querySelector('details').open=open
    })
  }))

  const photos=all('.hfig > img')
  if(!photos.length || !window.HTMLDialogElement) return
  const modal=document.createElement('dialog')
  modal.setAttribute('aria-label','Enlarged project image')
  modal.innerHTML='<form method="dialog"><button type="button" class="zoom-toggle" aria-pressed="false">Full size</button><button autofocus>Close ×</button></form><div class="expanded" tabindex="0" role="region" aria-label="Image detail"></div>'
  const zoom=modal.querySelector('.zoom-toggle')
  const toggleZoom=()=>{
    const full=surface.firstElementChild.classList.toggle('zoom')
    zoom.setAttribute('aria-pressed',String(full))
    zoom.textContent=full?'Fit to window':'Full size'
  }
  zoom.addEventListener('click',toggleZoom)
  document.body.append(modal)
  const surface=modal.querySelector('.expanded')
  let last
  photos.forEach(photo=>{
    const trigger=document.createElement('button')
    trigger.className='inspect'
    trigger.setAttribute('aria-haspopup','dialog')
    trigger.setAttribute('aria-label','Enlarge image. '+photo.alt)
    photo.before(trigger)
    trigger.append(photo)
    trigger.addEventListener('click',()=>{
      const img=new Image()
      img.alt=photo.alt
      img.src=photo.src
      surface.replaceChildren(img)
      surface.scrollTo(0,0)
      zoom.textContent='Full size'
      zoom.setAttribute('aria-pressed','false')
      img.addEventListener('click',toggleZoom)
      last=trigger
      modal.showModal()
    })
  })
  modal.addEventListener('click',event=>{ if(event.target===modal) modal.close() })
  modal.addEventListener('close',()=>last?.focus({preventScroll:true}))
})()

