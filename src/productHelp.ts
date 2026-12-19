import type {Local} from './catalog'
import type {ProductId} from './products'

export function instructions(t:Local):Record<Exclude<ProductId,'upsc-triple-signature'>,[string,string,string,string,string]>{
 return {
 'unlock-pdf':[
  t('Select the original PDFs you are authorised to change. Group files that use the same opening password.','केवल वे मूल PDF चुनें जिनमें बदलाव की अनुमति है। एक पासवर्ड वाली फ़ाइलें साथ लें।'),
  t('Enter the password exactly as you use it in a PDF reader. Uppercase letters, spaces and symbols matter.','वही पासवर्ड लिखें जिससे PDF खोलते हैं। बड़े अक्षर, खाली जगह और चिह्न जाँचें।'),
  t('Download the unlocked copies and reopen one in a new tab. Store the copies somewhere private.','बिना पासवर्ड की कॉपियाँ डाउनलोड करें और एक नए टैब में खोलकर जाँचें। कॉपियाँ निजी जगह रखें।'),
  t('What if I forgot the password?','पासवर्ड भूलने पर क्या करें?'),
  t('Ask the issuer for its opening instructions or a new copy. This tool checks the password you supply. It cannot recover a forgotten password. Keep the signed original for verification.','जारी करने वाले से पासवर्ड के निर्देश या नई कॉपी माँगें। यह टूल दिया गया पासवर्ड जाँचता है। भूला पासवर्ड वापस नहीं मिलता। सत्यापन के लिए हस्ताक्षरित मूल रखें।')],
 'remove-aadhaar-pdf-password':[
  t('While connected, choose Save PDF password tools for offline use. Wait for Ready offline, then disconnect if you prefer.','इंटरनेट से जुड़े रहते हुए PDF पासवर्ड टूल ऑफ़लाइन सेव करें। तैयार होने के बाद चाहें तो इंटरनेट बंद करें।'),
  t('Choose your e-Aadhaar PDF. Enter the same opening password that works in your PDF reader.','अपनी ई-आधार PDF चुनें। वही पासवर्ड लिखें जिससे फ़ाइल आपके PDF रीडर में खुलती है।'),
  t('Save and reopen the unlocked copy. Anyone with that copy can read it. Keep it off shared computers.','खुली कॉपी सेव करके जाँचें। यह कॉपी कोई भी पढ़ सकता है। इसे साझा कंप्यूटर पर न छोड़ें।'),
  t('Does unlocking hide my Aadhaar number?','अनलॉक करने पर क्या आधार नंबर छिप जाता है?'),
  t('The number remains visible. If the recipient accepts a masked copy, download Masked Aadhaar from UIDAI or review a personal redaction. Keep the original digitally signed file.','नंबर दिखाई देता रहेगा। यदि छिपी कॉपी स्वीकार है तो UIDAI से मास्क्ड आधार लें या निजी कॉपी पर हिस्से छिपाकर जाँचें। मूल डिजिटल हस्ताक्षर वाली फ़ाइल सुरक्षित रखें।')],
 'protect-pdf':[
  t('Choose unlocked documents. This run applies the same new opening password to each PDF.','अनलॉक दस्तावेज़ चुनें। इस बार सभी PDF पर एक ही नया पासवर्ड लगेगा।'),
  t('Type a long, unique password twice. Save it in a password manager before downloading.','लंबा और अनोखा पासवर्ड दो बार लिखें। डाउनलोड से पहले पासवर्ड मैनेजर में सेव करें।'),
  t('Open the downloaded file in a current PDF reader and confirm it asks for the password. Send the password separately.','डाउनलोड की PDF को नए रीडर में खोलकर पासवर्ड जाँचें। पासवर्ड अलग माध्यम से भेजें।'),
  t('What does AES-256 protect?','AES-256 क्या सुरक्षित करता है?'),
  t('The PDF content is encrypted. The filename and the name of any ZIP around it may still reveal details. A recipient who opens the file can copy or photograph its contents.','PDF की सामग्री एन्क्रिप्ट होती है। फ़ाइल और ZIP के नाम से जानकारी मिल सकती है। पासवर्ड वाले व्यक्ति सामग्री की कॉपी या फ़ोटो ले सकते हैं।')],
 'repair-pdf':[
  t('Make a copy of the problem file. If a download stopped midway, try downloading it again first.','खराब फ़ाइल की कॉपी बनाएँ। अधूरा डाउनलोड पहले फिर से करें।'),
  t('Choose the PDF and start repair. FilePetal rebuilds the file structure and checks that each page can be read.','PDF चुनकर सुधार शुरू करें। फ़ाइल की संरचना दोबारा बनेगी और हर पन्ने को पढ़कर जाँचा जाएगा।'),
  t('Check the page count, first and last pages, tables, links and any annotations before using the result.','नतीजा इस्तेमाल करने से पहले पन्नों की संख्या, पहले और आखिरी पन्ने, तालिकाएँ, लिंक और टिप्पणियाँ जाँचें।'),
  t('Can it bring back a missing page?','क्या गायब पन्ना वापस आ सकता है?'),
  t('Repair can help when the PDF index points to the wrong place. A missing image, deleted page or incomplete scan may require a fresh copy from the source.','गलत इंडेक्स ठीक हो सकता है। गायब चित्र, हटे पन्ने या अधूरे स्कैन के लिए मूल स्रोत से नई कॉपी लेनी पड़ सकती है।')],
 'crop-pdf':[
  t('Choose a PDF with extra margins. The dashed outline shows the part of page one that will remain visible.','अतिरिक्त किनारों वाली PDF चुनें। बिंदीदार रेखा पहले पन्ने का बचने वाला हिस्सा दिखाती है।'),
  t('Set each margin as a percentage. For example, enter 5 on the left and right to keep the middle 90% of the width.','हर किनारे का प्रतिशत दें। बाएँ और दाएँ 5 रखने पर बीच की 90% चौड़ाई दिखेगी।'),
  t('Apply the crop, then review headers, page numbers and pages with a different orientation.','कटाव लगाकर शीर्षक, पन्नों के अंक और अलग दिशा वाले पन्ने जाँचें।'),
  t('Can I crop out private details?','क्या क्रॉप करके निजी जानकारी हटा सकते हैं?'),
  t('Cropping changes the visible boundary. Content beyond it remains inside the PDF and a reader can reveal it. Use redaction to remove private information.','क्रॉप करने से दिखने वाली सीमा बदलती है। बाहर की सामग्री PDF में रहती है और फिर दिखाई जा सकती है। निजी जानकारी हटाने के लिए रिडैक्शन चुनें।')],
 'fill-pdf':[
  t('Open an unlocked PDF or a photo of a form. Select the page and zoom in for small boxes. Use Scroll to move across the page.','अनलॉक PDF या फ़ॉर्म की फ़ोटो खोलें। छोटे खाने के लिए ज़ूम करें। पन्ने पर जाने के लिए स्क्रॉल चुनें।'),
  t('Choose Text, enter a value and tap the page to place it. Add ticks or a date, or use Sign to draw your own signature.','टेक्स्ट चुनें, जानकारी लिखें और जगह पर टैप करें। टिक या तारीख़ जोड़ें और अपने हस्ताक्षर बनाएँ।'),
  t('Move misplaced entries or undo the last mark. Review every field, then save the flattened PDF.','गलत जगह के निशान खिसकाएँ या पिछला बदलाव हटाएँ। हर फ़ील्ड जाँचकर स्थायी PDF सेव करें।'),
  t('Will the form stay editable?','क्या बाद में फ़ॉर्म भर सकेंगे?'),
  t('The downloaded PDF contains fixed page images. Interactive checkboxes, calculations and digital signatures do not carry over. Use the issuer’s own application if it checks or submits fields electronically.','डाउनलोड PDF में स्थायी चित्र होते हैं। सक्रिय चेकबॉक्स, गणना और डिजिटल हस्ताक्षर नहीं रहते। ऑनलाइन जाँच या सबमिशन के लिए जारीकर्ता का ऐप इस्तेमाल करें।')],
 'mask-aadhaar':[
  t('Choose an unlocked copy and run detection. The tool looks for 12-digit lines and QR patterns. You can also start with manual masks.','अनलॉक कॉपी चुनकर जाँच चलाएँ। टूल 12 अंकों वाली पंक्तियाँ और QR ढूँढता है। आप खुद भी बॉक्स लगा सकते हैं।'),
  t('Zoom in on each side. Cover the first eight digits wherever they repeat, plus every QR code you want removed. Add an optional purpose stamp.','दोनों तरफ़ ज़ूम करें। नंबर जहाँ भी है उसके पहले आठ अंक और हटाने वाले हर QR पर बॉक्स लगाएँ। चाहें तो उद्देश्य की मुहर जोड़ें।'),
  t('Confirm each page and export. Reopen the copy and check the last four digits, address and any additional identifiers before sharing.','हर पन्ना जाँचकर पुष्टि करें। सेव की कॉपी फिर खोलकर अंतिम चार अंक, पता और दूसरी पहचान संबंधी जानकारी जाँचें।'),
  t('Is this the official Masked Aadhaar?','क्या यह आधिकारिक मास्क्ड आधार है?'),
  t('UIDAI’s masked version conceals the first eight digits. FilePetal creates a personal flattened copy that can also remove the QR image. Automatic detection may miss details or pick another number. Use UIDAI for the official digitally signed document.','UIDAI के मास्क्ड आधार में पहले आठ अंक छिपे होते हैं। FilePetal आपकी निजी कॉपी बनाता है जिसमें QR भी हट सकता है। स्वचालित जाँच अंक छोड़ सकती है या दूसरा नंबर चुन सकती है। आधिकारिक डिजिटल हस्ताक्षर वाला दस्तावेज़ UIDAI से लें।')],
 'passport-photo-print-sheet':[
  t('Prepare a portrait suitable for a 35 × 45 mm print. Check the required head size and background with the receiving authority.','35 × 45 मिमी प्रिंट के लिए फ़ोटो लें। सिर का माप और बैकग्राउंड संबंधित संस्था से जाँचें।'),
  t('Select eight copies on a 4 × 6 inch sheet or 30 on A4. Adjust the crop and check that no hair or chin is cut off.','4 × 6 इंच पर आठ या A4 पर 30 प्रतियाँ चुनें। किनारे सेट करें और बाल व ठुड्डी जाँचें।'),
  t('Download the PDF or the 300 DPI JPG. Print at 100% on the selected paper and measure one copy with a ruler before cutting.','PDF या 300 DPI JPG लें। चुने कागज़ पर 100% आकार में प्रिंट करें और काटने से पहले एक फ़ोटो नापें।'),
  t('Why are the photos sideways on the small sheet?','छोटी शीट पर फ़ोटो आड़ी क्यों है?'),
  t('Rotating the photos makes room for two columns of four with cutting space. A photo lab may enlarge a borderless print. Ask it to keep the original scale.','फ़ोटो घुमाने से चार-चार की दो कतारों और कटाई की जगह बनती है। बॉर्डरलेस प्रिंट बड़ा हो सकता है। स्टूडियो को असली माप रखने को कहें।')],
 'id-card-print':[
  t('Crop each front and back close to the edges of a horizontal card. Do not stretch the image.','हर कार्ड का आगे और पीछे का चित्र किनारे तक काटें। कार्ड आड़ा रखें और चित्र खींचकर लंबा न करें।'),
  t('Add each front immediately followed by its back. Use the arrows to correct the pairs. One A4 page holds up to five pairs.','हर कार्ड के आगे के चित्र के बाद पीछे का चित्र जोड़ें। तीरों से क्रम सुधारें। A4 पर पाँच जोड़े तक आते हैं।'),
  t('Print the PDF at actual size. Each frame measures about 85.60 × 53.98 mm. Check the first row before printing more copies.','PDF को असली आकार में प्रिंट करें। हर खाँचा करीब 85.60 × 53.98 मिमी का है। ज़्यादा प्रतियों से पहले पहली पंक्ति जाँचें।'),
  t('Why are there white edges around the card?','कार्ड के आसपास सफ़ेद किनारे क्यों हैं?'),
  t('The full image fits inside the frame to keep the data visible. Remove extra paper or table space from the source photo, then try again.','जानकारी बचाने के लिए पूरी इमेज खाँचे में रखी जाती है। मूल फ़ोटो में आसपास का कागज़ या मेज़ हटाकर फिर कोशिश करें।')],
 'photo-signature-joiner':[
  t('Select your portrait and then a clear photo of your signature on white paper. Repeat in this order for additional pairs.','पहले अपनी फ़ोटो फिर सफ़ेद कागज़ पर हस्ताक्षर की साफ़ इमेज चुनें। बाकी जोड़ियाँ भी इसी क्रम में लें।'),
  t('Set the shared width and the two heights. A 450 px portrait with a 100 px signature creates a 550 px tall JPG.','चौड़ाई और दोनों ऊँचाई तय करें। 450 px की फ़ोटो में 100 px का हस्ताक्षर जोड़कर 550 px ऊँची JPG बनेगी।'),
  t('Choose the minimum and maximum file size, then check the completed JPG at full size.','फ़ाइल का न्यूनतम और अधिकतम साइज़ चुनें। बनी हुई JPG को असली माप पर जाँचें।'),
  t('Should every application use a joined photo?','क्या हर आवेदन में जुड़ी फ़ोटो लगाएँ?'),
  t('Join the files only if a form asks for one image. When there are separate upload slots, prepare a photo and signature individually.','सिर्फ़ एक इमेज माँगने वाले फ़ॉर्म में दोनों जोड़ें। अलग अपलोड स्थान हों तो फ़ोटो और हस्ताक्षर अलग बनाएँ।')],
 'photo-name-date':[
  t('Use a recent, uncropped original. Enter your name as printed on the application and the actual photo date.','नई मूल फ़ोटो लें। आवेदन के अनुसार नाम और फ़ोटो खिंचवाने की सही तारीख़ लिखें।'),
  t('Set the output dimensions. Leave room at the bottom for the white strip and check your framing.','आउटपुट का माप सेट करें। नीचे सफ़ेद पट्टी के लिए जगह छोड़कर फ़ोटो जाँचें।'),
  t('Save a JPG within the selected size range. Review spelling and the day, month and year in the preview.','तय साइज़ की JPG सेव करें। झलक में वर्तनी, दिन, महीना और साल जाँचें।'),
  t('Can I print a Hindi name?','क्या नाम हिन्दी में लिख सकते हैं?'),
  t('Yes. The label is drawn into the photo, so the recipient does not need the same font. Use the script and date format required by your notice.','हाँ। नाम सीधे फ़ोटो में बनता है इसलिए देखने वाले को वही फ़ॉन्ट नहीं चाहिए। अधिसूचना में माँगी लिपि और तारीख़ का प्रारूप रखें।')],
 'remove-background':[
  t('Choose a sharp portrait with a clear outline and good light. For several people, use one photo per person.','अच्छी रोशनी और साफ़ किनारों वाली फ़ोटो चुनें। कई लोगों के लिए अलग फ़ोटो लें।'),
  t('Pick transparent PNG for further design work, or white or light blue JPG for a solid background.','आगे डिज़ाइन के लिए पारदर्शी PNG या सादे बैकग्राउंड के लिए सफ़ेद या हल्की नीली JPG चुनें।'),
  t('Choose Portrait or Product and run the local model. Inspect hair, jewellery and fine edges at full size.','व्यक्ति या वस्तु का मॉडल चुनें। बाल, गहने और पतले किनारे असली आकार पर जाँचें।'),
  t('Does the output keep the original resolution?','क्या मूल रिज़ॉल्यूशन रहता है?'),
  t('The output keeps the pixel dimensions of the photo. A smaller model input estimates which pixels belong to the subject. Fine strands or transparent edges may need another photo. Check whether editing is allowed for an ID.','फ़ोटो के पिक्सेल माप बने रहते हैं। छोटा मॉडल आकृति की सीमा का अनुमान लगाता है। बारीक बाल या पारदर्शी किनारों में त्रुटि हो सकती है। पहचान पत्र में बदलाव की अनुमति जाँचें।')],
 'ai-image-upscaler':[
  t('Start with a small original photo. Use the earliest available copy to avoid amplifying repeated JPEG compression.','छोटी मूल फ़ोटो चुनें। बार-बार JPG सेव करने के निशान बढ़ सकते हैं इसलिए पहली कॉपी लें।'),
  t('Select 2× or 4×. A 500 × 400 px photo becomes 1,000 × 800 or 2,000 × 1,600 px.','2× या 4× चुनें। 500 × 400 px की फ़ोटो 1,000 × 800 या 2,000 × 1,600 px बनेगी।'),
  t('Keep the tab open as the model processes sections. Zoom in on the downloaded PNG to check details.','मॉडल के चलने तक टैब खुला रखें। डाउनलोड की PNG ज़ूम करके बारीकियाँ जाँचें।'),
  t('Can upscaling recover an unreadable number?','क्या धुँधला अंक वापस मिल सकता है?'),
  t('A model can invent plausible edges. Use the original record to check numbers or evidence. For memory errors, try the smaller scale or crop the area first.','मॉडल अनुमान से किनारे बना सकता है। अंक या प्रमाण मूल रिकॉर्ड से जाँचें। मेमोरी कम हो तो छोटा स्केल चुनें या पहले क्रॉप करें।')],
 'webp-to-jpg':[
  t('Choose WebP pictures from your device. You can combine several images in one run.','डिवाइस से WebP चित्र चुनें। कई इमेज एक बार में ले सकते हैं।'),
  t('Set JPEG quality. For small lettering, try a higher setting and inspect the result at full size.','JPG गुणवत्ता सेट करें। छोटे अक्षरों के लिए अधिक गुणवत्ता पर असली आकार में जाँचें।'),
  t('Download a JPG for each source or save all of them as a ZIP.','हर फ़ाइल की JPG अलग डाउनलोड करें या सभी को ZIP में लें।'),
  t('What happens to a transparent logo?','पारदर्शी लोगो का क्या होगा?'),
  t('JPG uses an opaque background. Transparent areas become white, and an animated WebP becomes a single still. Keep the original if you need transparency or motion.','JPG में पारदर्शी हिस्सा सफ़ेद होगा। एनिमेटेड WebP से एक स्थिर चित्र बनेगा। पारदर्शिता या गति चाहिए तो मूल रखें।')],
 'avif-to-jpg':[
  t('Select the AVIF photos that a portal or older device cannot display.','वे AVIF फ़ोटो चुनें जिन्हें पोर्टल या पुराना डिवाइस नहीं दिखा पा रहा है।'),
  t('Adjust JPG quality and convert locally. If the browser cannot open AVIF, a separate decoder loads.','JPG गुणवत्ता बदलकर यहीं कन्वर्ट करें। ब्राउज़र में AVIF न खुलने पर अलग डिकोडर लोड होगा।'),
  t('Check brightness, fine edges and file size, then download individually or as a batch.','रोशनी, किनारे और साइज़ जाँचकर अलग या एक साथ डाउनलोड करें।'),
  t('Why is my JPG larger than the AVIF?','JPG, AVIF से बड़ी क्यों है?'),
  t('The formats compress photos differently. Use a lower quality or a KB target in Compress image. HDR and wide-gamut colours may look different in a standard JPG.','दोनों फ़ॉर्मैट अलग तरीके से फ़ोटो छोटी करते हैं। गुणवत्ता घटाएँ या Compress image में KB लक्ष्य दें। मानक JPG में HDR और विस्तृत रंग अलग दिख सकते हैं।')],
 'jxl-to-jpg':[
  t('Add a JPEG XL file with a .jxl extension. Leave the filename extension unchanged.','JPEG XL की .jxl फ़ाइल जोड़ें। फ़ाइल का एक्सटेंशन न बदलें।'),
  t('Choose a quality level. The browser can load a local decoder if it does not display the original image.','गुणवत्ता चुनें। मूल इमेज न खुलने पर स्थानीय डिकोडर लोड होगा।'),
  t('Open the saved JPG and compare it with the original before uploading it to a form.','सेव की JPG खोलें और फ़ॉर्म पर अपलोड से पहले मूल से मिलाएँ।'),
  t('Will renaming a JXL file to JPG work?','क्या JXL का नाम बदलकर JPG कर दें?'),
  t('Renaming changes the label only. This tool decodes the image and writes a new JPEG. Animation, transparency and high bit depth are not preserved.','नाम बदलने से सिर्फ़ लेबल बदलता है। यह टूल इमेज पढ़कर नई JPG बनाता है। गति, पारदर्शिता और अधिक बिट गहराई नहीं रहती।')],
 'krutidev-to-unicode':[
  t('Paste a Kruti Dev 010 passage, or choose a TXT or PDF with selectable legacy text. Try a short passage first.','कृति देव 010 का अंश पेस्ट करें या चुनने योग्य पुराने टेक्स्ट वाली TXT या PDF लें। पहले छोटा अंश आज़माएँ।'),
  t('Compare the Hindi preview with the original. Look closely at the short i vowel sign, conjuncts, names and dates.','हिन्दी झलक को मूल से मिलाएँ। छोटी इ की मात्रा, संयुक्ताक्षर, नाम और तारीख़ ध्यान से जाँचें।'),
  t('Copy the Unicode text or save TXT and Word versions that can be searched and edited.','यूनिकोड टेक्स्ट कॉपी करें या खोज और बदलाव के लिए TXT व Word में सेव करें।'),
  t('Why does a scanned government order return no text?','स्कैन किए सरकारी आदेश में टेक्स्ट क्यों नहीं मिला?'),
  t('A scan can contain only page pictures. Use Hindi OCR for those pages. This converter reads legacy character codes, so ordinary English or another font mapping may convert incorrectly.','स्कैन में केवल पन्नों की इमेज हो सकती है। ऐसे में हिन्दी OCR चुनें। यह टूल पुराने अक्षर कोड पढ़ता है। साधारण अंग्रेज़ी और दूसरे फ़ॉन्ट गलत बदल सकते हैं।')],
 'compress-video-for-whatsapp':[
  t('Choose a phone video and enter a target in MB. Check the receiving app for the current sending limit.','फ़ोन वीडियो चुनकर MB लक्ष्य दें। भेजने की मौजूदा सीमा ऐप में जाँचें।'),
  t('Lower the longest side for a smaller picture or remove sound if the recipient only needs the visuals.','लंबे किनारे का माप घटाएँ या केवल चित्र भेजना हो तो आवाज़ हटा दें।'),
  t('Keep the tab open. The encoder checks the actual output bytes and may try a lower bitrate. Preview the MP4 before sharing.','टैब खुला रखें। एन्कोडर असली बाइट जाँचकर कम बिटरेट पर फिर प्रयास कर सकता है। भेजने से पहले MP4 देखें।'),
  t('Is 100 MB a guaranteed WhatsApp limit?','क्या WhatsApp में 100 MB हमेशा स्वीकार होगा?'),
  t('It is an adjustable target in this tool. The app may apply different rules or compress media again. A long clip may need trimming to keep the text or faces clear.','यह टूल का बदलने योग्य लक्ष्य है। ऐप की सीमा अलग हो सकती है या वह फिर कंप्रेस कर सकता है। अक्षर या चेहरे साफ़ रखने के लिए लंबा वीडियो काटें।')],
 'mov-to-mp4':[
  t('Choose an original MOV from your camera or phone. Keep the original if it contains important capture metadata.','कैमरे या फ़ोन की मूल MOV चुनें। रिकॉर्डिंग की जानकारी महत्वपूर्ण हो तो मूल फ़ाइल रखें।'),
  t('Set the maximum long edge and choose whether to keep sound. This conversion writes H.264 video and AAC audio when present.','लंबे किनारे की सीमा दें और आवाज़ का विकल्प चुनें। MP4 में H.264 वीडियो और उपलब्ध होने पर AAC ऑडियो बनेगा।'),
  t('Download the MP4 and check its orientation, sound and last few seconds on the intended device.','MP4 डाउनलोड करें। जिस डिवाइस पर देखेंगे उस पर दिशा, आवाज़ और आखिरी सेकंड जाँचें।'),
  t('Why did converting take longer than playback?','बदलने में चलाने से ज़्यादा समय क्यों लगा?'),
  t('This page decodes and re-encodes the clip locally. High-resolution footage needs more memory and time. Try a lower resolution or a shorter excerpt if the tab runs out of memory.','वीडियो इसी डिवाइस पर पढ़कर फिर बनाया जाता है। बड़े रिज़ॉल्यूशन में अधिक मेमोरी और समय लगता है। ज़रूरत पर कम रिज़ॉल्यूशन या छोटी क्लिप लें।')],
 'mp4-to-gif':[
  t('Find the start of the action in your MP4. Enter its time in seconds and choose a short length.','MP4 में ज़रूरी दृश्य का आरंभ देखें। सेकंड में समय और छोटी अवधि चुनें।'),
  t('Try 360 px and 10 frames per second for a small loop. Increase the frame rate for smoother movement.','छोटे लूप के लिए 360 px और 10 फ़्रेम प्रति सेकंड आज़माएँ। सहज गति के लिए फ़्रेम दर बढ़ाएँ।'),
  t('Save the GIF. Watch the transition from the last frame back to the first and adjust the cut if needed.','GIF सेव करें। आखिरी से पहले फ़्रेम का बदलाव जाँचें और ज़रूरत पर कट बदलें।'),
  t('Why is the GIF bigger than the video?','GIF वीडियो से बड़ी क्यों है?'),
  t('A GIF stores a sequence of indexed-colour images. Shorten the loop or reduce width and frame rate. GIF has no sound, so keep the MP4 if audio matters.','GIF सीमित रंगों वाले कई चित्र रखती है। अवधि, चौड़ाई या फ़्रेम दर घटाएँ। GIF में आवाज़ नहीं रहती इसलिए ज़रूरी हो तो MP4 रखें।')],
 'notes-to-pdf-for-whatsapp':[
  t('Photograph each notebook page in even light, or combine existing PDFs and images. Use the arrows to put lessons in order.','हर पन्ने की समान रोशनी में फ़ोटो लें या PDF और चित्र जोड़ें। तीरों से पाठ क्रम में लगाएँ।'),
  t('Preview the crop on several pages. Keep colour for graphs and switch off auto-crop if it trims a margin note.','कुछ पन्नों के किनारे जाँचें। ग्राफ़ के लिए रंग रखें। किनारे पर लिखा नोट कटे तो ऑटो क्रॉप बंद करें।'),
  t('Choose a total KB target. Download the single PDF and zoom in on equations and diagrams before sending it.','कुल KB लक्ष्य चुनें। एक PDF डाउनलोड करके भेजने से पहले समीकरण और चित्र ज़ूम करके देखें।'),
  t('How do I keep handwriting readable?','हस्तलिखित नोट साफ़ कैसे रखें?'),
  t('Avoid strong shadows, use a larger size target and split a long chapter into two files if required. OCR works best on print, so keep the visible pages as your reference.','गहरी छाया से बचें। बड़ा लक्ष्य रखें या लंबा अध्याय दो फ़ाइलों में बाँटें। OCR छपे अक्षर बेहतर पढ़ता है इसलिए मूल पन्ने रखें।')],
 'whatsapp-chat-to-pdf':[
  t('Export the chat from your own account. Keep the untouched original. Choose the UTF-8 TXT or a ZIP with one chat transcript.','अपने खाते से चैट निर्यात करें। मूल फ़ाइल अलग रखें। UTF-8 TXT या एक चैट वाली ZIP चुनें।'),
  t('Create the pack and compare the numbered pages with the source. The hash report identifies the original, transcript text and new PDF by their bytes.','पैक बनाएँ और क्रमांकित पन्ने मूल से मिलाएँ। हैश रिपोर्ट मूल फ़ाइल, चैट टेक्स्ट और नई PDF के बाइट की पहचान देती है।'),
  t('Keep any attachments separately or opt in to include the original archive. Download the ZIP before closing the tab.','अटैचमेंट अलग रखें या मूल ZIP को पैक में जोड़ें। टैब बंद करने से पहले ZIP डाउनलोड करें।'),
  t('Can I submit the included draft as a signed certificate?','क्या यह मसौदा हस्ताक्षरित प्रमाणपत्र की तरह जमा कर सकते हैं?'),
  t('The template collects details for Part A and Part B. For Indian proceedings, check Section 63 and the official Schedule with a qualified professional. The draft has no signatures and cannot certify a chat. This is not legal advice.','नमूना भाग A और B के विवरण जुटाता है। भारतीय कार्यवाही के लिए धारा 63 और आधिकारिक अनुसूची योग्य विशेषज्ञ से जाँचें। मसौदे में हस्ताक्षर नहीं हैं और इससे चैट प्रमाणित नहीं होती। यह कानूनी सलाह नहीं है।')],
 'workflows':[
  t('Add photos or PDFs and put pages in the intended order. Choose auto-crop for light paper against a dark surface.','फ़ोटो या PDF जोड़ें और सही क्रम में लगाएँ। गहरी सतह पर हल्के कागज़ के लिए ऑटो क्रॉप चुनें।'),
  t('Select a page appearance, enable OCR for searchable text and choose the printed language. Enter the total size you need.','पन्ने का रूप चुनें। खोज के लिए OCR चालू करके छपी भाषा चुनें और कुल साइज़ दें।'),
  t('Optionally set an opening password. Run once to produce one PDF and check its page count, size and search results.','चाहें तो पासवर्ड लगाएँ। सभी चरण चलाकर एक PDF बनाएँ। पन्ने, साइज़ और खोज जाँचें।'),
  t('Does the limit include the password and OCR layers?','क्या साइज़ में पासवर्ड और OCR भी शामिल हैं?'),
  t('The final PDF is measured after the selected steps. If the target is too small, raise it or split the job. A workflow redraws pages, so keep any signed or interactive originals.','चुने सभी चरणों के बाद अंतिम PDF मापी जाती है। लक्ष्य छोटा हो तो बढ़ाएँ या काम बाँटें। पन्ने दोबारा बनते हैं इसलिए हस्ताक्षरित और सक्रिय मूल रखें।')],
 'batch-tools':[
  t('Choose one action for all files. For a mixed photo batch, use the JPG option to handle HEIC, AVIF, WebP and JPEG XL together.','सभी फ़ाइलों के लिए एक काम चुनें। HEIC, AVIF, WebP और JPEG XL को एक साथ बदलने के लिए JPG विकल्प चुनें।'),
  t('Add sources and check the settings. Each source is processed separately. For one combined document use Merge PDF or Images to PDF.','फ़ाइलें जोड़कर सेटिंग जाँचें। हर फ़ाइल अलग बनेगी। एक दस्तावेज़ के लिए Merge PDF या Images to PDF चुनें।'),
  t('Run the batch and review skipped.txt if any files failed. Save the ZIP and check its contents before leaving.','बैच चलाएँ। समस्या होने पर skipped.txt पढ़ें। पन्ना छोड़ने से पहले ZIP सेव करके सामग्री जाँचें।'),
  t('Can I batch a task that needs manual placement?','क्या अपने हाथ से संपादन वाले काम का बैच बना सकते हैं?'),
  t('Open the individual tool and expand Batch mode. Add each finished result to the batch before opening the next. The list stays in memory only while you use that page.','अलग टूल में बैच मोड खोलें। अगली फ़ाइल से पहले हर नतीजा बैच में जोड़ें। सूची सिर्फ़ इस पन्ने पर काम करते समय मेमोरी में रहती है।')]
 }
}
