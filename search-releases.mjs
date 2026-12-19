// Record meaningful updates in both languages here, newest first.
// Keep build dates separate from the content dates advertised to crawlers.
const firstPublished='2026-12-19'
const releases=[
 {date:'2026-12-19',slugs:[
  '', 'about','contact','privacy','terms','faq','blog','blog/kb-vs-pixels','blog/scan-or-original',
  'compress-pdf-to-200kb','compress-pdf-to-500kb','resize-image-to-20kb','resize-image-to-50kb','image-to-pdf-200kb',
  'compress-pdf','compress-image','signature-resizer','images-to-pdf','increase-image-size-in-kb','resize-image',
  'pdf-to-word','edit-pdf','passport-photo','merge-pdf',
  ...['ssc','upsc','jee','ibps','rrb','neet','cuet','gate','sat','act','pan'].map(id=>'exams/'+id)
 ]},
 {date:'2026-12-19',slugs:[
   '', 'signature-resizer', 'increase-image-size-in-kb', 'compress-image', 'compress-pdf',
   'images-to-pdf', 'png-to-pdf', 'jpg-to-pdf', 'signature', 'photo', 'resize-image',
   'upload-check', 'guides/compress-pdf-to-2mb', 'guides/compress-photo-to-50kb'
 ]}
]
export const lastModified=slug=>releases.find(r=>r.slugs.includes(slug))?.date??firstPublished
export const releasePaths=releases[0].slugs.flatMap(slug=>{
 const path=slug?'/'+slug+'/':'/'
 return [path,'/hi'+path]
})
