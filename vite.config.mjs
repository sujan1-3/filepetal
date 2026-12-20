import {defineConfig} from 'vite'
export default defineConfig({
 // Serve even small font subsets as files, as required by the same-origin font policy.
 build:{assetsInlineLimit:file=>file.endsWith('.woff2')?false:undefined},
 worker:{format:'es'},
 optimizeDeps:{exclude:['pptx-browser','@jsquash/avif','@jsquash/jxl','@ffmpeg/ffmpeg']},
 plugins:[{
  name:'filepetal-local-fonts',enforce:'pre',
  transform(code,id){
   if(id.replaceAll('\\','/').endsWith('/pptx-browser/src/render.js')){
    // In 4.1.5 the bullet parser reads defRPr before its declaration on a paragraph with properties.
    const from="parseBullet(pPr, defRPr, themeColors, themeData) : null"
    if(!code.includes(from))this.error('Check slide paragraph style resolution')
    return code.replace(from,"parseBullet(pPr, g1(pPr, 'defRPr'), themeColors, themeData) : null")
     // Text runs already return CSS, whereas shapes use color objects.
     .replace("ctx.fillStyle = c ? colorToCss(c) : '#000000';","ctx.fillStyle = typeof c === 'string' ? c : c ? colorToCss(c) : '#000000';")
     .replace("if (ln) return ln;","if (ln) return ln.children.length || ln.hasAttributes() ? ln : null;")
     .replace("console.warn('Error rendering shape:', ln, e);","throw e;")
   }
   if(!id.replaceAll('\\','/').endsWith('/pptx-browser/src/index.js'))return
   // Keep presentation font names on this device. Use installed font substitutes.
   const network='await loadGoogleFontsFor(usedFonts, this.themeData);'
   if(!code.includes(network))this.error('Review PowerPoint local font handling before publishing.')
   return code.replace(network,'')
  }
 }]
})
