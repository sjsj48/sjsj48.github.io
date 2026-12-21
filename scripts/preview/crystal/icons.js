const paths={
 back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',
 exit:'M11 4H4v16h7m-1-8h11m-5-5 5 5-5 5',
 walk:'M15 5a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM5 12l4-5 5 1 3 4 4 1M13 8l-3 6-2 5-5 2m7-7 5 2 2 6',
 top:'m2 9 10-6 10 6-10 6zM2 14l10 6 10-6',
 front:'M3 10h18L12 3zM5 10v10h14V10M3 20h18m-11 0v-6h4v6',
 orbit:'M17 5a7 7 0 1 0 2 8M5 12c-9 5 1 7 10 3s8-10 2-9m0-3v4l4 1',
 reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',
 film:'M8 6v12l10-6zM21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0',
 view:'M3 7h5l2-3h4l2 3h5v12H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 jump:'M4 12l8-8 8 8m-8-8v14m-7 3h14', down:'M4 9l8 8 8-8',
 guide:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM16 7l-6 3-3 7 7-3z',
 help:'M9 8a3 3 0 1 1 5 2c-1 1-2 1-2 4m0 3v.3M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0',
 talk:'M5 16H3V4h18v12h-9l-6 5v-5M8 10h.1M12 10h.1M16 10h.1'
}
function icons(){document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i.dataset.icon]+'"/></svg>')}
icons()
