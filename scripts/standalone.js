// Pack the production build for local review or a classroom without Wi-Fi.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname,join } from 'node:path'

const read=file=>readFileSync(file,'utf8')
const data=(path,type)=>'data:'+type+';base64,'+readFileSync(path).toString('base64')
const licenses=['inter','montserrat'].map(font=>read('node_modules/@fontsource/'+font+'/LICENSE')).join('\n')
const threeLicense=read('node_modules/three/LICENSE')
function inlineModule(file) {
  const assets=dirname(file)
  const expected=new Set(readdirSync(assets).filter(name=>name.endsWith('.webp')))
  const script=read(file).replace(/new URL\("([\w-]+\.webp)",import\.meta\.url\)\.href/g,(_,name)=>{
    expected.delete(name)
    return JSON.stringify(data(join(assets,name),'image/webp'))
  })
  if (expected.size) throw Error('Missing offline photos '+[...expected].join(', '))
  return script.replace(/<\/script/gi,'<\\/script')
}
const inline=read('dist/index.html')
  .replace(/<link rel="icon"[^>]*href="([^"]+)"[^>]*>/,(_,path)=>`<link rel="icon" href="${data(join('dist',path),'image/svg+xml')}">`)
  .replace(/<script [^>]*src="([^"]+)"[^>]*><\/script>/,(_,path)=>
    '<script type="module">'+inlineModule(join('dist',path))+'</script>')
  .replace(/<link [^>]*href="([^"]+\.css)"[^>]*>/,(_,path)=>{
    const file=join('dist',path)
    return '<style>'+read(file).replace(/url\(["']?([^)"']+\.(woff2?))["']?\)/g,(_,url,ext)=>
      'url('+data(join(dirname(file),url),'font/'+ext)+')')+'</style>'
  })
  .replace('</head>',()=>'<script type="text/plain" id="third-party-licenses">'+threeLicense+'\n'+licenses+'</script></head>')
if (/<script [^>]*src=|<link [^>]*href="(?!data:)/.test(inline)) throw Error('Unexpected build assets')
for(const name of ['LICENSE','TERMS.md']) writeFileSync('dist/'+name,read(name))
writeFileSync('dist/safe.html',inline)
writeFileSync('dist/open.js', "location.replace('./dist/safe.html' + location.search + location.hash)\n")
writeFileSync('dist/font-licenses.txt',licenses)
writeFileSync('dist/three-license.txt',threeLicense)
