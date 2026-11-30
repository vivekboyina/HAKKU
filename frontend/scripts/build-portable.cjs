// Native-binary-free production build for the bundled demo.
const fs = require('node:fs')
const path = require('node:path')
const {transform} = require('sucrase')
const postcss = require('postcss')
const tailwind = require('tailwindcss')
const autoprefixer = require('autoprefixer')
const modules = new Map()
const providers = Object.fromEntries([
  ['markdown-to-jsx','markdown-to-jsx/dist/index.cjs'],
  ['react','react/cjs/react.production.js'],
  ['react-dom','react-dom/cjs/react-dom.production.js'],
  ['react-dom/client','react-dom/cjs/react-dom-client.production.js'],
  ['scheduler','scheduler/cjs/scheduler.production.js']
].map(([name,file])=>[name,path.resolve('node_modules',file)]))

function resolveFile(name,from) {
  if(providers[name]) return providers[name]
  const base=path.resolve(path.dirname(from),name)
  const file=[base, base+'.js',base+'.jsx'].find(f=>fs.existsSync(f) && fs.statSync(f).isFile())
  if(!file) throw new Error('Missing module '+name+' in '+from)
  return file
}
function compile(file) {
  if(modules.has(file)) return modules.get(file).id
  const entry={id:modules.size,code:''}
  modules.set(file,entry)
  let code=fs.readFileSync(file,'utf8')
  if(file.endsWith('.json')) code='module.exports='+code
  else if(!Object.values(providers).includes(file)) {
    code=code.replace(/import\s+['"]\.\/index.css['"];?/g,'')
    code=code.replace(/import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"];?/g,(_,names)=>
      names.split(',').map(name=>{
        name=name.trim()
        const icon=name.replace(/([a-z])([A-Z0-9])/g,'$1-$2').toLowerCase()
        return "import "+name+" from "+JSON.stringify(path.resolve('node_modules/lucide-react/dist/esm/icons', icon+'.js'))+";"
      }).join('\n'))
    code=transform(code,{transforms:['jsx','imports'],production:true}).code
  }
  entry.code=code.replace(/require\((['"])([^'"]+)\1\)/g,(_,q,name)=>'load('+compile(resolveFile(name,file))+')')
  return entry.id
}
async function build(){
  const id=compile(path.resolve('src/main.jsx'))
  const bundle=Array.from(modules.values(),e=>'function(module,exports,load){\n'+e.code+'\n}').join(',\n')
  const js='(()=>{const modules=['+bundle+'];const cache={};function load(id){if(!cache[id]){const m=cache[id]={exports:{}};modules[id](m,m.exports,load)}return cache[id].exports}load('+id+')})();'
  const style=await postcss([tailwind(),autoprefixer()]).process(fs.readFileSync('src/index.css','utf8'),{from:'src/index.css'})
  fs.mkdirSync('dist/assets',{recursive:true})
  fs.writeFileSync('dist/assets/app.js',js)
  fs.writeFileSync('dist/assets/app.css',style.css)
  fs.copyFileSync('public/hakku-icon.svg','dist/hakku-icon.svg')
  fs.writeFileSync('dist/index.html',fs.readFileSync('index.html','utf8').replace('<script type="module" src="/src/main.jsx"></script>','<link rel="stylesheet" href="/assets/app.css"><script defer src="/assets/app.js"></script>'))
  console.log('Built demo with '+modules.size+' modules.')
}
build().catch(e=>{console.error(e);process.exitCode=1})
