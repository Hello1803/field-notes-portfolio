const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
process.chdir(__dirname)
const out='dist'
fs.mkdirSync(out,{recursive:true})
for(const name of fs.readdirSync('.')){
 if(/\.(webp|woff2|txt|pdf|html)$/.test(name)||['journal.css','journal.js','content.js','CREDITS.md'].includes(name)){
  if(['light.webp','mobile.webp'].includes(name))continue
  fs.copyFileSync(name,path.join(out,name))
 }
}
const css=fs.readFileSync('journal.css','utf8').replace(/url\((light|mobile)\.webp\)/g,'none')
fs.writeFileSync('dist/journal.css',esbuild.transformSync(css,{loader:'css',minify:true}).code)
esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['src/desktop.js'],bundle:true,minify:true,loader:{'.webp':'file'},assetNames:'[name]',outfile:'dist/desktop.min.js',nodePaths:require.resolve.paths('three')})

