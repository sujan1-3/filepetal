// Run with Node 26. All samples are synthetic and generated in memory.
import assert from 'node:assert/strict'
import test from 'node:test'
import {PDFDocument,PDFName} from 'pdf-lib'
import {inspectText,replaceText,replacementIssue} from './src/textEdit.ts'
import {matchLines,searchLines,changedSpan} from './src/editLayout.ts'

async function fixture(body,cmap){
  const doc=await PDFDocument.create(),page=doc.addPage([500,400]),ctx=doc.context
  const font={Type:'Font',Subtype:'Type1',BaseFont:'Helvetica-Bold',Encoding:'WinAnsiEncoding'}
  if(cmap){
    Object.assign(font,{Subtype:'TrueType',BaseFont:'ScanFont',FirstChar:0,LastChar:127,
      Widths:Array(128).fill(500),ToUnicode:ctx.register(ctx.flateStream(cmap))})
  }
  page.node.set(PDFName.of('Resources'),ctx.obj({Font:{F1:ctx.register(ctx.obj(font))}}))
  page.node.set(PDFName.of('Contents'),ctx.register(ctx.flateStream(body)))
  return doc.save()
}
const scannerMap='1 beginbfrange\n<20> <5F> <0020>\n<60> <7E> <0060>\nendbfrange'
const hidden='q .5 0 0 .5 5 6 cm BT /F1 1 Tf 3 Tr '+
 '24 0 0 30 80 600 Tm (moon ) Tj 24 0 0 30 20 600 Tm (Blue ) Tj '+
 '24 0 0 30 20 520 Tm (Blue ) Tj 24 0 0 30 80 520 Tm (sky ) Tj ET Q'

test('underreported CMap counts and hidden OCR words use their actual positions',async()=>{
  const input=await fixture(hidden,scannerMap)
  const runs=await inspectText(input,1)
  assert.equal(runs.length,4)
  assert.ok(runs.every(r=>r.hidden&&!r.editable))
  assert.deepEqual(runs[1].position,{x:15,y:306,width:24,height:15})
  assert.ok(replacementIssue(runs[1],'New'))
  assert.equal(replacementIssue(runs[1],'New',18),undefined)
  const change={page:1,before:'Blue ',after:'New',occurrence:1,searchWidth:18}
  const out=await replaceText(input,[change])
  const result=await inspectText(out,1)
  assert.deepEqual(result.map(r=>r.text),['moon ','Blue ','New ','sky '])
  assert.equal(result[2].position.width,18)
  assert.deepEqual(result[3].position,runs[3].position)
  assert.deepEqual((await inspectText(input,1)).map(r=>r.text),runs.map(r=>r.text))
  await assert.rejects(replaceText(input,[{...change,searchWidth:undefined}]))
  await assert.rejects(replaceText(input,[{...change,occurrence:undefined}]))
  await assert.rejects(replaceText(input,[{...change,after:'漢'}]))
})

test('expanding a scan word moves its search box and keeps the next word anchored',async()=>{
  const bytes=await fixture('q .5 0 0 .5 5 6 cm BT /F1 1 Tf 3 Tr 24 0 0 30 20 520 Tm (Blue ) Tj (sky ) Tj ET Q',scannerMap)
  const before=await inspectText(bytes,1)
  const edit={page:1,before:'Blue ',after:'Green',occurrence:0,searchWidth:28,searchOffset:-2}
  const first=await replaceText(bytes,[edit])
  const result=await inspectText(first,1)
  assert.deepEqual(result.map(r=>r.text),['Green ','sky '])
  assert.ok(Math.abs(result[0].position.x-13)<.001)
  assert.ok(Math.abs(result[0].position.width-28)<.001)
  assert.ok(Math.abs(result[1].position.x-before[1].position.x)<.001)
  const second=await replaceText(first,[{...edit,before:'Green ',after:'Red',searchWidth:18,searchOffset:2}])
  const again=await inspectText(second,1)
  assert.ok(Math.abs(again[0].position.x-before[0].position.x)<.001)
  assert.ok(Math.abs(again[1].position.x-before[1].position.x)<.001)
  await assert.rejects(replaceText(bytes,[{...edit,searchOffset:NaN}]))
})

test('group words in reading order and replace only the changed span',async()=>{
  const runs=await inspectText(await fixture(hidden,scannerMap),1)
  const convert=(x,y)=>[x,400-y]
  const lines=matchLines([],runs,convert,1,500,400,true)
  assert.equal(lines.length,4)
  const rows=searchLines(lines)
  assert.deepEqual(rows.map(r=>r.text),['Blue moon','Blue sky'])
  const part=changedSpan(rows[1],'Red sky')
  assert.equal(part.target.run.occurrence,1)
  assert.equal(part.target.text,'Blue')
  assert.equal(part.text,'Red')
  assert.equal(changedSpan(rows[1],'Blue').target.text,'sky')
  assert.equal(changedSpan(rows[1],'Blue high sky').target.text,'Blue sky')
  assert.equal(matchLines([],runs,convert,1,500,400,false).length,0)
})

test('duplicate native lines, consecutive fragments and quoted text keep the correct anchors',async()=>{
  const bytes=await fixture('BT /F1 20 Tf 1 0 0 1 20 360 Tm 35 TL (Sum) Tj (mer) Tj (Summer) \' 0 0 (Summer) " (Next) \' ET')
  const runs=await inspectText(bytes,1)
  assert.deepEqual(runs.map(r=>r.text),['Summer','Summer','Summer','Next'])
  assert.deepEqual(runs.map(r=>r.position.y),[360,325,290,255])
  const boxes=runs.map(r=>({text:r.text,x:r.position.x,y:390-r.position.y,baseline:400-r.position.y,
    w:r.position.width,size:20,h:20,family:'sans-serif'}))
  const lines=matchLines(boxes.reverse(),runs,(x,y)=>[x,400-y],1,500,400,false)
  assert.deepEqual(lines.map(l=>l.run.occurrence),[0,1,2,0])
  const change={page:1,before:'Summer',after:'Spring',occurrence:2}
  const result=await inspectText(await replaceText(bytes,[change]),1)
  assert.deepEqual(result.map(r=>r.text),['Summer','Summer','Spring','Next'])
  assert.deepEqual(result.map(r=>r.position.y),runs.map(r=>r.position.y))
  assert.ok(result.every(r=>r.font==='Helvetica-Bold'&&r.editable&&!r.hidden))
  assert.ok(replacementIssue(runs[0],'First day of spring'))
  assert.equal(replacementIssue(runs[0],'First day of spring',undefined,4),undefined)
  await assert.rejects(replaceText(bytes,[change,change]))
  await assert.rejects(replaceText(bytes,[{...change,searchWidth:20}]))
})

test('bad or conflicting mappings do not produce editable targets',async()=>{
  for(const map of [scannerMap.replace('1 begin','4 begin'),scannerMap.replace('<60>','<50>'),scannerMap.replace('endbfrange','endbfchar')]){
    assert.equal((await inspectText(await fixture(hidden,map),1)).length,0)
  }
})
