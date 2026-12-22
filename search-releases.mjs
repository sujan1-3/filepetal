import {products} from './src/products.ts'
// Record meaningful updates in both languages here, newest first.
// Keep build dates separate from the content dates advertised to crawlers.
const firstPublished='2026-12-19'
const examIds=['jee','upsc','ssc','ssc-chsl','ssc-gd','ssc-mts','ibps','ibps-clerk','sbi-clerk','rrb','neet','pan','gate','cuet','sat','act','lsat','hsk','jlpt','toeic','csat','gaokao','topik','bcs','mbbs','utme','enem','yks','ielts','toefl','gre','gmat','pte','det','cambridge','celpip','mcat','usmle','ucat','ucat-anz','nbt']
const releases=[
 {date:'2026-12-22',slugs:['exams',...examIds.map(id=>'exams/'+id),'signature-resizer','delete-pdf-pages','duplex-pdf','signature','merge-pdf','pdf-to-word','heic-to-jpg','sign-pdf','all-tools']},
 {date:'2026-12-22',slugs:['exams']},
 {date:'2026-12-22',slugs:['resize-image-to-100kb','resize-image-to-200kb','compress-pdf-to-100kb','compress-pdf-to-300kb','compress-image','compress-pdf']},
 {date:'2026-12-20',slugs:['']},
 {date:'2026-12-20',slugs:['edit-pdf','privacy']},
 {date:'2026-12-19',slugs:['edit-pdf']},
 {date:'2026-12-19',slugs:['upsc-triple-signature']},
 {date:'2026-12-19',slugs:['','privacy']},
 {date:'2026-12-19',slugs:[
   'exams/jee','exams/upsc','exams/ssc','exams/ibps','exams/rrb','exams/neet','exams/pan','exams/gate',
   'exams/cuet','exams/act','exams/hsk','exams/jlpt','exams/csat','exams/bcs','exams/mbbs'
 ]},
 {date:'2026-12-19',slugs:[
   ...products.map(([id])=>id),
   '', 'all-tools','exams-and-forms','pdf-tools','convert','image-tools','scan-tools','studio',
   'compress-pdf-to-200kb','compress-pdf-to-500kb','resize-image-to-20kb','resize-image-to-50kb','image-to-pdf-200kb',
   'passport-photo','signature-resizer','photo','signature','upload-check','forms/w-9','forms/ds-11','forms/1099-misc',
   'compress-pdf','edit-pdf','merge-pdf','sign-pdf','split-pdf','organize-pdf','redact-pdf','compare-pdf','split-by-size',
   'add-image-to-pdf','combine-pdfs','delete-pdf-pages','watermark-pdf','page-numbers','booklet-pdf',
   'images-to-pdf','pdf-to-word','word-to-pdf','pdf-to-pptx','pptx-to-pdf','pdf-to-excel','excel-to-pdf','pdf-to-images',
   'pdf-to-jpg','pdf-to-png','jpg-to-pdf','png-to-pdf','convert-image','heic-to-jpg',
   'compress-image','resize-image','resize-image-in-cm','increase-image-size-in-kb','crop-image','remove-metadata','contact-sheet',
   'ocr-pdf','scan-to-pdf','scan-cleanup','split-spreads','duplex-pdf','pdf-to-text',
   'privacy','faq','guides/make-a-pdf-searchable'
 ]},
 {date:'2026-12-19',slugs:['','all-tools','exams-and-forms','upsc-triple-signature','exams','exams/jee','exams/upsc','exams/neet','exams/ibps','studio']},
 {date:'2026-12-19',slugs:[
   '', 'all-tools','exams-and-forms','pdf-tools','convert','image-tools','scan-tools','studio',
   'compress-pdf-to-200kb','compress-pdf-to-500kb','resize-image-to-20kb','resize-image-to-50kb','image-to-pdf-200kb',
   'passport-photo','signature-resizer','photo','signature','upload-check','forms/w-9','forms/ds-11','forms/1099-misc',
   'compress-pdf','edit-pdf','merge-pdf','sign-pdf','split-pdf','organize-pdf','redact-pdf','compare-pdf','split-by-size',
   'add-image-to-pdf','combine-pdfs','delete-pdf-pages','watermark-pdf','page-numbers','booklet-pdf',
   'images-to-pdf','pdf-to-word','word-to-pdf','pdf-to-pptx','pptx-to-pdf','pdf-to-excel','excel-to-pdf','pdf-to-images',
   'pdf-to-jpg','pdf-to-png','jpg-to-pdf','png-to-pdf','convert-image','heic-to-jpg',
   'compress-image','resize-image','resize-image-in-cm','increase-image-size-in-kb','crop-image','remove-metadata','contact-sheet',
   'ocr-pdf','scan-to-pdf','scan-cleanup','split-spreads','duplex-pdf','pdf-to-text',
   ...['jee','upsc','ssc','ibps','rrb','neet','pan','gate','cuet','act','hsk','jlpt','csat','bcs','mbbs'].map(id=>'exams/'+id),
   ...['united-states','india','united-kingdom','canada','singapore','china','hong-kong','new-zealand','japan',
     'south-korea','germany','ireland','france','australia','netherlands'].map(id=>'passport-photo/'+id)
 ]},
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
// Several entries can share the newest date. Announce all of them, once each.
export const releasePaths=[...new Set(releases.filter(r=>r.date===releases[0].date).flatMap(r=>r.slugs))].flatMap(slug=>{
 const path=slug?'/'+slug+'/':'/'
 return [path,'/hi'+path]
})
