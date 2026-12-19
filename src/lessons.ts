import type {Local} from './catalog'
export const guideSlugs=['guides','guides/compress-photo-to-50kb','guides/compress-pdf-to-2mb','guides/passport-photo-pixels','guides/make-a-pdf-searchable']
export function lessons(t:Local){
 return [
 {slug:guideSlugs[1],mode:'image',title:t('How to compress a photo to 50 KB','फ़ोटो का साइज़ 50 KB कैसे करें'),short:t('Photo under 50 KB','50 KB में फ़ोटो'),
 description:t('Make a JPG that fits an upload limit. Choose between a smaller file and a fixed pixel size.','अपलोड सीमा में JPG बनाएँ। तय करें कि सिर्फ़ साइज़ घटाना है या पिक्सेल भी तय रखने हैं।'),
 steps:[
 [t('Read both limits','दोनों सीमाएँ देखें'),t('Look for a maximum file size and a width × height. A 50 KB limit means 50,000 bytes here. For a form that says “less than 50 KB”, try 49 KB.','अधिकतम साइज़ और चौड़ाई × ऊँचाई देखें। यहाँ 50 KB का मतलब 50,000 बाइट है। अगर शर्त “50 KB से कम” है तो 49 KB चुनें।')],
 [t('Choose the right method','सही तरीका चुनें'),t('For a size limit alone, use Compress image. It may lower the pixel count. If the form also says 350 × 450 px, use Application photo and keep those dimensions.','सिर्फ़ साइज़ की सीमा हो तो इमेज कंप्रेस करें। पिक्सेल भी घट सकते हैं। अगर फ़ॉर्म में 350 × 450 px लिखा है, तो आवेदन की फ़ोटो वाले टूल में यही आकार रखें।')],
 [t('Inspect the saved copy','सेव की गई कॉपी जाँचें'),t('Open the JPG at full size. Check the eyes, lettering and edges. Transparent areas become white. If a minimum file size applies, check the actual bytes before submitting.','JPG को असली आकार में खोलें। आँखें, अक्षर और किनारे देखें। पारदर्शी हिस्से सफ़ेद हो जाते हैं। न्यूनतम साइज़ की शर्त हो तो भेजने से पहले बाइट जाँचें।')]],
 hint:t('A 32 KB photo already fits a 50 KB maximum. There is no need to enlarge it just to reach 50.','32 KB की फ़ोटो पहले से 50 KB की सीमा के अंदर है। उसे 50 KB तक बढ़ाने की ज़रूरत नहीं है।'),
 links:['photo','upload-check','resize-image','increase-image-size-in-kb','signature-resizer']},
 {slug:guideSlugs[2],mode:'pdf',title:t('How to compress a PDF to 2 MB','PDF का साइज़ 2 MB कैसे करें'),short:t('PDF under 2 MB','2 MB में PDF'),
 description:t('Set a PDF size limit, estimate the space per page and decide when to split a scan.','PDF की सीमा चुनें, हर पन्ने का औसत साइज़ देखें और समझें कि स्कैन कब बाँटना चाहिए।'),
 steps:[
 [t('Check the original','पहले मूल PDF देखें'),t('Keep the original. Compression converts pages to images and can lose selectable text, form fields, links and digital signatures. It works best on scans.','मूल PDF रखें। कंप्रेशन पन्नों को इमेज में बदलता है। टेक्स्ट चयन, फ़ॉर्म फ़ील्ड, लिंक और डिजिटल हस्ताक्षर हट सकते हैं। यह स्कैन के लिए उपयोगी है।')],
 [t('Try the balanced setting','संतुलित कंप्रेशन चुनें'),t('Use 2,000 KB for a decimal 2 MB maximum, or 1,990 KB for a little room. Check the smallest text and stamps at 100% zoom. Try the light setting if details blur.','2 MB की दशमलव सीमा के लिए 2,000 KB चुनें। थोड़ा अंतर रखने के लिए 1,990 KB रखें। छोटे अक्षर और मुहर 100% ज़ूम पर देखें। धुँधले हों तो हल्का कंप्रेशन चुनें।')],
 [t('When one file is too small','अगर एक फ़ाइल में जगह कम पड़े'),t('If multiple uploads are allowed, split by size and keep the pages in order. If only one file is allowed, remove unnecessary blank pages from a copy first.','कई फ़ाइलें भेज सकते हैं तो साइज़ के अनुसार बाँटें और क्रम बनाए रखें। सिर्फ़ एक फ़ाइल भेजनी हो तो पहले कॉपी से खाली पन्ने हटाएँ।')]],
 hint:t('A 20-page scan has only 100 KB per page on average at 2 MB, including the PDF structure. A colour photograph can use much more space than a page of text.','2 MB में 20 पन्नों के स्कैन को औसतन 100 KB प्रति पन्ना मिलता है। इसमें PDF की संरचना भी शामिल है। रंगीन फ़ोटो को टेक्स्ट से ज़्यादा जगह लग सकती है।'),
 links:['split-by-size','delete-pdf-pages','upload-check','images-to-pdf']},
 {slug:guideSlugs[3],mode:'ruler',title:t('Passport photo size in pixels','पासपोर्ट फ़ोटो का साइज़ पिक्सेल में'),short:t('Millimetres to pixels','मिलीमीटर से पिक्सेल'),
 description:t('Convert a print size in millimetres to pixels at your chosen resolution, then open a matching crop.','प्रिंट के मिलीमीटर को चुने हुए रिज़ॉल्यूशन पर पिक्सेल में बदलें और उसी साइज़ में फ़ोटो काटें।'),
 steps:[
 [t('Check the application','आवेदन के नियम देखें'),t('Use the issuing authority’s current instructions. A printed photo and a digital upload can have different requirements. If pixels are given, use those numbers directly.','जारी करने वाले विभाग की ताज़ा शर्तें देखें। प्रिंट और डिजिटल फ़ोटो के नियम अलग हो सकते हैं। अगर पिक्सेल दिए हैं तो सीधे वही चुनें।')],
 [t('Calculate each side','दोनों माप बदलें'),t('Divide millimetres by 25.4 and multiply by pixels per inch. For example, 35 × 45 mm at 300 PPI rounds to 413 × 531 pixels. A two-inch square at 300 PPI is 600 × 600 pixels.','मिलीमीटर को 25.4 से भाग देकर PPI से गुणा करें। जैसे 300 PPI पर 35 × 45 मिमी लगभग 413 × 531 पिक्सेल हैं। इसी रिज़ॉल्यूशन पर दो इंच का वर्ग 600 × 600 पिक्सेल है।')],
 [t('Check the frame','फ़्रेम जाँचें'),t('Review head position, margins and background against the official example. For print, select actual size and measure a test copy with a ruler.','आधिकारिक नमूने से सिर की स्थिति, किनारे और पृष्ठभूमि मिलाएँ। प्रिंट में वास्तविक साइज़ चुनें और एक नमूने को स्केल से नापें।')]],
 hint:t('The calculator gives pixel dimensions only. It cannot confirm that a photo meets a particular country’s rules.','गणना सिर्फ़ पिक्सेल बताती है। इससे किसी देश के नियमों की पुष्टि नहीं होती।'),
 links:['passport-photo','photo','upload-check']},
 {slug:guideSlugs[4],mode:'ocr',title:t('How to make a scanned PDF searchable','स्कैन की हुई PDF में टेक्स्ट कैसे खोजें'),short:t('Searchable scans with OCR','OCR से खोजने योग्य स्कैन'),
 description:t('Read scans in seven languages and check the new searchable PDF or Word text against the page.','सात भाषाओं में स्कैन पढ़ें और खोजने योग्य PDF या Word टेक्स्ट का मूल पन्ने से मिलान करें।'),
 steps:[
 [t('Try selecting one word','एक शब्द चुनकर देखें'),t('Open the PDF and drag across a word. If it copies cleanly, use PDF to text. If the whole page behaves like a photo, use optical character recognition (OCR).','PDF खोलें और एक शब्द चुनें। टेक्स्ट साफ़ कॉपी हो तो PDF से टेक्स्ट निकालें। पूरा पन्ना फ़ोटो जैसा हो तो OCR का उपयोग करें।')],
 [t('Start with one clear page','एक साफ़ पन्ने से शुरू करें'),t('Rotate sideways scans first. Choose English, Hindi, Marathi, Bengali, Tamil, Telugu or Gujarati. Try one page before a long run. There is no fixed page count, but the browser needs memory for each page.','पहले तिरछे पन्ने सीधे करें। अंग्रेज़ी, हिन्दी, मराठी, बंगाली, तमिल, तेलुगु या गुजराती चुनें। पहले एक पन्ना जाँचें। पन्नों की तय सीमा नहीं है, पर हर पन्ने के लिए ब्राउज़र में मेमोरी चाहिए।')],
 [t('Search and proofread','खोजें और मिलान करें'),t('Download the searchable PDF. Search for a distinctive word with Ctrl+F or ⌘F. Compare names, amounts and Hindi vowel marks with the scan before copying text.','खोजने योग्य PDF डाउनलोड करें। Ctrl+F या ⌘F से कोई खास शब्द खोजें। टेक्स्ट कॉपी करने से पहले नाम, रकम और हिन्दी की मात्राएँ मूल स्कैन से मिलाएँ।')]],
 hint:t('Compress a scan before OCR if necessary. Compressing the searchable copy afterwards can remove its text layer.','ज़रूरत हो तो OCR से पहले स्कैन छोटा करें। बाद में कंप्रेस करने से टेक्स्ट की परत हट सकती है।'),
 links:['ocr-pdf','pdf-to-text','organize-pdf','workflows']}
 ]
}
export type Lesson=ReturnType<typeof lessons>[number]
export const library=(t:Local)=>({title:t('PDF and photo guides','PDF और फ़ोटो गाइड'),description:t('Work out file limits, check photo dimensions and make scans searchable. Choose a guide and try its settings.','फ़ाइल सीमा समझें, फ़ोटो का आकार जाँचें और स्कैन में टेक्स्ट खोजें। गाइड चुनें और सेटिंग आज़माएँ।')})
