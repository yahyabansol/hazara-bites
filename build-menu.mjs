// Static preview only. Keep the Hatch application and database outside the output.
import {readFileSync,writeFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const source = readFileSync('server/src/actions.ts','utf8')
const items = [...source.matchAll(/slug: "([^"]+)", name: "([^"]+)", description: "([^"]+)", category: "([^"]+)", pricePkr: (\d+), imageKey: "([^"]+)", spiceLevel: (\d+), isVeg: (true|false)/g)]
  .map(([,slug,name,description,category,price,key,heat,veg])=>({slug,name,description:description.replace(' Our bestseller.',''),category,price:+price,key,heat:+heat,veg:veg==='true'}))
const tiles = 'tikka malai-boti seekh platter karahi white-karahi mutton-karahi handi biryani sindhi-biryani pulao zinger smash fries naan gulab-jamun mint-margarita kashmiri-chai'.split(' ')
assert.deepEqual(items.map(x=>x.key).sort(),[...tiles].sort(),'Match each sample dish to a photo tile')
items.forEach(x=>x.tile=tiles.indexOf(x.key))
const areas = [...source.matchAll(/name: "([^"]+)", feePkr: (\d+)/g)].map(([,name,fee])=>({name,fee:+fee}))
const threshold = Number(source.match(/const FREE_DELIVERY_ABOVE_PKR = (\d+)/)?.[1])
assert(areas.length && threshold>0)
for (const file of ['mascot.webp','food0.webp','food1.webp','index.html','style.css','menu.js']) assert(statSync('menu/'+file).size>0)
writeFileSync('menu/catalog.js','const catalog = '+JSON.stringify({items,areas,threshold},null,2)+';\n')
console.log('Preview built with',items.length,'dishes and',areas.length,'delivery areas.')
