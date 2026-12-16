import text from '../TERMS.md?raw'
import license from '../LICENSE?raw'

export const rulesUrl='https://www.littleleague.org/playing-rules/'
export const sourceUrl='https://github.com/Hendler/safe'+(import.meta.env.VITE_SOURCE_SHA?'/tree/'+import.meta.env.VITE_SOURCE_SHA:'')
export const notice='<a href="#terms">Terms &amp; licenses</a> · <a href="'+sourceUrl+'">Source code</a>'

export const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function terms() {
  const doc=escapeText(text).trim().split(/\n\n/).map(para=>{
    if(para.startsWith('# ')) return '<h1 tabindex="-1">'+para.slice(2)+'</h1>'
    if(para.startsWith('## ')) return '<h2>'+para.slice(3)+'</h2>'
    return '<p>'+para.replace(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g,'<a href="$2">$1</a>')+'</p>'
  }).join('')
  return '<article class="terms-doc">'+doc+'<p><a href="'+sourceUrl+'">Get the corresponding source code</a></p>'+
    '<details><summary>GNU AGPL version 3</summary><pre>'+escapeText(license)+'</pre></details></article>'
}
