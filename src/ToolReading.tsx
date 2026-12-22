import {type Language,type Local} from './catalog'
import {presets} from './pages'
import {Reading,type LessonCopy} from './Reading'

const en:Record<string,LessonCopy>={
 "compress-pdf":[
  "How to compress a PDF without losing small print",
  "Open your original and identify the hardest part to read. It might be the digits beneath a barcode or a pale stamp on a certificate. Keep that area in view for comparison.",
  "Choose a PDF and enter the maximum allowed size in KB. Start with Balanced for a scan. If the recipient gives no limit, use Auto and compare the savings.",
  "Open the downloaded copy at full size. Read the digits you picked, count the pages and check the edges. Try Light from the original if a fine line breaks up.",
  "A portal allows 500 KB for a four-page transcript. That leaves about 125 KB per page before document overhead. A page of colour seals may need more space than a plain page. Inspect the busiest page first.",
  "Why did the original come back?",
  "An efficient PDF can be smaller than a new set of page images. FilePetal keeps the smaller file. It also keeps the original when it already meets the specified ceiling.",
  "What if I need a working form or a digital signature?",
  "Keep the original. Rebuilding pages as pictures can lose form fields, clickable links, searchable text and signature information. Ask whether the recipient accepts an original attachment or separate files before compressing a signed document."
 ],
 "compress-image":[
  "How to reduce an image to a file size in KB",
  "Read the size line on the form. Note the permitted format, both ends of any KB range and whether the pixel dimensions are mandatory. Keep a separate copy of your original.",
  "Choose the photo and set a maximum. If the only requirement is a ceiling, leave some room below it. Use the original camera photo instead of a screenshot of the gallery.",
  "Compare the result with the source. Look around hair, glasses and letters where JPG compression often shows first. Check the final pixel dimensions again before submitting the file.",
  "A 3 MB phone photo must fit a 50 KB field. Try 49 KB for a strict upper limit. If the result is 43 KB but the form asks for exactly 350 × 450 pixels, use Application photo to keep both dimensions fixed.",
  "Will a transparent logo stay transparent?",
  "This tool makes a JPG on white. For a transparent logo, resize the image and choose PNG as the output. Check which file types the destination accepts before switching formats.",
  "Why is an image still too large after I crop it?",
  "A crop changes the area, while the amount of texture and the quality setting affect the encoded size. Grass, hair and patterned fabric need more space than a flat background. Measure the saved result in bytes."
 ],
 "signature-resizer":[
  "How to make a 10 to 20 KB signature JPG",
  "Sign once on clean paper in the ink your application specifies. Photograph it straight from above. Keep your phone parallel to the page and move the light if the phone casts a shadow.",
  "Choose the required frame and type the lower and upper KB limits. Leave the minimum blank if none is listed. For SSC, IBPS or SBI, use the 10–20 KB exam buttons, which set both limits. Check the preview before accepting automatic trimming.",
  "Inspect dots, loops and the ends of long strokes. Adjust ink sensitivity or turn trimming off if a light stroke disappears. Download the JPG and verify its dimensions separately.",
  "For a 140 × 60 pixel box, a wide signature may leave white space above and below the writing. That space preserves the shape. Stretching the writing to fill every pixel would change its proportions.",
  "Why does the writing look tiny?",
  "A speck, ruled line or distant mark can make the detected area too large. Start with a tighter, clean scan while leaving a small margin around every stroke.",
  "What if the JPG is smaller than the minimum?",
  "Try a clear original first. Optional padding adds blank JPEG comments when permitted. Some upload systems remove them. Check the actual portal preview and avoid padding when the instructions prohibit changes of this kind."
 ],
 "images-to-pdf":[
  "How to put several photos into one PDF",
  "Gather one picture per page. Rotate sideways pictures and crop out the desk before starting. Avoid trimming printed page numbers, handwritten notes or a seal near an edge.",
  "Add the images in reading order and check the list. Choose A4 or US Letter for a consistent printed packet. Match each photo keeps the individual aspect ratios of the pages.",
  "Enter a maximum only when the recipient sets a limit. Create the PDF, open it and compare the first and last page with the originals. Read small numbers in the middle too.",
  "Imagine three receipts for one expense report. Put them in date order and choose one paper size for easy printing. With a 600 KB limit they share about 200 KB per page, including the information the PDF needs to hold them together.",
  "Why is there white space around my pictures?",
  "A narrow receipt and a wide invoice have different proportions. Fitting each picture on a standard sheet leaves margins. Choose Match each photo if the recipient accepts mixed page sizes.",
  "Can I include an existing PDF?",
  "Use Combine PDFs for a mixture of images and PDF pages. Taking screenshots of a digital page can lose fine detail, selectable text and links. Keep the source document when those matter."
 ],
 "increase-image-size-in-kb":[
  "How to reach a minimum JPG file size",
  "Confirm that the form is asking for more bytes. A message about minimum width or height needs a different fix. Check the current image dimensions and file size before changing anything.",
  "Choose the original and enter a whole number above its current size. Pick a target away from either end of an allowed range. Check that the application permits re-encoding.",
  "Download the new JPG and inspect the result at normal size. Compare the pixel dimensions and look for the padding notice. Keep the original for any later edits.",
  "A 17,400-byte image already has the right frame. For a 20–50 KB range, a target of 32 KB makes a 32,000-byte JPG. A device dividing by 1,024 might display about 31.25 KiB for that same file.",
  "Why did the portal report a smaller number?",
  "Some portals create a fresh copy after upload. That process can discard the extra JPEG comments. If it does, use a naturally larger original that meets the rules.",
  "Can I use this to repair a blurry face?",
  "Extra bytes cannot recover missing image detail. Return to the original camera file or retake the portrait in steady light. Check focus on the eyes before choosing a target."
 ],
 "resize-image":[
  "How to resize a picture to exact pixel dimensions",
  "Write the required width first and height second. A 600 × 400 banner is horizontal, while a 400 × 600 portrait is vertical. Reversing these numbers changes which edges may be cropped.",
  "Choose Fit for a bounding box, padding for an exact canvas with spare space, or crop to fill the frame. Compare the preview with the original before exporting.",
  "Choose JPG for a photograph or PNG when you need transparency. Check the saved dimensions, especially after using Fit. Adjust the output quality if file size also matters.",
  "A 1200 × 800 picture fitted inside 600 × 600 becomes 600 × 400. Padding can put that image on a square with 100 pixels above and below. A square crop fills the space by discarding part of the sides.",
  "How do I preserve a face near the edge?",
  "Keep the whole picture with padding if the destination permits borders. If the result has to fill a square, use Crop image to position the subject before choosing the final dimensions.",
  "Does resizing to 1200 pixels make a small image sharper?",
  "An enlargement estimates extra pixels from nearby colours. It cannot restore original texture or missing letters. For a print or identity upload, return to the largest clear source."
 ],
 "pdf-to-word":[
  "How to choose the right PDF to Word conversion",
  "Try selecting a sentence in your PDF viewer. If it copies as readable text, choose editable text for rewriting. For a scanned page, run OCR first and check whether the words are recognized.",
  "Choose page images when you need a visual copy inside a Word document. Use this for a reference page or a diagram when the surrounding labels must stay in their original positions.",
  "Download the DOCX and open it in the application you will use to edit it. Compare headings, line endings, table cells, accents and page breaks against the original PDF.",
  "A two-column newsletter may extract the first line from each column before the second line of either. Read the first paragraph across a column break. If the order is wrong, rebuild the columns in Word using the original as a reference.",
  "Why can I select a whole page but not a word?",
  "The layout option places a picture of the page in the document. Return to the original and choose editable text. A scanned photograph of a page may need optical character recognition before text can be recovered.",
  "Will I get the original fonts and tables back?",
  "A PDF can store letters as positioned shapes without the original paragraph styles or cell structure. Check tables by following a value across its entire row. Recreate important rows manually when the columns move."
 ],
 "edit-pdf":[
  "How to correct a line of text in a PDF",
  "Open a copy, choose Edit text and click the words you want to correct. You can also search the current page. If a phrase appears twice, check the highlighted location before typing.",
  "Check the font label. Original font uses the letters stored in the PDF. On a searchable scan, select a word or choose Edit full line. If the spelling is correct but a word looks out of place, try Match surrounding print. Check the close-up before choosing Apply edit.",
  "Apply the change and open the downloaded PDF in a second viewer. Search for the updated words and check nearby content. Keep your original until the document is approved.",
  "If a meeting time changes from 9 AM to 10 AM, check the extra digit against the next column. For a schedule repeated on several pages, inspect each occurrence. A local edit may leave a second copy unchanged.",
  "Why is an exact font match unavailable?",
  "Some PDFs include only the letters used when they were created. On a scan, the printed text is a picture. For clearly separated Latin letters and digits, FilePetal looks for matching characters on the page and shows how many it found. It estimates the rest. Check the close-up, especially if the scan is blurred or the new word is longer. For images without selectable text, try OCR PDF first.",
  "Can I hide private information with a rectangle?",
  "A visible cover can leave underlying text available to search or copy. Use a dedicated redaction workflow and verify the saved result carefully. Never rely on a coloured shape or a visual replacement to remove private information."
 ],
 "passport-photo":[
  "How to choose a passport or visa photo format",
  "Select the destination and the document you are applying for. Read the linked instructions for your route. Online renewal, a printed application and a visa can ask for different photos even in the same country.",
  "Start with a recent, naturally lit portrait. Position the head inside the guide and check the top of the hair, chin and shoulders. Follow the authority’s instructions on expression, glasses, clothing and background.",
  "Choose the output for your application. Inspect a digital file at full size. For prints, use the intended paper size and print at actual size. Measure one copy before cutting the entire sheet.",
  "A 35 × 45 mm print is taller than it is wide. A 2 × 2 inch print is square. Changing just the units cannot turn one frame into the other. Return to the original portrait and frame a separate copy for each document.",
  "Can the tool tell whether my photo will be accepted?",
  "It helps you prepare the frame and file. The authority decides whether the image meets its rules. Check the current official example, particularly if a live camera or approved photographer is required.",
  "Why did the printed photo come out too small?",
  "A printer can shrink the whole sheet to fit its printable margins. Turn off automatic scaling, confirm the paper setting and measure the finished photo with a ruler before submitting it."
 ],
 "merge-pdf":[
  "How to merge PDFs in the right order",
  "Collect the original PDFs in a separate folder. Give each one a short sequence number while you are preparing the packet. Make a note of the page count and the first heading in each document.",
  "Choose the files together and move them into the required reading order. Every file contributes its pages as a group. If you need one page from a larger document, extract it first.",
  "Merge and open the download. Compare the total page count with your notes. Then check each point where one document ends and the next begins, especially after a landscape page.",
  "A cover letter has one page, a résumé has two and the work samples have four. The combined file should contain seven pages. The first sample should start on page four. These two checks can catch a duplicate attachment or a misplaced letter.",
  "Can I mix pages from two different paper sizes?",
  "Yes. Check the result in print preview before sending a packet for printing. A wide landscape sheet can appear much smaller than the surrounding pages when all of them are scaled to fit.",
  "Will a merged document keep its signatures and bookmarks?",
  "Do not rely on a new combined document to preserve certificate validation, interactive forms or document-level navigation. Keep signed originals available and check whether the recipient needs the separately issued files."
 ],
 "compress-pdf-to-200kb":[
  "How to fit a certificate into 200 KB",
  "Check whether the portal needs an original digitally signed certificate. Keep the issued copy untouched when it does. For an ordinary scanned copy, open the page and locate the smallest line of print.",
  "Add the PDF above. The maximum is already set to 200 KB. Use 199 KB if the instructions say strictly below 200 KB. Start with Balanced and run the compression.",
  "Compare the serial number, issue date, stamp and any code with the original. Try scanning the paper again under even light if the background is grainy. A clean page usually needs fewer bytes.",
  "A two-sided certificate in one PDF shares 200,000 bytes across both pages. If the back is mostly blank, the front may use more than half the space. Check that the reverse still includes every required endorsement.",
  "Does a 186 KB result need to be exactly 200 KB?",
  "An upper limit allows smaller files. Check for a separate lower bound before uploading. Increasing the size of an already readable PDF adds no benefit when the rule only gives a maximum.",
  "Why is the number on my computer different?",
  "A 200,000-byte file is about 195.3 KiB when counted in units of 1,024 bytes. Compare exact bytes in file properties. Avoid using the amount of space allocated on disk as the upload size."
 ],
 "compress-pdf-to-500kb":[
  "How to reduce a multi-page PDF to 500 KB",
  "Count the required pages before you start. Flag any page with a photograph, fine table or pale stamp. Check whether the instructions require the entire document, including the back and any blank pages.",
  "Select your PDF and confirm the 500 KB limit. Start with Light for fine print or Balanced for ordinary scans. Work from the original file each time you change the setting.",
  "Open the copy and check the page count. Read one row across the densest table and compare its decimals with the original. Check each differently sized page separately in print preview.",
  "For a five-page statement, 500 KB works out to about 100 KB per page including the PDF structure. An eight-page statement has about 62.5 KB per page. Full-colour letterheads can consume a substantial share of that space.",
  "Can I send two 500 KB PDFs?",
  "Only if the receiving form allows separate uploads with a limit per file. A single attachment field or a combined limit changes the calculation. Check the wording beside the button.",
  "Would 0.5 MB mean the same thing?",
  "In decimal units both refer to 500,000 bytes. Some interfaces round sizes or use a different unit. If a strict limit rejects a file on the boundary, try 490 KB and inspect the new copy."
 ],
 "resize-image-to-20kb":[
  "How to make a small JPG for a 20 KB field",
  "Check if the field expects a signature, an ID portrait or a different image. If it also specifies an exact frame, use the signature or application photo tool so that compression cannot shrink that frame unexpectedly.",
  "Start with a clear picture. Remove empty desk space around a paper scan, keeping the whole mark visible. Choose the image here and leave the preselected maximum at 20 KB.",
  "Check the JPG at its actual display size. Look for missing dots, broken lines and halos near the edges. Compare the pixel dimensions and the final byte count with the application.",
  "A signature box accepts 10–20 KB and asks for 140 × 60 pixels. A 16 KB picture measuring 180 × 80 passes the byte test alone. Switch to Signature resizer and set both dimensions and both size limits together.",
  "What if my file comes out at 8 KB?",
  "For a maximum alone this may be fine. If the form also has a minimum, try a clearer source and check the allowed frame. Very simple dark strokes on white often make small JPG files.",
  "Should I keep compressing the same JPG?",
  "Return to the original for each attempt. Repeated JPG encoding can soften the edges of handwriting. Scan in focus and use even lighting to reduce the need for heavy compression."
 ],
 "resize-image-to-50kb":[
  "How to prepare a portrait for a 50 KB upload",
  "Look at the form’s example photo first. Check whether the face must occupy a particular area or the background has to be plain. Frame the photo before trying to meet the byte limit.",
  "Add a clear portrait and keep the 50 KB maximum selected. A strict “less than” rule is easier to meet with 49 KB. Check that JPG is accepted for this field.",
  "Compare the downloaded portrait at normal size and at full resolution. Look at the pupils, hairline and edges of glasses. Check the final width and height against any pixel rule on the application.",
  "A 47,500-byte JPG fits a 50 KB ceiling. If the portal also asks for a portrait at 200 × 230 pixels, a square image of the same file size can still fail. Use the fixed frame in Application photo for that case.",
  "Why did my photograph get smaller on screen?",
  "If changing JPEG quality is insufficient, the compressor can reduce pixel dimensions. When the exact frame matters, select that frame first and use a tool that holds both dimensions steady.",
  "Can I use a screenshot from my phone?",
  "The original photo usually gives you more room to crop. A screenshot may include the gallery interface or extra borders and can already have lost detail. Check the portal’s rules on acceptable sources."
 ],
 "image-to-pdf-200kb":[
  "How to make one 200 KB PDF from photos",
  "Take a separate, straight photograph of each required page. Use even light and include the full edges of the document. Remove unrelated background while preserving every stamp and corner.",
  "Select the pictures in the order the recipient should read them. Use A4 for a consistent printed packet or match each photo if mixed page sizes are suitable. Keep the combined limit at 200 KB.",
  "Build the PDF and open the download. Check the first page, the page count and the smallest printed detail on each image. Confirm that no picture was included twice.",
  "Two JPGs of 115 KB and 128 KB total 243 KB. FilePetal re-encodes the pictures together and measures the completed PDF. Even two images of exactly 100 KB each would leave no room for the structure of the file.",
  "Should I make each photo 200 KB first?",
  "The setting covers the entire PDF. Start with the original photos so the tool can adjust quality across the whole set. Pre-compressing every image can lose detail before the document is built.",
  "What if one page is unreadable?",
  "Retake that picture closer to the document and check focus on the smallest letters. If a long set of photos cannot fit legibly, check whether the portal allows separate documents before splitting the packet."
 ],
 "resize-image-to-100kb":[
  "How to fit an image into 100 KB",
  "Read the field label for the format and any pixel size. Decide whether the picture is a portrait, an ID scan or a document page. A document needs readable text, while a portrait needs a clear face.",
  "Add the image and keep the 100 KB maximum selected. Use 99 KB if the instructions say below 100 KB. Start with the original instead of a copy that was already shrunk.",
  "Open the JPG at full size. Check small print, edges and skin tones. Compare the width and height with the form, because the byte count can pass while the pixel size fails.",
  "A phone photo of 3,000 × 4,000 pixels may weigh 2 MB. At 100 KB it keeps only about five percent of that data, so the tool lowers quality, dimensions or both. A tidy 800 × 1,000 pixel crop often looks better than a heavily compressed full frame.",
  "Is 100 KB the same as 0.1 MB?",
  "In decimal units, yes: 100 KB is 100,000 bytes and 0.1 MB is the same. Some systems count 1,024 bytes per KB. If the upload is rejected at the boundary, try 95 KB.",
  "Why is my result much smaller than 100 KB?",
  "A maximum allows smaller files. Plain backgrounds and small frames compress well. Look for a separate minimum before you upload, and only enlarge the file if the rules say you must."
 ],
 "resize-image-to-200kb":[
  "How to prepare an image for a 200 KB limit",
  "Check whether the field is for a photograph, a signed form or a certificate page. A 200 KB limit leaves room for fine detail, so keep the best-quality source you have.",
  "Choose the image and leave the maximum at 200 KB. Use 199 KB for a strict less-than rule. Keep the pixel size unless the instructions give a frame, in which case crop to that frame first.",
  "Zoom to full size and read the smallest text or check the edge of the face. Compare the byte count and dimensions with the portal wording, and keep the original for any later correction.",
  "A scanned certificate image of 2,400 × 3,300 pixels may be 1.8 MB. Fitting it into 200 KB removes about 89 percent of the bytes. If a stamp turns unclear, scan again at a lower resolution in even light, or save a PDF where the form allows it.",
  "Should I choose JPG or PNG?",
  "JPG is the output here. It is usually smaller for photographs and scans. Flat graphics with large single-colour areas may look sharper as PNG, but only if the form accepts that format.",
  "Can I make the file smaller than 200 KB to be safe?",
  "Yes, if the rules give only a maximum. A small margin avoids trouble when systems count bytes differently. Do not shrink more than necessary, because lost detail cannot be restored later."
 ],
 "compress-pdf-to-100kb":[
  "How to compress a PDF to 100 KB",
  "Count the pages the form really needs. At 100 KB, every extra page takes space from the others. Remove blank pages or unrelated attachments from your own copy before compressing.",
  "Select the PDF and keep the 100 KB maximum. Start with Balanced for a scan, or Light when there is fine print. Always compress from the original instead of a copy that was already reduced.",
  "Open the result and read the smallest line, the numbers beside signatures and any stamp. Confirm the page count, then check the final size in the saved file's details.",
  "A one-page letter scanned in colour may be 1.2 MB. A black-and-white scan of the same page can fall below 100 KB with little visible change. A three-page colour packet leaves about 33 KB per page, so check the busiest page first.",
  "What if the file will not reach 100 KB?",
  "Try fewer pages, a black-and-white or grayscale scan, or a lower scanning resolution at the source. Colour photographs inside a PDF use the most space. If the recipient allows it, ask whether a larger limit is available.",
  "Does compressing change how the text looks?",
  "It can. Scanned pages are images, so stronger compression softens the edges. A PDF made in a word processor usually has selectable text and shrinks without changing letters. Inspect it before sending."
 ],
 "compress-pdf-to-300kb":[
  "How to keep a short PDF under 300 KB",
  "List the pages that must be included. Mark any page with a photo, a table or a stamp, because those pages use the most space. Check whether the instructions need one combined file.",
  "Add the PDF and keep 300 KB as the maximum, or 299 KB for a strict below rule. Begin with Balanced. If a table breaks up, run Light again from the original file.",
  "Read the densest row of numbers and compare it with the original. Count the pages, scroll to the end and check the size shown in the saved file's details.",
  "A three-page statement at 300 KB has about 100 KB per page, before the small structure data of the file itself. A two-page file with one colour photograph may need more space for the photo and less for the text page, so inspect each page.",
  "Is 300 KB the same as 0.3 MB?",
  "In decimal units, yes: 300 KB is 300,000 bytes. A tool that counts 1,024 bytes per KB shows about 293 KB for the same limit. Compare exact bytes if a strict limit rejects the file.",
  "Can I split the document instead?",
  "Only when the form allows separate uploads. If it accepts one attachment, keep one file. Check the label beside the upload button, and use a split tool when each part has its own limit."
 ],
}
const hi:Record<string,LessonCopy>={
 "compress-pdf":[
  "छोटे अक्षर बचाते हुए PDF कैसे छोटी करें",
  "मूल PDF खोलकर वह हिस्सा खोजें जिसे पढ़ना सबसे कठिन है। यह बारकोड के नीचे की संख्या या प्रमाणपत्र पर हल्की मुहर हो सकती है। बाद में इसी हिस्से की तुलना करें।",
  "फ़ाइल चुनें और फ़ॉर्म में दी गई अधिकतम सीमा KB में भरें। स्कैन के लिए पहले संतुलित विकल्प चुनें। सीमा नहीं दी गई हो तो अपने आप वाला विकल्प आज़माएँ।",
  "डाउनलोड की गई प्रति पूरे आकार में खोलें। चुनी हुई संख्या पढ़ें, पन्ने गिनें और चारों किनारे देखें। बारीक रेखा टूट गई हो तो मूल से हल्का कंप्रेशन आज़माएँ।",
  "चार पन्नों की अंकतालिका के लिए कुल 500 KB मिले तो हर पन्ने का औसत 125 KB होगा। इसमें PDF की संरचना भी शामिल है। रंगीन मुहर वाला पन्ना सादे पन्ने से अधिक जगह ले सकता है। पहले वही जाँचें।",
  "मूल फ़ाइल ही क्यों मिली?",
  "कई बार मूल PDF पन्नों की नई इमेज से छोटी होती है। FilePetal छोटी प्रति रखता है। अगर मूल फ़ाइल पहले से सीमा के अंदर है तो वही मिलती है।",
  "भरने वाला फ़ॉर्म या डिजिटल हस्ताक्षर चाहिए तो क्या करें?",
  "मूल प्रति सँभालें। इमेज बनाते समय फ़ॉर्म फ़ील्ड, लिंक, खोजने योग्य टेक्स्ट और डिजिटल हस्ताक्षर की जानकारी हट सकती है। पहले पूछें कि मूल प्रति या अलग फ़ाइलें भेज सकते हैं या नहीं।"
 ],
 "compress-image":[
  "फ़ोटो को KB की सीमा में कैसे लाएँ",
  "फ़ॉर्म में फ़ाइल का प्रकार, न्यूनतम और अधिकतम साइज़ और पिक्सेल के नियम पढ़ें। फ़ोटो की एक मूल प्रति अलग रख लें ताकि दोबारा कोशिश करते समय साफ़ तस्वीर मिले।",
  "तस्वीर चुनें और अधिकतम सीमा भरें। केवल ऊपरी सीमा हो तो थोड़ी गुंजाइश रखें। फ़ोन की गैलरी का स्क्रीनशॉट लेने की जगह कैमरे वाली मूल तस्वीर चुनें।",
  "बनी हुई फ़ोटो को मूल से मिलाएँ। बाल, चश्मे के किनारे और अक्षर देखें। JPG में अक्सर इन्हीं जगहों पर बारीकी पहले कम होती है। अपलोड से पहले पिक्सेल दोबारा जाँचें।",
  "फ़ोन की 3 MB फ़ोटो 50 KB से कम करनी है। पहले 49 KB आज़माएँ। अगर नतीजा 43 KB है लेकिन फ़ॉर्म में ठीक 350 × 450 पिक्सेल चाहिए तो आवेदन फ़ोटो टूल से दोनों माप तय रखें।",
  "क्या लोगो की पृष्ठभूमि पारदर्शी रहेगी?",
  "यह टूल सफ़ेद पृष्ठभूमि पर JPG बनाता है। पारदर्शी लोगो के लिए इमेज का आकार बदलने वाले टूल में PNG चुनें। पहले देख लें कि वेबसाइट इसे स्वीकार करती है।",
  "काटने के बाद भी फ़ाइल बड़ी क्यों है?",
  "काटने से क्षेत्र बदलता है। टेक्सचर और गुणवत्ता भी फ़ाइल का साइज़ तय करते हैं। घास, बाल और छपे कपड़ों को सादी पृष्ठभूमि से अधिक जगह लगती है। नतीजा बाइट में जाँचें।"
 ],
 "signature-resizer":[
  "सिग्नेचर का साइज़ 10 से 20 KB कैसे करें",
  "आवेदन में बताई गई स्याही से साफ़ कागज़ पर हस्ताक्षर करें। ठीक ऊपर से फ़ोटो लें। फ़ोन कागज़ के समानांतर रखें और उसकी परछाईं पड़े तो रोशनी की दिशा बदलें।",
  "ज़रूरी फ़्रेम चुनें और न्यूनतम व अधिकतम KB भरें। न्यूनतम तय न हो तो खाली छोड़ें। SSC, IBPS या SBI के लिए 10–20 KB वाला बटन चुनें, जो दोनों सीमाएँ भर देता है। अपने आप किनारे काटने का नतीजा पहले झलक में जाँचें।",
  "बिंदु, घुमाव और लंबी रेखाओं के सिरे देखें। हल्की रेखा गायब हो तो स्याही की संवेदनशीलता बदलें या किनारे काटना बंद करें। डाउनलोड करके माप फिर जाँचें।",
  "140 × 60 पिक्सेल के फ़्रेम में चौड़े हस्ताक्षर के ऊपर और नीचे सफ़ेद जगह बच सकती है। यह जगह लिखावट का असली आकार बनाए रखती है। पूरा फ़्रेम भरने के लिए खींचने से अनुपात बदल जाएगा।",
  "लिखावट बहुत छोटी क्यों दिख रही है?",
  "दूर का धब्बा या कागज़ की लकीर भी लिखावट का हिस्सा लग सकती है। साफ़ स्कैन में हस्ताक्षर के चारों ओर थोड़ी जगह छोड़कर बाकी किनारे काटें।",
  "JPG न्यूनतम साइज़ से छोटी हो तो?",
  "पहले साफ़ मूल फ़ाइल लें। अनुमति हो तो पैडिंग से खाली JPEG टिप्पणियाँ जुड़ सकती हैं। कुछ पोर्टल इन्हें हटा देते हैं। पोर्टल पर झलक देखें और नियमों में मनाही हो तो पैडिंग न चुनें।"
 ],
 "images-to-pdf":[
  "कई फ़ोटो की एक PDF कैसे बनाएँ",
  "हर पन्ने की एक साफ़ तस्वीर रखें। तिरछी फ़ोटो सीधी करें और मेज़ का हिस्सा काटें। पन्ने का नंबर, हाथ से लिखे नोट या किनारे की मुहर न कटने दें।",
  "फ़ोटो पढ़ने के क्रम में जोड़ें और सूची जाँचें। एक जैसे प्रिंट के लिए A4 या US Letter चुनें। हर फ़ोटो के अनुसार रखने पर पन्नों का अनुपात अलग रह सकता है।",
  "अधिकतम सीमा तभी भरें जब नियम में दी हो। PDF बनाकर खोलें और पहले व आखिरी पन्ने मूल से मिलाएँ। बीच के पन्नों की छोटी संख्याएँ भी पढ़ें।",
  "खर्च की रिपोर्ट में तीन रसीदें लगानी हैं। तारीख के अनुसार लगाकर एक पेपर साइज़ चुनें। 600 KB की सीमा में हर पन्ने का औसत करीब 200 KB है। फ़ोटो को जोड़ने के लिए PDF की अपनी जानकारी भी इसी जगह में आती है।",
  "फ़ोटो के आसपास सफ़ेद जगह क्यों है?",
  "पतली रसीद और चौड़े बिल के अनुपात अलग होते हैं। एक जैसे पन्ने पर पूरी तस्वीर रखने से किनारे बचते हैं। अलग माप मान्य हों तो हर फ़ोटो के अनुसार पन्ना चुनें।",
  "क्या बनी हुई PDF भी जोड़ सकते हैं?",
  "फ़ोटो और PDF के लिए दोनों को साथ जोड़ने वाला टूल चुनें। स्क्रीनशॉट लेने से बारीकियाँ, चुनने योग्य टेक्स्ट और लिंक हट सकते हैं। मूल PDF सँभालकर रखें।"
 ],
 "increase-image-size-in-kb":[
  "JPG को न्यूनतम साइज़ तक कैसे बढ़ाएँ",
  "देखें कि फ़ॉर्म अधिक बाइट माँग रहा है या न्यूनतम चौड़ाई और ऊँचाई। पिक्सेल की समस्या का हल अलग है। बदलाव से पहले फ़ाइल का वर्तमान साइज़ और माप जाँचें।",
  "मूल फ़ोटो चुनें और मौजूदा साइज़ से बड़ा पूरा अंक भरें। अनुमत सीमा के दोनों सिरों से दूर का लक्ष्य रखें। आवेदन में दोबारा JPG बनाना मान्य होना चाहिए।",
  "नई JPG डाउनलोड करके सामान्य आकार में देखें। दोनों प्रतियों के पिक्सेल मिलाएँ और पैडिंग की सूचना पढ़ें। आगे के बदलावों के लिए मूल फ़ोटो रख लें।",
  "17,400 बाइट की फ़ोटो का फ़्रेम पहले से सही है। 20 से 50 KB की सीमा में 32 KB चुनने से 32,000 बाइट की JPG बनेगी। 1,024 से भाग देने वाला डिवाइस यही फ़ाइल लगभग 31.25 KiB दिखा सकता है।",
  "पोर्टल ने कम साइज़ क्यों बताया?",
  "कुछ पोर्टल अपलोड के बाद नई प्रति बनाते हैं। उसमें अतिरिक्त JPEG टिप्पणियाँ हट सकती हैं। ऐसा हो तो स्वाभाविक रूप से बड़ी और सभी नियमों के अनुरूप मूल फ़ोटो लें।",
  "क्या धुँधला चेहरा ठीक होगा?",
  "अधिक बाइट खोई बारीकियाँ वापस नहीं लाते। कैमरे की मूल फ़ोटो लें या स्थिर रोशनी में फिर तस्वीर खींचें। लक्ष्य चुनने से पहले आँखों पर फ़ोकस जाँचें।"
 ],
 "resize-image":[
  "तस्वीर का माप सही पिक्सेल में कैसे रखें",
  "पहले चौड़ाई और फिर ऊँचाई लिखें। 600 × 400 का बैनर आड़ा है और 400 × 600 की फ़ोटो खड़ी है। दोनों अंक उलटने से कटने वाले किनारे बदल जाते हैं।",
  "तय सीमा में पूरी तस्वीर के लिए फ़िट, ठीक माप के साथ खाली जगह के लिए पैडिंग और फ़्रेम भरने के लिए काटना चुनें। मूल से झलक मिलाएँ।",
  "फ़ोटो के लिए JPG और पारदर्शिता के लिए PNG चुनें। सेव की गई फ़ाइल के पिक्सेल जाँचें, खासकर फ़िट इस्तेमाल करने पर। फ़ाइल साइज़ भी मायने रखता हो तो गुणवत्ता बदलें।",
  "1200 × 800 की तस्वीर 600 × 600 में फ़िट करने पर 600 × 400 बनेगी। पैडिंग से ऊपर और नीचे 100 पिक्सेल खाली रखकर चौकोर फ़ोटो मिल सकती है। चौकोर काटने पर दोनों ओर का कुछ हिस्सा हट जाएगा।",
  "किनारे के पास का चेहरा कैसे बचाएँ?",
  "बॉर्डर की अनुमति हो तो पैडिंग से पूरी तस्वीर रखें। पूरा चौकोर भरना ज़रूरी हो तो अंतिम माप चुनने से पहले फ़ोटो काटने वाले टूल में चेहरे की जगह तय करें।",
  "क्या छोटी फ़ोटो को 1200 पिक्सेल करने से साफ़ दिखेगी?",
  "बड़ा करने पर पास के रंगों से नए पिक्सेल का अनुमान लगता है। खोई बारीकियाँ या अक्षर वापस नहीं आते। प्रिंट या पहचान के लिए सबसे साफ़ बड़ी मूल फ़ाइल लें।"
 ],
 "pdf-to-word":[
  "PDF से Word बनाते समय सही विकल्प कैसे चुनें",
  "PDF में एक वाक्य चुनकर कॉपी करें। सही टेक्स्ट मिले तो लिखावट बदलने वाला विकल्प चुनें। स्कैन के लिए पहले OCR चलाकर देखें कि शब्द सही पहचाने जा रहे हैं या नहीं।",
  "Word में मूल जैसा पन्ना चाहिए तो पन्नों वाली इमेज चुनें। संदर्भ पन्ने या चित्र के आसपास के नाम उसी जगह रखने हों तो यह तरीका काम आता है।",
  "DOCX डाउनलोड करके उसी ऐप में खोलें जिसमें बदलाव करने हैं। शीर्षक, पंक्ति के अंत, तालिका के खाने, मात्राएँ और पन्ने का विभाजन मूल से मिलाएँ।",
  "दो कॉलम वाले समाचारपत्र में पहले दोनों कॉलम की पहली पंक्ति और फिर दूसरी पंक्ति निकल सकती है। पहले पैराग्राफ़ को कॉलम बदलते हुए पढ़ें। क्रम बिगड़ा हो तो मूल देखकर Word में दोनों कॉलम दोबारा बनाएँ।",
  "एक शब्द की जगह पूरा पन्ना क्यों चुना जाता है?",
  "लेआउट वाले विकल्प में पन्ने की इमेज लगती है। मूल से बदलने योग्य टेक्स्ट चुनें। स्कैन किए पन्ने की तस्वीर से अक्षर निकालने के लिए पहले OCR की ज़रूरत हो सकती है।",
  "क्या पुराने फ़ॉन्ट और तालिकाएँ वापस मिलेंगी?",
  "PDF में अक्षरों की जगह दर्ज हो सकती है लेकिन पैराग्राफ़ की शैली या तालिका का ढाँचा नहीं। एक रकम को पूरी पंक्ति में देखकर जाँचें। कॉलम बदल जाएँ तो ज़रूरी पंक्तियाँ हाथ से ठीक करें।"
 ],
 "edit-pdf":[
  "PDF की एक पंक्ति कैसे ठीक करें",
  "फ़ाइल की प्रति खोलें और टेक्स्ट बदलें चुनें। जिस शब्द में सुधार करना है उस पर टैप करें या पन्ने पर उसे खोजें। एक ही शब्द दो बार हो तो लिखने से पहले चिह्नित जगह जाँचें।",
  "मूल फ़ॉन्ट का मतलब है कि PDF में मौजूद अक्षर इस्तेमाल होंगे। खोजने योग्य स्कैन पर एक शब्द चुनें या पूरी पंक्ति बदलें पर टैप करें। शब्द सही है लेकिन उसका फ़ॉन्ट अलग दिख रहा है तो आसपास के अक्षरों से मिलाएँ चुनें। बदलाव लागू करने से पहले पूर्वावलोकन जाँचें।",
  "बदलाव लागू करके डाउनलोड दूसरी PDF ऐप में खोलें। नए शब्द खोजें और आसपास की सामग्री जाँचें। दस्तावेज़ सही होने तक मूल प्रति सुरक्षित रखें।",
  "बैठक का समय सुबह 9 से 10 बजे हो जाए तो अतिरिक्त अंक के बाद अगले कॉलम की जगह देखें। समय कई पन्नों पर दिया हो तो हर जगह जाँचें। एक पंक्ति बदलने से दूसरी जगह लिखा हुआ समय पुराना रह सकता है।",
  "बिल्कुल वही फ़ॉन्ट क्यों नहीं मिल रहा?",
  "कुछ PDF में केवल पहले इस्तेमाल हुए अक्षर होते हैं। स्कैन में छपाई एक तस्वीर होती है। अगर अंग्रेज़ी के अक्षर और अंक साफ़ और अलग दिखते हैं, तो FilePetal उसी पन्ने पर उनसे मिलते हुए अक्षर खोजता है और उनकी गिनती दिखाता है। बाकी अक्षरों का अनुमान लगाया जाता है। अगर स्कैन धुँधला है या नया शब्द लंबा है तो बड़े पूर्वावलोकन में मिलान जाँचें। कोई शब्द न चुन पाएँ तो पहले PDF पर OCR आज़माएँ।",
  "क्या आयत से निजी जानकारी छिपा सकते हैं?",
  "ऊपर से ढकने पर नीचे का टेक्स्ट फिर भी खोजा या कॉपी किया जा सकता है। जानकारी हटाने वाला अलग टूल इस्तेमाल करें और सेव की हुई फ़ाइल जाँचें। रंगीन आकृति पर भरोसा न करें।"
 ],
 "passport-photo":[
  "पासपोर्ट या वीज़ा का फ़ोटो फ़ॉर्मैट कैसे चुनें",
  "देश और जिस दस्तावेज़ का आवेदन कर रहे हैं उसे चुनें। संबंधित आधिकारिक निर्देश पढ़ें। एक ही देश में ऑनलाइन नवीनीकरण, कागज़ी आवेदन और वीज़ा के नियम अलग हो सकते हैं।",
  "समान रोशनी में ली गई हाल की फ़ोटो से शुरू करें। सिर को गाइड में रखकर बालों का ऊपरी हिस्सा, ठोड़ी और कंधे देखें। चेहरे के भाव, चश्मे, कपड़े और पृष्ठभूमि के नियम पढ़ें।",
  "डिजिटल फ़ाइल को पूरे आकार में देखें। प्रिंट के लिए सही पेपर साइज़ चुनकर असली माप में छापें। पूरी शीट काटने से पहले एक फ़ोटो नापें।",
  "35 × 45 मिमी की फ़ोटो चौड़ाई से अधिक लंबी है। 2 × 2 इंच की फ़ोटो चौकोर है। इकाई बदलने से एक फ़्रेम दूसरे में नहीं बदलता। मूल तस्वीर से दोनों दस्तावेज़ों की अलग प्रतियाँ बनाएँ।",
  "क्या टूल बता सकता है कि फ़ोटो मंज़ूर होगी?",
  "टूल फ़्रेम और फ़ाइल तैयार करने में मदद करता है। स्वीकृति का फ़ैसला संबंधित प्राधिकरण करता है। ताज़ा आधिकारिक उदाहरण देखें, खासकर जहाँ लाइव कैमरा या अधिकृत फ़ोटोग्राफ़र चाहिए।",
  "प्रिंट छोटी क्यों निकली?",
  "प्रिंटर अपने मार्जिन के अंदर रखने के लिए पूरी शीट छोटी कर सकता है। अपने आप आकार बदलना बंद करें, कागज़ की सेटिंग देखें और जमा करने से पहले स्केल से फ़ोटो नापें।"
 ],
 "merge-pdf":[
  "कई PDF को सही क्रम में कैसे जोड़ें",
  "मूल PDF अलग फ़ोल्डर में रखें। तैयारी के समय हर फ़ाइल के नाम से पहले छोटा क्रमांक जोड़ें। प्रत्येक दस्तावेज़ के पन्ने गिनें और पहला शीर्षक लिख लें।",
  "सभी फ़ाइलें चुनकर पढ़ने के क्रम में लगाएँ। एक फ़ाइल के पन्ने साथ जुड़ेंगे। बड़े दस्तावेज़ का केवल एक पन्ना चाहिए तो पहले वह पन्ना निकालें।",
  "जोड़ने के बाद डाउनलोड खोलें। पन्नों की कुल गिनती अपने नोट से मिलाएँ। जहाँ एक दस्तावेज़ खत्म और दूसरा शुरू होता है वहाँ क्रम देखें, खासकर आड़े पन्ने के बाद।",
  "कवर लेटर का एक पन्ना, रिज़्यूमे के दो और काम के नमूनों के चार पन्ने हैं। कुल सात पन्ने बनने चाहिए। पहला नमूना चौथे पन्ने से शुरू होगा। इन दोनों जाँच से दो बार लगी फ़ाइल या ग़लत जगह का पत्र पकड़ सकते हैं।",
  "क्या अलग आकार वाले पन्ने जोड़ सकते हैं?",
  "हाँ। प्रिंट के लिए भेजने से पहले झलक देखें। सभी पन्ने एक जैसे कागज़ पर छापने के लिए छोटे करने पर आड़ा पन्ना आसपास के पन्नों से बहुत छोटा दिख सकता है।",
  "क्या डिजिटल हस्ताक्षर और बुकमार्क बचेंगे?",
  "नई संयुक्त PDF में प्रमाणपत्र की वैधता, भरने वाले फ़ॉर्म और दस्तावेज़ के लिंक पहले जैसे रहने की गारंटी नहीं है। हस्ताक्षर वाली मूल प्रतियाँ रखें और पूछें कि अलग से जारी फ़ाइलें चाहिए या नहीं।"
 ],
 "compress-pdf-to-200kb":[
  "प्रमाणपत्र 200 KB में कैसे रखें",
  "पहले देखें कि पोर्टल डिजिटल हस्ताक्षर वाला मूल प्रमाणपत्र माँगता है या नहीं। ऐसा हो तो जारी प्रति बिना बदलाव रखें। साधारण स्कैन में सबसे छोटी लिखावट वाला हिस्सा खोजें।",
  "ऊपर PDF चुनें। अधिकतम 200 KB पहले से तय है। निर्देश में 200 KB से कम लिखा हो तो 199 KB भरें। संतुलित विकल्प से शुरू करके फ़ाइल छोटी करें।",
  "क्रमांक, जारी होने की तारीख, मुहर और कोड मूल से मिलाएँ। पृष्ठभूमि दानेदार हो तो बराबर रोशनी में फिर स्कैन करें। साफ़ पन्ने को आम तौर पर कम बाइट चाहिए।",
  "दो तरफ़ वाले प्रमाणपत्र की एक PDF में दोनों पन्नों को कुल 2,00,000 बाइट मिलते हैं। पिछला हिस्सा अधिकतर खाली हो तो सामने वाला आधे से अधिक जगह ले सकता है। पीछे के सभी ज़रूरी निशान भी जाँचें।",
  "186 KB की फ़ाइल को ठीक 200 KB करना होगा?",
  "अधिकतम सीमा छोटी फ़ाइलों की अनुमति देती है। अपलोड से पहले न्यूनतम सीमा भी जाँचें। केवल अधिकतम सीमा हो तो साफ़ पढ़ी जा रही PDF का साइज़ बढ़ाने की ज़रूरत नहीं है।",
  "कंप्यूटर पर साइज़ अलग क्यों दिखता है?",
  "2,00,000 बाइट को 1,024 से भाग देने पर करीब 195.3 KiB मिलते हैं। फ़ाइल की जानकारी में सही बाइट देखें। डिस्क पर घिरी जगह अपलोड साइज़ से अलग हो सकती है।"
 ],
 "compress-pdf-to-500kb":[
  "कई पन्नों की PDF को 500 KB में कैसे रखें",
  "पहले ज़रूरी पन्ने गिनें। फ़ोटो, बारीक तालिका या हल्की मुहर वाले पन्ने पहचानें। देखें कि पूरा दस्तावेज़, पिछला हिस्सा और खाली पन्ने भी जमा करना ज़रूरी है या नहीं।",
  "PDF चुनकर 500 KB की सीमा जाँचें। बारीक प्रिंट के लिए हल्का और साधारण स्कैन के लिए संतुलित विकल्प आज़माएँ। सेटिंग बदलने पर हर बार मूल PDF लें।",
  "प्रति खोलकर पन्ने गिनें। सबसे घनी तालिका की पूरी पंक्ति पढ़कर दशमलव मूल से मिलाएँ। पन्नों के माप अलग हों तो प्रिंट की झलक में अलग-अलग जाँचें।",
  "पाँच पन्नों के विवरण में 500 KB का मतलब PDF की संरचना सहित हर पन्ने को औसतन 100 KB है। आठ पन्नों में यह 62.5 KB हो जाता है। रंगीन लेटरहेड इस जगह का बड़ा हिस्सा ले सकता है।",
  "क्या 500 KB की दो PDF भेज सकते हैं?",
  "तभी जब फ़ॉर्म हर फ़ाइल की सीमा अलग रखता हो और कई फ़ाइलें लेने देता हो। एक ही जगह या कुल सीमा हो तो गणना बदलेगी। बटन के पास के निर्देश पढ़ें।",
  "क्या 0.5 MB का भी यही मतलब है?",
  "दशमलव इकाई में दोनों 5,00,000 बाइट हैं। कुछ जगह साइज़ गोल करके दिखता है। सीमा पर फ़ाइल न लगे तो 490 KB आज़माकर नई प्रति फिर जाँचें।"
 ],
 "resize-image-to-20kb":[
  "20 KB के फ़ील्ड के लिए छोटी JPG कैसे बनाएँ",
  "फ़ॉर्म में हस्ताक्षर, पहचान की फ़ोटो या दूसरी इमेज में से क्या माँगा है देखें। तय माप हो तो हस्ताक्षर या आवेदन फ़ोटो टूल लें जिससे फ़्रेम अपने आप छोटा न हो।",
  "साफ़ तस्वीर से शुरुआत करें। कागज़ के आसपास मेज़ का हिस्सा काटें लेकिन पूरा निशान दिखे। इमेज चुनें और पहले से दिया अधिकतम 20 KB रहने दें।",
  "JPG को सामान्य आकार में देखें। गायब बिंदु, टूटी लकीर और किनारों पर धुँधलापन जाँचें। पिक्सेल और बाइट की अंतिम गिनती आवेदन से मिलाएँ।",
  "हस्ताक्षर के लिए 10 से 20 KB और 140 × 60 पिक्सेल चाहिए। 180 × 80 पिक्सेल की 16 KB फ़ोटो केवल बाइट की शर्त पूरी करती है। हस्ताक्षर टूल में दोनों माप और दोनों सीमाएँ एक साथ भरें।",
  "फ़ाइल 8 KB की बनी तो?",
  "केवल अधिकतम सीमा हो तो यह ठीक हो सकती है। न्यूनतम भी हो तो साफ़ मूल फ़ाइल से कोशिश करें और मान्य माप देखें। सफ़ेद कागज़ पर गहरी रेखाओं की JPG अक्सर छोटी बनती है।",
  "क्या उसी JPG को बार-बार छोटा करूँ?",
  "हर कोशिश के लिए मूल फ़ाइल लें। बार-बार JPG बनाने से लिखावट के किनारे धुँधले हो सकते हैं। तेज़ फ़ोकस और बराबर रोशनी रखें जिससे ज़्यादा कंप्रेशन की ज़रूरत कम हो।"
 ],
 "resize-image-to-50kb":[
  "50 KB के लिए पोर्ट्रेट कैसे तैयार करें",
  "पहले फ़ॉर्म में दी गई नमूना फ़ोटो देखें। चेहरे का हिस्सा तय है या पृष्ठभूमि सादी चाहिए, ये शर्तें पढ़ें। फ़ाइल छोटी करने से पहले फ़्रेम ठीक करें।",
  "साफ़ पोर्ट्रेट चुनें और 50 KB की सीमा रहने दें। 50 KB से कम लिखा हो तो 49 KB चुनें। इस जगह JPG मान्य है या नहीं जाँचें।",
  "डाउनलोड को सामान्य आकार और पूरे रिज़ॉल्यूशन में देखें। आँखें, बालों की रेखा और चश्मे के किनारे जाँचें। अंतिम चौड़ाई और ऊँचाई आवेदन के पिक्सेल से मिलाएँ।",
  "47,500 बाइट की JPG 50 KB के अंदर है। अगर पोर्टल 200 × 230 पिक्सेल का पोर्ट्रेट भी माँगता है तो उतने ही बाइट की चौकोर फ़ोटो अस्वीकार हो सकती है। ऐसे में आवेदन फ़ोटो में तय फ़्रेम लें।",
  "स्क्रीन पर तस्वीर छोटी क्यों दिखने लगी?",
  "केवल JPEG गुणवत्ता बदलने से काम न बने तो टूल पिक्सेल कम कर सकता है। तय माप ज़रूरी हो तो वही फ़्रेम पहले चुनें और दोनों माप स्थिर रखने वाला टूल इस्तेमाल करें।",
  "क्या फ़ोन का स्क्रीनशॉट इस्तेमाल कर सकते हैं?",
  "मूल फ़ोटो में काटने की ज़्यादा जगह मिलती है। स्क्रीनशॉट में गैलरी के बटन या अतिरिक्त किनारे आ सकते हैं और बारीकियाँ पहले ही कम हो सकती हैं। पोर्टल के नियम देखें।"
 ],
 "image-to-pdf-200kb":[
  "फ़ोटो से 200 KB की एक PDF कैसे बनाएँ",
  "हर ज़रूरी पन्ने की अलग और सीधी तस्वीर लें। रोशनी बराबर रखें और दस्तावेज़ के चारों किनारे दिखाएँ। आसपास का फ़ालतू हिस्सा काटें लेकिन हर मुहर और कोना बचाएँ।",
  "तस्वीरें पढ़ने के क्रम में चुनें। एक जैसे प्रिंट के लिए A4 या अलग माप मान्य हों तो हर फ़ोटो के अनुसार आकार चुनें। कुल सीमा 200 KB रखें।",
  "PDF बनाकर डाउनलोड खोलें। पहला पन्ना, कुल पन्ने और हर इमेज की सबसे छोटी लिखावट जाँचें। देखें कि एक फ़ोटो दो बार न लगी हो।",
  "115 KB और 128 KB की दो JPG कुल 243 KB हैं। FilePetal तस्वीरों को दोबारा तैयार करके बनी हुई PDF नापता है। दोनों इमेज ठीक 100 KB की हों तो भी PDF की अपनी संरचना के लिए जगह नहीं बचेगी।",
  "पहले हर तस्वीर 200 KB की बनानी होगी?",
  "सीमा पूरी PDF की है। मूल फ़ोटो चुनें ताकि टूल पूरे समूह की गुणवत्ता बदल सके। हर फ़ोटो पहले छोटी करने से दस्तावेज़ बनने से पहले ही बारीकियाँ खो सकती हैं।",
  "एक पन्ना पढ़ा न जाए तो?",
  "दस्तावेज़ के पास जाकर फिर तस्वीर लें और छोटे अक्षरों पर फ़ोकस देखें। बहुत सारे पन्ने एक साथ साफ़ न आएँ तो बाँटने से पहले देखें कि पोर्टल अलग फ़ाइलें स्वीकार करता है या नहीं।"
 ],
 "resize-image-to-100kb":[
  "इमेज को 100 KB में कैसे रखें",
  "फ़ील्ड के नाम में फ़ॉर्मेट और पिक्सेल साइज़ पढ़ें। तय करें कि तस्वीर पोर्ट्रेट है, ID का स्कैन है या दस्तावेज़ का पन्ना। दस्तावेज़ में पढ़ने लायक अक्षर चाहिए और पोर्ट्रेट में साफ़ चेहरा।",
  "इमेज जोड़ें और अधिकतम 100 KB रहने दें। निर्देश में 100 KB से कम लिखा हो तो 99 KB भरें। पहले से छोटी की गई प्रति की जगह मूल फ़ाइल से शुरू करें।",
  "JPG को पूरे आकार में खोलें। बारीक अक्षर, किनारे और त्वचा का रंग देखें। चौड़ाई और ऊँचाई फ़ॉर्म से मिलाएँ, क्योंकि बाइट सही होने पर भी पिक्सेल साइज़ गलत हो सकता है।",
  "फ़ोन की 3,000 × 4,000 पिक्सेल वाली फ़ोटो करीब 2 MB की हो सकती है। 100 KB में उसका लगभग पाँच प्रतिशत डेटा बचता है, इसलिए टूल गुणवत्ता, आकार या दोनों घटाता है। 800 × 1,000 पिक्सेल का सलीके से कटा हिस्सा अक्सर भारी दबाई गई पूरी फ़ोटो से बेहतर दिखता है।",
  "क्या 100 KB और 0.1 MB एक ही हैं?",
  "दशमलव इकाई में हाँ: 100 KB यानी 1,00,000 बाइट, और 0.1 MB भी उतना ही। कुछ सिस्टम 1 KB में 1,024 बाइट गिनते हैं। सीमा पर फ़ाइल अस्वीकार हो तो 95 KB आज़माएँ।",
  "नतीजा 100 KB से बहुत छोटा क्यों है?",
  "अधिकतम सीमा छोटी फ़ाइल की अनुमति देती है। सादी पृष्ठभूमि और छोटे फ़्रेम आसानी से सिकुड़ते हैं। अपलोड से पहले अलग से न्यूनतम सीमा देखें, और फ़ाइल तभी बड़ी करें जब नियम माँगें।"
 ],
 "resize-image-to-200kb":[
  "200 KB की सीमा के लिए इमेज कैसे तैयार करें",
  "देखें कि फ़ील्ड फ़ोटो, हस्ताक्षरित फ़ॉर्म या प्रमाणपत्र के पन्ने के लिए है। 200 KB में बारीकियों की गुंजाइश रहती है, इसलिए आपके पास जो सबसे अच्छी गुणवत्ता का मूल स्रोत हो, वही रखें।",
  "इमेज चुनें और अधिकतम 200 KB रहने दें। सख़्त “से कम” नियम में 199 KB भरें। निर्देश में फ़्रेम न हो तो पिक्सेल साइज़ न बदलें; फ़्रेम हो तो पहले उसी माप में क्रॉप करें।",
  "पूरे आकार में ज़ूम करके सबसे छोटा अक्षर पढ़ें या चेहरे का किनारा देखें। बाइट और माप को पोर्टल के शब्दों से मिलाएँ, और बाद में सुधार के लिए मूल प्रति रखें।",
  "2,400 × 3,300 पिक्सेल के प्रमाणपत्र के स्कैन की इमेज करीब 1.8 MB हो सकती है। उसे 200 KB में लाने पर लगभग 89 प्रतिशत बाइट हटते हैं। मुहर अस्पष्ट हो तो बराबर रोशनी में कम रिज़ॉल्यूशन पर फिर स्कैन करें, या फ़ॉर्म की अनुमति हो तो PDF में सेव करें।",
  "JPG चुनूँ या PNG?",
  "यहाँ आउटपुट JPG है। फ़ोटो और स्कैन में यह आम तौर पर छोटा रहता है। एक रंग के बड़े हिस्सों वाले ग्राफ़िक PNG में साफ़ दिख सकते हैं, पर तभी जब फ़ॉर्म वह फ़ॉर्मेट स्वीकारे।",
  "सुरक्षित रहने के लिए 200 KB से छोटी फ़ाइल बना सकता हूँ?",
  "हाँ, जब नियम में केवल अधिकतम सीमा हो। थोड़ा अंतर रखने से बाइट गिनने के अलग तरीकों की दिक्कत टल जाती है। ज़रूरत से ज़्यादा न घटाएँ, क्योंकि खोई हुई बारीकियाँ बाद में वापस नहीं आतीं।"
 ],
 "compress-pdf-to-100kb":[
  "PDF को 100 KB में कैसे छोटा करें",
  "गिनें कि फ़ॉर्म को सच में कितने पन्ने चाहिए। 100 KB में हर अतिरिक्त पन्ना दूसरों की जगह घटाता है। संपीड़न से पहले अपनी प्रति से खाली पन्ने और बेमतलब संलग्नक हटाएँ।",
  "PDF चुनें और अधिकतम 100 KB रहने दें। स्कैन के लिए संतुलित से शुरू करें, बारीक अक्षर हों तो हल्का चुनें। हमेशा मूल फ़ाइल से संपीड़ित करें, पहले से घटाई गई प्रति से नहीं।",
  "नतीजा खोलकर सबसे छोटी पंक्ति, हस्ताक्षर के पास के अंक और मुहर पढ़ें। पन्ने गिनें, फिर सेव की गई फ़ाइल की जानकारी में अंतिम साइज़ जाँचें।",
  "रंगीन स्कैन किया एक पन्ने का पत्र करीब 1.2 MB का हो सकता है। उसी पन्ने का श्वेत-श्याम स्कैन दिखने में लगभग बिना बदलाव 100 KB से नीचे आ सकता है। तीन पन्नों के रंगीन पैकेट में हर पन्ने को करीब 33 KB मिलते हैं, इसलिए सबसे भरे पन्ने को पहले देखें।",
  "फ़ाइल 100 KB तक न पहुँचे तो क्या करें?",
  "कम पन्ने रखें, स्रोत को श्वेत-श्याम या ग्रेस्केल में स्कैन करें, या कम स्कैन रिज़ॉल्यूशन चुनें। PDF के अंदर की रंगीन फ़ोटो सबसे ज़्यादा जगह लेती हैं। प्राप्तकर्ता अनुमति दे तो बड़ी सीमा के बारे में पूछें।",
  "क्या संपीड़न से अक्षरों का रूप बदलता है?",
  "बदल सकता है। स्कैन किए पन्ने इमेज होते हैं, इसलिए ज़्यादा संपीड़न से किनारे धुँधले होते हैं। वर्ड प्रोसेसर से बनी PDF में आम तौर पर चुने जा सकने वाले अक्षर होते हैं और वह अक्षर बदले बिना अच्छी तरह सिकुड़ती है। भेजने से पहले जाँचें।"
 ],
 "compress-pdf-to-300kb":[
  "छोटी PDF को 300 KB में कैसे रखें",
  "जो पन्ने ज़रूर शामिल करने हैं उनकी सूची बनाएँ। फ़ोटो, तालिका या मुहर वाले पन्नों को चिह्नित करें, क्योंकि वे सबसे ज़्यादा जगह लेते हैं। देखें कि निर्देश एक संयुक्त फ़ाइल माँगते हैं या नहीं।",
  "PDF जोड़ें और अधिकतम 300 KB रखें, या सख़्त “से कम” नियम में 299 KB। संतुलित से शुरू करें। तालिका बिखरे तो मूल फ़ाइल से हल्का विकल्प फिर चलाएँ।",
  "सबसे घनी अंकों वाली पंक्ति पढ़कर मूल से मिलाएँ। पन्ने गिनें, अंत तक स्क्रोल करें और सेव की गई फ़ाइल की जानकारी में साइज़ देखें।",
  "300 KB में तीन पन्नों के विवरण को फ़ाइल की अपनी छोटी संरचना के अलावा करीब 100 KB प्रति पन्ना मिलता है। एक रंगीन फ़ोटो वाली दो पन्नों की फ़ाइल में फ़ोटो को ज़्यादा और टेक्स्ट वाले पन्ने को कम जगह लगती है, इसलिए हर पन्ना अलग से जाँचें।",
  "क्या 300 KB और 0.3 MB एक ही हैं?",
  "दशमलव इकाई में हाँ। 300 KB यानी 3,00,000 बाइट। जो टूल 1 KB में 1,024 बाइट गिनता है, वह उसी सीमा के लिए करीब 293 KB दिखाता है। सख़्त सीमा पर फ़ाइल अस्वीकार हो तो सही बाइट मिलाएँ।",
  "क्या मैं दस्तावेज़ को बाँट सकता हूँ?",
  "तभी, जब फ़ॉर्म अलग-अलग अपलोड की अनुमति दे। एक ही संलग्नक स्वीकार हो तो एक ही फ़ाइल रखें। अपलोड बटन के पास का लेबल देखें, और हर हिस्से की अपनी सीमा हो तो बाँटने वाला टूल इस्तेमाल करें।"
 ],
}

export default function ToolReading({slug,lang,t}:{slug:string,lang:Language,t:Local}){
 const copy=(lang==='hi'?hi:en)[slug]
 const preset=presets(t).find(p=>p.slug===slug)
 const pdf=slug.includes('pdf')
 const specific:Record<string,[string,string]>={
  'compress-pdf':[t('Can I compress a large batch at once?','एक साथ बड़ी फ़ाइलें छोटी कर सकते हैं?'),t('FilePetal supports up to 80 pages per PDF for compression. A high-resolution scan may exhaust phone memory sooner. For a large packet, try a computer or, if separate files are allowed, split the source into logical sections such as the statement and the supporting receipts.','एक PDF में 80 पन्नों तक कंप्रेशन कर सकते हैं। बड़े स्कैन से फ़ोन की मेमोरी पहले भी भर सकती है। अधिक पन्नों के लिए कंप्यूटर आज़माएँ या अलग फ़ाइलों की अनुमति हो तो मूल को विवरण और रसीद जैसे अलग हिस्सों में बाँटें।')],
  'resize-image':[t('Do I need to change DPI for a web upload?','वेब फ़ॉर्म के लिए DPI भी बदलना है?'),t('Read the units next to the upload field. For a width and height given in pixels, check the pixel dimensions of the exported file. A print density value matters when converting a physical size like 35 mm to pixels or when the instructions explicitly specify one.','अपलोड फ़ील्ड के पास दी इकाई पढ़ें। चौड़ाई और ऊँचाई पिक्सेल में हों तो सेव की हुई इमेज के पिक्सेल मिलाएँ। 35 मिमी जैसा भौतिक माप पिक्सेल में बदलते समय या निर्देशों में अलग से लिखा हो तो प्रिंट का घनत्व भी देखना पड़ता है।')],
  'pdf-to-word':[t('How do I check a document with several languages?','कई भाषाओं वाले दस्तावेज़ की जाँच कैसे करूँ?'),t('Copy a short passage from each script into a plain text editor. Compare the actual characters with the PDF. Check vowel marks in Hindi and punctuation beside numbers. A line can look fine as an image while the text behind it contains recognition mistakes.','हर लिपि का छोटा अंश सादे टेक्स्ट एडिटर में कॉपी करें। असली अक्षर PDF से मिलाएँ। हिन्दी की मात्राओं और अंकों के पास विराम चिह्न को ध्यान से पढ़ें। इमेज में पंक्ति ठीक दिख सकती है लेकिन पीछे पहचाने गए टेक्स्ट में ग़लती रह सकती है।')],
  'edit-pdf':[t('When should I use Add text?','टेक्स्ट जोड़ने वाला विकल्प कब चुनें?'),t('Choose Add text for an empty line or a new note in a margin. For a scanned worksheet, place the answer where it belongs and leave the printed question untouched. Zoom out afterward to check the position of each answer against its line before exporting.','खाली पंक्ति या किनारे पर नया नोट लिखने के लिए टेक्स्ट जोड़ें चुनें। स्कैन किए अभ्यास पन्ने में छपा सवाल वैसे ही रखकर उसके नीचे खाली जगह पर उत्तर लिखें। फ़ाइल सेव करने से पहले ज़ूम घटाकर देख लें कि हर जवाब सही पंक्ति पर है।')],
  'merge-pdf':[t('How can I stay under a size limit?','तय फ़ाइल सीमा में कैसे रहें?'),t('Measure the combined PDF after merging. If the packet is too large, look for duplicate scans and oversized images first. Where the recipient permits it, reduce the largest scan separately and merge again. This lets you keep the text quality of the other pages.','जोड़ने के बाद पूरी PDF का साइज़ जाँचें। फ़ाइल बड़ी हो तो पहले दो बार लगे स्कैन और बहुत बड़ी इमेज देखें। प्राप्तकर्ता की अनुमति हो तो सिर्फ़ सबसे बड़े स्कैन को अलग छोटा करके फिर जोड़ें। इससे बाकी पन्नों का टेक्स्ट अपनी गुणवत्ता बनाए रख सकता है।')]
 }
 const extra:[string,string]=pdf?
  [t('How can I check the download before sending it?','भेजने से पहले डाउनलोड कैसे जाँचें?'),t('Open the saved file from your downloads folder, ideally in the viewer the recipient uses. Check the page order, a distinctive word and a long number against your source. Give the reviewed copy a clear name so you can pick the right file from the attachment window.','डाउनलोड फ़ोल्डर से सेव की हुई फ़ाइल खोलें। संभव हो तो प्राप्तकर्ता वाला ऐप चुनें। पन्नों का क्रम, कोई खास शब्द और लंबी संख्या मूल से मिलाएँ। जाँची गई प्रति को ऐसा नाम दें जिससे फ़ाइल लगाते समय उसे आसानी से पहचान सकें।')]:
  [t('How do I check the file on a phone?','फ़ोन में फ़ाइल कैसे जाँचें?'),t('Save the result, open your file manager and look for Details or Info. Check the extension, size and image dimensions. Select the downloaded copy directly when filling out a form. Sending it through a messaging app first may change the size and quality again.','नतीजा सेव करें और फ़ाइल मैनेजर में जानकारी खोलें। एक्सटेंशन, फ़ाइल साइज़ और पिक्सेल जाँचें। फ़ॉर्म भरते समय डाउनलोड की हुई प्रति सीधे चुनें। पहले किसी मैसेजिंग ऐप से भेजने पर साइज़ और गुणवत्ता दोबारा बदल सकते हैं।')]
 return <Reading copy={copy} lang={lang} t={t} extra={slug==='passport-photo'?undefined:specific[slug]||extra}>
  {preset&&<p>{pdf?
   t('A size limit applies to the saved PDF, including every page. Compression may change text selection or remove interactive features. Keep an untouched copy for searches, accessibility and any later corrections.','साइज़ सीमा सेव की हुई PDF के सभी पन्नों पर साथ लागू होती है। फ़ाइल छोटी करने पर टेक्स्ट चुनने या फ़ॉर्म भरने की सुविधा हट सकती है। खोजने, स्क्रीन रीडर और बाद के बदलावों के लिए मूल प्रति रखें।'):
   t('The download is a JPG. Transparent areas appear white. If a JPG already meets the maximum, the original may be returned unchanged. Check any separate minimum and review image metadata before sharing.','डाउनलोड JPG होगा। पारदर्शी जगह सफ़ेद दिखाई देगी। JPG पहले से सीमा में हो तो मूल फ़ाइल बिना बदलाव मिल सकती है। भेजने से पहले न्यूनतम साइज़ और मेटाडेटा भी जाँचें।')}</p>}
 </Reading>
}
