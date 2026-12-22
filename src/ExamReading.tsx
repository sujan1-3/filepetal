import type {Language,Local} from './catalog'
import type {Exam} from './exams'
import {Reading,type LessonCopy} from './Reading'

const en:Record<string,LessonCopy>={
 "ssc":[
  "How to prepare for the SSC CGL upload",
  "Separate the camera step from the signature upload. Test your camera in advance, face a light source and leave a plain area behind you. Capture your photograph inside the application when prompted.",
  "Make a clear scan of your signature. Keep all strokes and a narrow margin on every side. Read the size instructions shown beside the live upload field before cropping the paper.",
  "Choose the signature file above and check the byte count. Review the downloaded JPG at its actual size. In the SSC preview, check the ends of the signature again before confirming.",
  "A 15,200-byte signature sits inside the listed range. That alone cannot settle which physical frame to use. A 6 × 2 cm box has a 3-to-1 ratio, while a 4 × 2 cm box has a 2-to-1 ratio. Stretching one to fit the other changes your writing.",
  "Why is there no SSC portrait download here?",
  "This edition calls for a live capture. A saved portrait cannot perform that step. Check camera permission on the official portal and use its own capture instructions.",
  "Which signature dimensions should I choose?",
  "The two linked sections give different approximate measurements. Check the current upload screen and any correction notice. If those also disagree, ask SSC for clarification before committing to a crop."
 ],
 "ssc-chsl":[
  "How to prepare the SSC CHSL signature and live photo",
  "Start with the signature because it is the only image file this notice asks you to upload. Sign on plain white paper the way you normally do and photograph or scan it in even light.",
  "Keep the file between 10 and 20 KB. Aim for about 15 KB so that a different way of counting KB does not push it over either edge. Save it as a JPG and give it a name you will recognise.",
  "Plan the live photo separately. The annexure asks for good light, a plain background and a camera at eye level. Do not wear a cap, mask or glasses while the application takes the picture.",
  "The two parts of this notice disagree about the frame. Section 9.6 describes a box about 6 cm wide and 2 cm high. The annexure describes 4 cm by 2 cm. A signature 5 cm wide fits the first box and would need to shrink for the second, so read the upload screen before you crop.",
  "Can I upload an old passport photo for CHSL?",
  "The notice describes a photograph captured by the application itself. Use the official camera step. Specimens of acceptable and unacceptable photos are in Annexure V of the same document.",
  "Why was a signature inside the KB range still rejected?",
  "The notice also rejects blurred and miniature signatures. Open the saved file at full size. If the strokes look soft or the name fills only a small corner, scan the paper again and crop closer."
 ],
 "ssc-gd":[
  "How to get the SSC GD signature right",
  "Check which GD notice you are applying under. The limits here come from the 2026 examination notice dated 1 December 2025. A later notice can change them, so compare the file size line first.",
  "Write your signature along the length of the paper, not at an angle. The annexure asks for a signature that is horizontally aligned. Leave a small white margin so that no stroke touches the edge.",
  "Prepare your phone or webcam for the live photo. Clean the lens, face a window or lamp and stand before a plain wall. The notice wants a clear full-frontal view without a cap or spectacles.",
  "Suppose your scan is 1,200 pixels wide and 400 pixels high. That is a 3-to-1 shape, the same as the 6 × 2 cm box in the notice. Reduce the file to about 15 KB and the shape stays correct. A square crop of the same signature would leave most of the box empty.",
  "Does the notice give a pixel size?",
  "No. It gives centimetres and a KB range. Websites that quote exact pixels are converting the centimetres with a resolution they chose. Follow any number shown on the official upload screen instead.",
  "What should I do if the camera step fails?",
  "Allow camera access for the official site in your browser settings and close other apps that use the camera. Try again well before the last date, since the notice warns about heavy load on the website."
 ],
 "ssc-mts":[
  "How to prepare for the SSC MTS and Havaldar application",
  "Use one signature for the whole application. MTS and Havaldar posts share this notice, and the same upload rule applies to both. Keep a clean copy of the scan for the next time you need it.",
  "Photograph the signed paper from directly above. A tilted phone makes one end of the signature larger than the other. Then crop close to the writing and leave a thin white border on all sides.",
  "Read the instructions for the live photo before you open the form. You will stand or sit before the camera when the application asks. Look straight at the lens and keep your whole face visible.",
  "Imagine a signature file of 8 KB. It is under the 20 KB ceiling, yet it misses the 10 KB floor. Going back to the original scan and saving it with less compression is better than enlarging the small copy, because the extra detail is real.",
  "Is this the notice for the next MTS examination?",
  "No. The linked notice is for the 2025 examination and its application window has closed. Treat the numbers as preparation. Open the new notice when SSC publishes it and check the signature paragraph again.",
  "Do the main text and the annexure agree?",
  "Yes, in this notice both give JPEG, 10 to 20 KB and about 6 × 2 cm. That is different from the CHSL 2026 notice, which gives two widths. Always read the document for your own examination."
 ],
 "ibps-clerk":[
  "Which files does the IBPS Clerk form need?",
  "List the files before you begin. Annexure IV asks for a photograph, a signature, a left thumb impression, a handwritten declaration and the Class 10 certificate. Some candidates also need a further certificate named in Clause K.",
  "Write the declaration yourself in English with black ink on white paper. Use the exact text printed in the annexure and do not write in capital letters. A declaration in another person’s writing makes the application invalid.",
  "Press your left thumb on white paper with black or blue ink. Scan at 200 DPI or higher. Then prepare the five files in the kit on this page and compare each name with its upload field.",
  "A thumb impression at 240 × 240 pixels and 200 DPI covers about 3 × 3 cm. A declaration at 800 × 400 pixels covers about 10 × 5 cm. If you photograph a full A4 sheet and shrink it to 800 pixels, the writing becomes tiny. Crop to the writing first.",
  "Why does my 140 × 60 signature stay under 10 KB?",
  "A small frame holds little detail, so the JPG is often only a few KB. The annexure calls 140 × 60 preferred. Start from a sharp scan, or keep the original dimensions, and check the result in the portal.",
  "Is the uploaded photo enough?",
  "No. The annexure also asks for a live picture taken by webcam or phone during registration. Wear no cap or dark glasses, and choose a light background for both pictures."
 ],
 "sbi-clerk":[
  "How to prepare SBI Junior Associate documents",
  "Match the advertisement to your drive. SBI published more than one Junior Associate advertisement in 2026. The numbers here come from the backlog drive, so open your own advertisement and find its Annexure II.",
  "Make four scans: photograph, signature, left thumb impression and handwritten declaration. Use black ink for the signature and the declaration. The thumb impression may be in black or blue ink.",
  "Preview every upload before final submission. The advertisement says the system shows an error when a size or format is wrong, and lets you replace an unclear image before you submit the form.",
  "Think of the four limits as two pairs. The photo and thumb impression each take 20 to 50 KB. The signature takes 10 to 20 KB and the declaration 50 to 100 KB. A 45 KB signature therefore fails even though 45 KB is fine for the photo beside it.",
  "What happens if the photo and signature are swapped?",
  "The advertisement warns that a candidate will not be allowed to appear for the exam if the photo is not in the photo field and the signature is not in the signature field. Check both previews carefully.",
  "Can someone else write the declaration for me?",
  "The advertisement says the signature, thumb impression and declaration must be the applicant’s own. Read the annexure for its instructions if you are unable to write or do not have a left thumb."
 ],
 "upsc":[
  "How to prepare the UPSC photo and three signatures",
  "Confirm the examination year. The table describes the listed CSE notice. Keep the upcoming calendar separate from the upload instructions, which may be revised for a new application.",
  "Take a clear colour portrait on white. Check the face coverage and save the photo separately. Have a working camera ready for the live image the portal requests.",
  "Sign three times down one sheet, leaving a gap between lines. Scan the group in one pass, keep every stroke visible and inspect the saved filename before attaching it.",
  "Suppose the photo is 120 KB and the signature sheet is 74 KB. Both pass their respective size ranges. Open signature.jpg to confirm all three lines are present. Check that the browser has not added a duplicate extension or a copy number to either filename.",
  "Should I duplicate a single signature digitally?",
  "Write each of the three signatures yourself on the sheet and scan them together. Copying one image into three positions would miss the physical preparation described in the guide.",
  "Which side needs to measure 350–500 pixels?",
  "The cited guide does not identify the axis clearly. The triple signature maker keeps both sides within the range. Read any on-screen width and height fields separately and use the latest written clarification if necessary."
 ],
 "jee":[
  "How to get ready for JEE Main Session 2",
  "Check the session and the dates against the NTA bulletin. Keep the uploaded portrait, signature and live camera step on your checklist as separate tasks. Make a folder for this application cycle.",
  "Start with the recent colour portrait on white. Check the face coverage and both ears before reducing the file. Keep enough light on the face for the separate camera capture.",
  "Save the signature as its own JPG. Prepare the Class 10 certificate or marksheet as a legible 50–300 KB PDF. Look at both thumbnails on the application page and read the field labels before you confirm. Check the final files again if you used a phone to transfer them.",
  "A 155 KB photo and a 72 KB signature fall inside the listed ranges. Swapping the files would put the portrait over the signature ceiling. Label the copies distinctly and open both previews before submitting.",
  "Can the saved portrait complete the live step?",
  "The bulletin lists a separate camera step. Use the official application’s capture control. If access fails, check browser permission on that site and whether another app is using the camera.",
  "Is there one mandatory pixel size for this signature?",
  "The cited section gives the file type and KB range. Avoid borrowing a banking exam frame. Keep the full handwritten mark and follow any additional on-screen instruction for your session."
 ],
 "ibps":[
  "Prepare your IBPS PO photo, signature, thumb and declaration",
  "Open the photo tab first. Choose a recent portrait and align it inside the preferred frame. Leave the whole face visible. Check the new JPG before switching to the signature tab.",
  "Write in black ink on white paper. Keep stray marks out of the scan so that the writing uses the available space. The signature frame is much wider than it is tall.",
  "Keep the two downloads together and review each separately. The live camera step still happens on the application site. Check the annex for any other files that your application requires.",
  "A portrait at 200 × 230 pixels and 36 KB matches the preferred dimensions and listed size range. A signature using the same 36 KB would be too large. Try the 140 × 60 frame and verify a separate result in the signature range.",
  "Do I have to use the suggested pixel dimensions?",
  "The notice describes them as preferred. The original dimensions option can help when a well-framed file already follows the portal’s instructions. Check the live preview either way.",
  "Why does a clean signature fall below the minimum?",
  "A small frame with mostly white pixels compresses very efficiently. Start with a focused scan and crop excess blank paper while keeping every stroke. Review the permitted dimensions before trying a larger scan."
 ],
 "rrb":[
  "How to prepare a railway application signature",
  "Match the recruitment number on your form with the linked notice. Check the camera instructions for that recruitment. Prepare the signature as a separate file while you have your paper and scanner ready.",
  "Measure the box on white paper. Centre the writing and keep the first and last strokes away from the boundary. A tilted scan can waste space when straightened.",
  "Check the pixel dimensions and scan density separately from the byte count. Download the result and examine letter joins and thin marks. Confirm the signature is upright in the portal preview.",
  "At 400 dots per inch, 35 mm is about 551 pixels and 20 mm is about 315 pixels. The example preset uses those dimensions to represent the physical box. Other scans may meet the published minimums too.",
  "Can I use my 140 × 60 IBPS file?",
  "Check every requirement again. A bank signature around 15 KB falls below this railway range even if it meets a minimum pixel count. Begin with your original scan.",
  "Does a higher DPI number make handwriting clearer?",
  "Changing the density label alone cannot restore a missing stroke. If letters run together, scan the paper again at adequate resolution and compare the image with the original before resizing."
 ],
 "neet":[
  "How to check a NEET UG upload set",
  "Read the bulletin for your application year. Separate the passport photograph, signature and any impression files requested on the form. Give each a distinct working name so similar thumbnails are easy to identify.",
  "Choose the portrait and inspect the white background, uncovered face and ears before compression. Check the photo preview on the portal and allow time for the live capture.",
  "Select the signature tab and prepare a separate scan. Zoom in on the thinnest line and then check the whole signature at normal size. Review the requirements for any other document independently.",
  "A 180 KB portrait can be within range while a 110 KB signature is too large. Reduce the signature from its own source. There is no reason to recompress the portrait just because another field failed.",
  "Can I apply the signature settings to finger impressions?",
  "Use the instructions for that field in the official bulletin. The signature preset checks the listed signature size. Other images may require a different layout, set of impressions or file size.",
  "Does the byte check verify the face percentage?",
  "It only checks the encoded file size. Compare your portrait visually with the official guidance. Leave space for the full head and check the face coverage before accepting the portal preview."
 ],
 "cuet":[
  "How to prepare a CUET UG portrait and signature",
  "Check that the application is for CUET UG and that the bulletin matches your cycle. Other entrance tests may use similar photo instructions and a different maximum for the signature.",
  "Select a recent portrait with an even white background. Check the framing before saving the JPG. Make sure a working camera is available when you reach the live photo step.",
  "Switch to the signature and choose a clean scan. Verify the size against the smaller signature ceiling. Open the downloaded result and look for light marks that may have disappeared.",
  "A student has an 85 KB portrait and a 68 KB signature prepared for another application. The portrait meets this size range. The signature needs a new copy within 10–50 KB. Reuse the original scan for that conversion.",
  "Can I use a JEE signature file here?",
  "Read the actual file size. A JPG that worked for a higher ceiling can be too large for CUET UG. Confirm the mark is current, legible and permitted by this year’s instructions.",
  "Should I resize everything to one standard frame?",
  "The cited instructions do not give one shared frame. A portrait and a horizontal signature have different shapes. Inspect each preview individually and keep its natural proportions."
 ],
 "gate":[
  "How to check the GATE width-to-height ratios",
  "Use a portrait on white and check the face coverage. Note the width and height of the file in pixels. Divide width by height and compare the result with the photo range.",
  "Prepare the signature separately. Check its much wider ratio and the fraction occupied by the ink. Remove excessive blank space without cutting through dots or long strokes.",
  "Verify both dimensions as well as the ratio and KB limits. Save the JPGs and inspect the downloads. Check that a subsequent transfer did not change the pixel count.",
  "A 413 × 531 portrait has a width-to-height ratio of about 0.78. A 480 × 150 signature gives 3.2. Both fall inside their respective ratio ranges. You still need to check face or ink coverage and file size.",
  "Can two allowed dimensions give an invalid ratio?",
  "Yes. A 530 × 530 photo fits the individual width and height bounds but has a ratio of 1. That exceeds the listed portrait maximum. Choose a taller frame.",
  "How should I fix a narrow signature?",
  "Examine the space above and below the ink. Remove unnecessary blank areas first. Avoid stretching the handwriting sideways. If the strokes no longer fill the suggested portion of the frame, make a fresh scan."
 ],
 "sat":[
  "How to choose a photo for Weekend SAT registration",
  "Start with a recent image in which you are easy to recognize. Face the camera directly and keep your full head and shoulders in view. Check for heavy shadows across either side of your face.",
  "Open the original picture and confirm its format. Keep enough space around your head to adjust the crop later. A tightly cropped passport print may leave very little room for that adjustment.",
  "Use the registration portal to place the final crop. Review the thumbnail as well as the large image. If the top of the head or the chin is cut off, return to the original and reposition it.",
  "Suppose you have a small square avatar and a larger portrait with both shoulders visible. Start with the larger portrait. It gives you room to align your head inside the registration crop without enlarging an already small picture.",
  "Should I compress my photo to 50 KB?",
  "The linked College Board page lists accepted formats and visual requirements without a specific KB target. Keep useful detail unless your actual upload screen asks for a smaller file.",
  "Where is the separate signature preset?",
  "The referenced photo instructions do not give a signature upload size. Follow your own registration checklist for any additional tasks and check the identification requirements for test day separately."
 ],
 "act":[
  "How to check an ACT national testing portrait",
  "Choose an unenhanced portrait with your face and shoulders visible against a plain background. Review the original in good light and avoid filters that change skin texture or facial features.",
  "Read the width and height in your file details. Check each minimum and then confirm the picture is taller than it is wide. Inspect the original before deciding whether you need another copy.",
  "Check the accepted format and maximum file size. Use a compliant original directly when possible. Review the uploaded preview carefully for rotation, unexpected cropping and image quality before finishing registration.",
  "A 640 × 480 file meets the listed numerical minimum but is horizontal. A 640 × 800 image is vertical and clears both minimum dimensions. This is one possible frame, subject to the remaining ACT instructions.",
  "Can I rotate a landscape picture to make it portrait?",
  "Rotating a sideways image to its correct orientation is different from turning a correctly oriented person sideways. If the photo is too wide, take a properly framed vertical portrait.",
  "Does the tool check for digital enhancements?",
  "The file size check cannot judge retouching or verify identity. Start from the camera original. Follow ACT’s official photo rules and retake the picture if the only copy you have is filtered."
 ],
 "pan":[
  "How to choose the right PAN photo instructions",
  "Identify the route you selected on the application site. These presets cover the scanned e-Sign route described by Protean. A paper application and an Aadhaar e-KYC process have separate instructions.",
  "Prepare the upright photo and the wider signature independently. Check the physical dimensions in the table before you scan. The two uploads have the same file size ceiling but different shapes.",
  "Check both downloads for orientation, density and byte size. Keep them in a private folder and use the official application portal. Review the submitted previews without posting personal images to a public support thread.",
  "At 178 DPI a 25 × 35 mm photo is roughly 175 × 245 pixels. A 45 × 20 mm signature is roughly 315 × 140 pixels. These are example conversions from the physical dimensions at one density below 200 DPI.",
  "Can I print this photo for the paper form?",
  "Consult the paper form directly. The cited Form 93 instructions specify a different print size and two photographs. Prepare those prints from the original portrait using the paper instructions.",
  "Where do I enter my PAN or Aadhaar number?",
  "These tools prepare pictures without needing those identifiers. Enter personal information only on the appropriate official service when completing the application."
 ],
}
const hi:Record<string,LessonCopy>={
 "ssc":[
  "SSC CGL के लिए फ़ोटो और हस्ताक्षर कैसे तैयार करें",
  "कैमरे और हस्ताक्षर के काम अलग रखें। पहले ही कैमरा जाँच लें। सामने से रोशनी आने दें और पीछे सादी जगह रखें। आवेदन में निर्देश मिलने पर वहीं फ़ोटो लें।",
  "हस्ताक्षर साफ़ स्कैन करें। पूरी लिखावट के चारों ओर थोड़ा किनारा बचाएँ। कागज़ काटने से पहले मौजूदा अपलोड फ़ील्ड के पास दिए माप पढ़ें।",
  "ऊपर हस्ताक्षर फ़ाइल चुनकर बाइट जाँचें। डाउनलोड को सामान्य आकार में देखें। पुष्टि करने से पहले SSC की झलक में हस्ताक्षर के दोनों सिरे फिर जाँचें।",
  "15,200 बाइट का हस्ताक्षर दी गई सीमा में है। इससे कागज़ का माप तय नहीं होता। 6 × 2 सेमी का अनुपात 3 से 1 है और 4 × 2 सेमी का 2 से 1 है। एक से दूसरे में खींचने पर लिखावट बदल जाती है।",
  "SSC फ़ोटो का डाउनलोड क्यों नहीं है?",
  "इस संस्करण में लाइव फ़ोटो माँगी गई है। सेव की गई तस्वीर से वह चरण पूरा नहीं होगा। आधिकारिक पोर्टल की कैमरा अनुमति जाँचें और वहीं के निर्देश पढ़ें।",
  "हस्ताक्षर के लिए कौन सा माप लूँ?",
  "दोनों भागों में अलग अनुमानित माप हैं। अपलोड स्क्रीन और कोई नया संशोधन देखें। वहाँ भी अंतर हो तो काटने से पहले SSC से स्पष्टीकरण लें।"
 ],
 "ssc-chsl":[
  "SSC CHSL के सिग्नेचर और लाइव फ़ोटो की तैयारी",
  "पहले हस्ताक्षर तैयार करें, क्योंकि इस सूचना में अपलोड के लिए यही एक इमेज फ़ाइल माँगी गई है। सादे सफ़ेद कागज़ पर रोज़ जैसे हस्ताक्षर करें और बराबर रोशनी में स्कैन करें।",
  "फ़ाइल 10 से 20 KB के बीच रखें। लगभग 15 KB ठीक है, ताकि KB गिनने का तरीका बदलने पर भी फ़ाइल सीमा में रहे। इसे JPG में सेव करें और पहचानने लायक नाम दें।",
  "लाइव फ़ोटो की तैयारी अलग करें। अनुलग्नक में अच्छी रोशनी, सादी पृष्ठभूमि और आँखों की ऊँचाई पर कैमरा रखने को कहा गया है। फ़ोटो के समय टोपी, मास्क या चश्मा न पहनें।",
  "इस सूचना के दो हिस्सों में माप अलग है। धारा 9.6 में बॉक्स लगभग 6 सेमी चौड़ा और 2 सेमी ऊँचा है। अनुलग्नक में 4 × 2 सेमी है। 5 सेमी चौड़े हस्ताक्षर पहले बॉक्स में आ जाएँगे, दूसरे के लिए छोटे करने होंगे। काटने से पहले अपलोड स्क्रीन पढ़ें।",
  "क्या CHSL में पुरानी पासपोर्ट फ़ोटो लगा सकते हैं?",
  "सूचना के अनुसार फ़ोटो आवेदन के अंदर ही ली जाती है। आधिकारिक कैमरा चरण का उपयोग करें। सही और गलत फ़ोटो के नमूने उसी दस्तावेज़ के अनुलग्नक V में हैं।",
  "KB सही होने पर भी सिग्नेचर क्यों अस्वीकार हुआ?",
  "धुंधले और बहुत छोटे हस्ताक्षर भी अस्वीकार होते हैं। सेव फ़ाइल को पूरे आकार में खोलें। रेखाएँ हल्की दिखें या नाम एक कोने में सिमटा हो तो कागज़ फिर स्कैन करें और किनारे पास से काटें।"
 ],
 "ssc-gd":[
  "SSC GD का सिग्नेचर सही कैसे बनाएँ",
  "पहले देखें कि आप किस GD सूचना के तहत आवेदन कर रहे हैं। यहाँ की सीमाएँ 1 दिसंबर 2025 की 2026 परीक्षा सूचना से हैं। नई सूचना में बदलाव हो सकता है, इसलिए फ़ाइल साइज़ वाली पंक्ति पहले मिलाएँ।",
  "हस्ताक्षर कागज़ पर सीधे करें, तिरछे नहीं। अनुलग्नक में हस्ताक्षर आड़ी सीध में रखने को कहा गया है। चारों ओर थोड़ी सफ़ेद जगह छोड़ें ताकि कोई रेखा किनारे को न छुए।",
  "लाइव फ़ोटो के लिए फ़ोन या वेबकैम तैयार रखें। लेंस साफ़ करें, रोशनी की ओर मुँह रखें और सादी दीवार के सामने खड़े हों। चेहरा सामने से साफ़ दिखे, टोपी और चश्मा न हो।",
  "मान लें स्कैन 1,200 पिक्सेल चौड़ा और 400 पिक्सेल ऊँचा है। यह 3:1 का आकार है, जो सूचना के 6 × 2 सेमी बॉक्स जैसा है। फ़ाइल लगभग 15 KB करने पर भी आकार सही रहेगा। वही हस्ताक्षर चौकोर काटें तो बॉक्स का बड़ा हिस्सा खाली रहेगा।",
  "क्या सूचना में पिक्सेल दिए गए हैं?",
  "नहीं। सूचना में सेंटीमीटर और KB की सीमा है। जो वेबसाइटें पिक्सेल बताती हैं, वे अपने चुने रिज़ॉल्यूशन से हिसाब लगाती हैं। आधिकारिक अपलोड स्क्रीन पर दिया अंक ही मानें।",
  "कैमरा न चले तो क्या करें?",
  "ब्राउज़र सेटिंग में आधिकारिक साइट को कैमरे की अनुमति दें और कैमरा इस्तेमाल कर रहे दूसरे ऐप बंद करें। अंतिम तारीख से काफ़ी पहले फिर कोशिश करें, क्योंकि आखिरी दिनों में साइट पर भीड़ रहती है।"
 ],
 "ssc-mts":[
  "SSC MTS और हवलदार आवेदन की तैयारी",
  "पूरे आवेदन के लिए एक ही हस्ताक्षर रखें। MTS और हवलदार पद एक ही सूचना में हैं और अपलोड का नियम दोनों पर लागू है। स्कैन की एक साफ़ प्रति आगे के लिए भी सँभालकर रखें।",
  "हस्ताक्षर वाले कागज़ की फ़ोटो ठीक ऊपर से लें। फ़ोन तिरछा होने पर एक सिरा बड़ा दिखता है। फिर लिखावट के पास से काटें और चारों ओर पतली सफ़ेद जगह छोड़ें।",
  "फ़ॉर्म खोलने से पहले लाइव फ़ोटो के निर्देश पढ़ें। आवेदन के कहने पर कैमरे के सामने बैठना या खड़ा होना होगा। सीधे लेंस की ओर देखें और पूरा चेहरा दिखने दें।",
  "मान लें सिग्नेचर की फ़ाइल 8 KB की है। यह 20 KB से कम है, पर 10 KB की न्यूनतम सीमा पूरी नहीं करती। छोटी प्रति को बड़ा करने के बजाय मूल स्कैन से कम कंप्रेशन पर फिर सेव करें। इसमें असली बारीकी बनी रहती है।",
  "क्या यह अगली MTS परीक्षा की सूचना है?",
  "नहीं। यह 2025 की परीक्षा की सूचना है और इसके आवेदन बंद हो चुके हैं। इन अंकों को तैयारी के लिए देखें। SSC की नई सूचना आने पर हस्ताक्षर वाला हिस्सा फिर जाँचें।",
  "क्या मुख्य सूचना और अनुलग्नक में एक ही माप है?",
  "हाँ, इस सूचना में दोनों जगह JPEG, 10 से 20 KB और लगभग 6 × 2 सेमी है। CHSL 2026 की सूचना में दो अलग चौड़ाई दी गई हैं। हमेशा अपनी परीक्षा का दस्तावेज़ पढ़ें।"
 ],
 "ibps-clerk":[
  "IBPS क्लर्क फ़ॉर्म में कौन सी फ़ाइलें लगती हैं?",
  "शुरू करने से पहले फ़ाइलों की सूची बनाएँ। अनुलग्नक IV में फ़ोटो, हस्ताक्षर, बाएँ अंगूठे की छाप, हस्तलिखित घोषणा और कक्षा 10 का प्रमाणपत्र माँगा गया है। कुछ उम्मीदवारों को खंड K वाला प्रमाणपत्र भी चाहिए।",
  "घोषणा खुद अंग्रेज़ी में, सफ़ेद कागज़ पर काली स्याही से लिखें। अनुलग्नक में छपा पाठ ही लिखें और कैपिटल अक्षरों का उपयोग न करें। किसी और की लिखावट होने पर आवेदन अमान्य माना जाता है।",
  "सफ़ेद कागज़ पर काली या नीली स्याही से बाएँ अंगूठे की छाप लगाएँ। कम से कम 200 DPI पर स्कैन करें। फिर इस पेज की किट में पाँचों फ़ाइलें बनाएँ और हर नाम को अपलोड की जगह से मिलाएँ।",
  "200 DPI पर 240 × 240 पिक्सेल की छाप लगभग 3 × 3 सेमी होती है। 800 × 400 पिक्सेल की घोषणा लगभग 10 × 5 सेमी होती है। पूरे A4 पन्ने की फ़ोटो को 800 पिक्सेल तक घटाने पर लिखावट बहुत छोटी हो जाएगी। पहले लिखावट के पास से काटें।",
  "140 × 60 का सिग्नेचर 10 KB से छोटा क्यों रहता है?",
  "छोटे फ़्रेम में कम बारीकी आती है, इसलिए JPG अक्सर कुछ ही KB की बनती है। अनुलग्नक में 140 × 60 को बेहतर माप कहा गया है। साफ़ स्कैन से शुरू करें या मूल पिक्सेल रखें और पोर्टल पर नतीजा जाँचें।",
  "क्या अपलोड की गई फ़ोटो काफ़ी है?",
  "नहीं। पंजीकरण के समय वेबकैम या फ़ोन से लाइव फ़ोटो भी ली जाती है। टोपी या काला चश्मा न पहनें और दोनों तस्वीरों के लिए हल्की पृष्ठभूमि चुनें।"
 ],
 "sbi-clerk":[
  "SBI जूनियर एसोसिएट के दस्तावेज़ कैसे तैयार करें",
  "अपनी भर्ती का विज्ञापन पहचानें। SBI ने 2026 में जूनियर एसोसिएट के एक से अधिक विज्ञापन निकाले। यहाँ के अंक बैकलॉग भर्ती से हैं, इसलिए अपना विज्ञापन खोलकर उसका अनुलग्नक II देखें।",
  "चार स्कैन बनाएँ: फ़ोटो, हस्ताक्षर, बाएँ अंगूठे की छाप और हस्तलिखित घोषणा। हस्ताक्षर और घोषणा के लिए काली स्याही लें। अंगूठे की छाप काली या नीली स्याही में हो सकती है।",
  "अंतिम जमा से पहले हर अपलोड की झलक देखें। विज्ञापन के अनुसार साइज़ या फ़ॉर्मैट गलत होने पर त्रुटि दिखती है और जमा करने से पहले अस्पष्ट इमेज बदली जा सकती है।",
  "चारों सीमाएँ अलग याद रखें। फ़ोटो और अंगूठे की छाप 20 से 50 KB की होती है। हस्ताक्षर 10 से 20 KB और घोषणा 50 से 100 KB की। इसलिए 45 KB का सिग्नेचर नहीं चलेगा, जबकि 45 KB की फ़ोटो सीमा में है।",
  "फ़ोटो और सिग्नेचर की जगह बदल जाए तो?",
  "विज्ञापन में चेतावनी है कि फ़ोटो की जगह फ़ोटो और हस्ताक्षर की जगह हस्ताक्षर न होने पर उम्मीदवार को परीक्षा में बैठने नहीं दिया जाएगा। दोनों झलक ध्यान से देखें।",
  "क्या कोई और मेरी घोषणा लिख सकता है?",
  "विज्ञापन के अनुसार हस्ताक्षर, अंगूठे की छाप और घोषणा आवेदक की अपनी होनी चाहिए। लिखने में असमर्थ हों या बायाँ अंगूठा न हो तो अनुलग्नक के निर्देश पढ़ें।"
 ],
 "upsc":[
  "UPSC की फ़ोटो और तीन हस्ताक्षर कैसे तैयार करें",
  "परीक्षा का वर्ष जाँचें। तालिका दिए गए CSE नोटिस पर आधारित है। आगामी कैलेंडर और अपलोड के नियम अलग रखें। नए आवेदन में निर्देश बदल सकते हैं।",
  "सफ़ेद पृष्ठभूमि पर साफ़ रंगीन फ़ोटो लें। चेहरे का हिस्सा जाँचकर फ़ोटो अलग सेव करें। पोर्टल की लाइव तस्वीर के लिए काम करता हुआ कैमरा तैयार रखें।",
  "एक कागज़ पर नीचे की ओर तीन बार हस्ताक्षर करें। पंक्तियों के बीच जगह छोड़ें। तीनों एक बार में स्कैन करें। हर रेखा और सेव की गई फ़ाइल का नाम जाँचें।",
  "फ़ोटो 120 KB और हस्ताक्षर वाला पन्ना 74 KB हो तो दोनों अपने साइज़ की सीमा में हैं। signature.jpg खोलकर तीनों पंक्तियाँ देखें। ब्राउज़र ने नाम के अंत में दूसरा एक्सटेंशन या कॉपी नंबर तो नहीं लगाया, यह भी जाँचें।",
  "क्या एक हस्ताक्षर की तीन डिजिटल कॉपी बना लूँ?",
  "तीनों हस्ताक्षर खुद कागज़ पर लिखकर एक साथ स्कैन करें। एक तस्वीर को तीन जगह लगाने से गाइड में बताई कागज़ वाली प्रक्रिया पूरी नहीं होती।",
  "350 से 500 पिक्सेल किस तरफ़ होने चाहिए?",
  "दिए गए निर्देश में दिशा स्पष्ट नहीं है। तीन हस्ताक्षरों का टूल दोनों किनारे सीमा में रखता है। स्क्रीन पर चौड़ाई और ऊँचाई की शर्तें अलग पढ़ें और उपलब्ध नया स्पष्टीकरण देखें।"
 ],
 "jee":[
  "JEE Main के दूसरे सत्र की तैयारी कैसे करें",
  "NTA की पुस्तिका से सत्र और तारीख मिलाएँ। अपलोड की फ़ोटो, हस्ताक्षर और लाइव कैमरा अपने कामों की सूची में अलग रखें। इस सत्र का एक अलग फ़ोल्डर बनाएँ।",
  "सफ़ेद पृष्ठभूमि वाली हाल की रंगीन तस्वीर लें। फ़ाइल छोटी करने से पहले चेहरे का हिस्सा और दोनों कान जाँचें। अलग लाइव फ़ोटो के लिए चेहरे पर पर्याप्त रोशनी रखें।",
  "हस्ताक्षर की अलग JPG बनाएँ। पुष्टि से पहले आवेदन पर दोनों छोटी तस्वीरें और फ़ील्ड के नाम देखें। फ़ोन से भेजा हो तो अंतिम फ़ाइलें फिर जाँचें।",
  "155 KB की फ़ोटो और 72 KB के हस्ताक्षर अपनी सीमाओं में हैं। दोनों बदलकर लगाने से फ़ोटो हस्ताक्षर की सीमा पार कर जाएगी। प्रतियों को अलग नाम दें और जमा करने से पहले दोनों झलक खोलें।",
  "क्या सेव किया पोर्ट्रेट लाइव चरण पूरा कर सकता है?",
  "पुस्तिका में कैमरे का अलग चरण है। आधिकारिक आवेदन का कैमरा इस्तेमाल करें। काम न करे तो ब्राउज़र की अनुमति देखें और जाँचें कि दूसरा ऐप कैमरा तो नहीं चला रहा।",
  "हस्ताक्षर के पिक्सेल तय हैं?",
  "दिए भाग में फ़ॉर्मैट और KB की सीमा है। किसी बैंक परीक्षा का फ़्रेम अपने आप लागू न मानें। पूरी लिखावट बचाएँ और अपने सत्र की स्क्रीन के अतिरिक्त निर्देश देखें।"
 ],
 "ibps":[
  "IBPS PO की चारों फ़ाइलें कैसे बनाएँ",
  "पहले फ़ोटो वाला टैब खोलें। हाल का पोर्ट्रेट चुनकर सुझाए फ़्रेम में रखें। पूरा चेहरा दिखना चाहिए। हस्ताक्षर के टैब पर जाने से पहले नई JPG जाँच लें।",
  "सफ़ेद कागज़ पर काली स्याही से लिखें। स्कैन में बाहरी निशान न आने दें ताकि उपलब्ध जगह लिखावट को मिले। हस्ताक्षर के फ़्रेम की चौड़ाई ऊँचाई से बहुत ज़्यादा है।",
  "दोनों डाउनलोड साथ रखें और अलग-अलग जाँचें। लाइव कैमरे का चरण आवेदन साइट पर होगा। बाकी ज़रूरी फ़ाइलों के लिए अनुलग्नक देखें।",
  "200 × 230 पिक्सेल और 36 KB का पोर्ट्रेट सुझाए माप और फ़ाइल सीमा में है। उतने ही 36 KB के हस्ताक्षर बड़े होंगे। 140 × 60 का फ़्रेम आज़माकर हस्ताक्षर की सीमा में अलग नतीजा जाँचें।",
  "क्या सुझाए पिक्सेल ही रखने होंगे?",
  "सूचना में इन मापों को प्राथमिकता दी गई है। सही बनी फ़ोटो पहले से पोर्टल के निर्देश मानती हो तो मूल माप रखने का विकल्प उपयोगी है। दोनों मामलों में पोर्टल की झलक देखें।",
  "साफ़ हस्ताक्षर न्यूनतम से कम क्यों हैं?",
  "छोटे फ़्रेम में अधिकतर सफ़ेद पिक्सेल बहुत कम जगह लेते हैं। साफ़ स्कैन से शुरू करें और सभी रेखाएँ बचाकर ज़्यादा खाली कागज़ काटें। बड़ा स्कैन लेने से पहले मान्य माप पढ़ें।"
 ],
 "rrb":[
  "रेलवे आवेदन के हस्ताक्षर कैसे बनाएँ",
  "फ़ॉर्म की भर्ती संख्या को सूचना से मिलाएँ। उसी भर्ती के कैमरा निर्देश पढ़ें। कागज़ और स्कैनर तैयार होने पर हस्ताक्षर की अलग फ़ाइल बनाएँ।",
  "सफ़ेद कागज़ पर बॉक्स नापें। लिखावट बीच में रखें और शुरुआत व अंत की रेखाएँ सीमा से दूर रखें। तिरछा स्कैन सीधा करने पर जगह कम पड़ सकती है।",
  "बाइट की गिनती से अलग पिक्सेल और स्कैन का DPI जाँचें। डाउनलोड में जुड़े अक्षर और बारीक निशान देखें। पोर्टल की झलक में हस्ताक्षर सीधे होने चाहिए।",
  "400 DPI पर 35 मिमी लगभग 551 पिक्सेल और 20 मिमी करीब 315 पिक्सेल होता है। उदाहरण में इसी माप से कागज़ के बॉक्स को दिखाया गया है। दूसरे माप भी दिए न्यूनतम नियम पूरे कर सकते हैं।",
  "क्या IBPS वाली 140 × 60 फ़ाइल चल जाएगी?",
  "हर नियम फिर मिलाएँ। 15 KB के बैंक हस्ताक्षर पिक्सेल की न्यूनतम सीमा में होने पर भी रेलवे की फ़ाइल सीमा से छोटे हैं। मूल स्कैन से शुरू करें।",
  "क्या बड़ा DPI लिखने से हस्ताक्षर साफ़ होंगे?",
  "केवल घनत्व का अंक बदलने से खोई रेखा वापस नहीं आएगी। अक्षर मिल रहे हों तो कागज़ फिर सही रिज़ॉल्यूशन पर स्कैन करें और बदलाव से पहले मूल से मिलाएँ।"
 ],
 "neet":[
  "NEET UG की फ़ाइलें कैसे जाँचें",
  "अपने आवेदन वर्ष की पुस्तिका पढ़ें। पासपोर्ट फ़ोटो, हस्ताक्षर और फ़ॉर्म में माँगी गई उँगलियों की छाप की फ़ाइलें अलग रखें। हर फ़ाइल को अलग नाम दें ताकि छोटी झलक से पहचान सकें।",
  "पोर्ट्रेट चुनें। फ़ाइल छोटी करने से पहले सफ़ेद पृष्ठभूमि, खुला चेहरा और कान देखें। पोर्टल में फ़ोटो की झलक जाँचें और लाइव तस्वीर के लिए समय रखें।",
  "हस्ताक्षर वाला टैब चुनकर अलग स्कैन तैयार करें। सबसे बारीक रेखा ज़ूम करके देखें और फिर सामान्य आकार में पूरी लिखावट जाँचें। हर अतिरिक्त दस्तावेज़ के नियम अलग पढ़ें।",
  "180 KB का पोर्ट्रेट सीमा में हो सकता है जबकि 110 KB का हस्ताक्षर बड़ा है। हस्ताक्षर को उसके मूल से छोटा करें। दूसरे फ़ील्ड की ग़लती पर पहले से सही फ़ोटो फिर बदलने की ज़रूरत नहीं है।",
  "उँगलियों की छाप के लिए भी यही सेटिंग लें?",
  "उस फ़ील्ड के लिए आधिकारिक पुस्तिका पढ़ें। हस्ताक्षर की सेटिंग उसी की सीमा जाँचती है। दूसरी इमेज में अलग लेआउट, कई छाप या अलग फ़ाइल साइज़ चाहिए हो सकता है।",
  "क्या बाइट की जाँच चेहरे का प्रतिशत भी देखती है?",
  "यह केवल बनी हुई फ़ाइल का साइज़ जाँचती है। फ़ोटो को आधिकारिक निर्देश से मिलाएँ। पूरे सिर के लिए जगह रखकर पोर्टल की झलक स्वीकार करने से पहले चेहरे का हिस्सा देखें।"
 ],
 "cuet":[
  "CUET UG की फ़ोटो और हस्ताक्षर कैसे तैयार करें",
  "पहले देखें कि आवेदन CUET UG का है और पुस्तिका आपके सत्र की है। दूसरी प्रवेश परीक्षाओं में फ़ोटो के नियम मिलते-जुलते लेकिन हस्ताक्षर की अधिकतम सीमा अलग हो सकती है।",
  "एक जैसी सफ़ेद पृष्ठभूमि वाला हाल का पोर्ट्रेट चुनें। JPG सेव करने से पहले फ़्रेम जाँचें। लाइव फ़ोटो के चरण पर काम करता हुआ कैमरा तैयार रखें।",
  "हस्ताक्षर के लिए साफ़ स्कैन चुनें। उसकी छोटी अधिकतम सीमा से साइज़ मिलाएँ। डाउनलोड खोलकर देखें कि हल्की रेखाएँ गायब तो नहीं हुईं।",
  "एक विद्यार्थी के पास दूसरे आवेदन की 85 KB फ़ोटो और 68 KB के हस्ताक्षर हैं। फ़ोटो इस सीमा में है। हस्ताक्षर की 10 से 50 KB वाली नई प्रति चाहिए। इसके लिए मूल स्कैन लें।",
  "क्या JEE वाले हस्ताक्षर यहाँ इस्तेमाल कर सकता हूँ?",
  "फ़ाइल का सही साइज़ देखें। अधिक सीमा में चली JPG यहाँ बड़ी हो सकती है। हस्ताक्षर मौजूदा, साफ़ और इस वर्ष के नियमों के अनुसार मान्य होने चाहिए।",
  "क्या हर तस्वीर एक ही फ़्रेम में रखूँ?",
  "दिए हुए निर्देशों में एक साझा फ़्रेम तय नहीं है। पोर्ट्रेट और आड़े हस्ताक्षर के आकार अलग हैं। दोनों की झलक अलग जाँचें और उनका स्वाभाविक अनुपात बनाए रखें।"
 ],
 "gate":[
  "GATE में चौड़ाई और ऊँचाई का अनुपात कैसे जाँचें",
  "सफ़ेद पृष्ठभूमि का पोर्ट्रेट लें और चेहरे का हिस्सा देखें। फ़ाइल की चौड़ाई और ऊँचाई पिक्सेल में लिखें। चौड़ाई को ऊँचाई से भाग देकर फ़ोटो की सीमा से मिलाएँ।",
  "हस्ताक्षर अलग बनाएँ। उसके चौड़े अनुपात और स्याही से भरे हिस्से को देखें। बिंदु या लंबी रेखा काटे बिना अतिरिक्त खाली जगह हटाएँ।",
  "दोनों माप के साथ अनुपात और KB भी जाँचें। JPG सेव करके डाउनलोड देखें। किसी दूसरे डिवाइस पर भेजने के बाद पिक्सेल फिर मिलाएँ।",
  "413 × 531 के पोर्ट्रेट का अनुपात करीब 0.78 है। 480 × 150 के हस्ताक्षर का 3.2 है। दोनों अपने अनुपात की सीमा में हैं। चेहरे या स्याही का हिस्सा और फ़ाइल साइज़ अभी भी जाँचना होगा।",
  "क्या दोनों माप मान्य होने पर भी अनुपात ग़लत हो सकता है?",
  "हाँ। 530 × 530 की फ़ोटो चौड़ाई और ऊँचाई की अलग सीमाओं में है लेकिन अनुपात 1 है। यह पोर्ट्रेट की सीमा से अधिक है। अधिक लंबा फ़्रेम लें।",
  "कम चौड़े हस्ताक्षर कैसे ठीक करें?",
  "स्याही के ऊपर और नीचे की जगह देखें। अनावश्यक खाली हिस्सा पहले हटाएँ। लिखावट को आड़ा न खींचें। रेखाएँ फ़्रेम का सुझाया हिस्सा नहीं भरती हों तो साफ़ नया स्कैन लें।"
 ],
 "sat":[
  "सप्ताहांत SAT पंजीकरण के लिए फ़ोटो कैसे चुनें",
  "हाल की ऐसी तस्वीर से शुरू करें जिसमें आपको पहचानना आसान हो। सीधे कैमरे की ओर देखें और पूरा सिर व कंधे दिखाएँ। चेहरे की दोनों ओर गहरी छाया जाँचें।",
  "मूल तस्वीर खोलकर फ़ॉर्मैट देखें। बाद में फ़ोटो काटने के लिए सिर के आसपास पर्याप्त जगह रखें। पहले से बहुत कटी पासपोर्ट फ़ोटो में बदलाव की जगह कम हो सकती है।",
  "पंजीकरण पोर्टल में अंतिम फ़्रेम चुनें। छोटी और बड़ी दोनों झलक देखें। सिर का ऊपरी हिस्सा या ठोड़ी कट रही हो तो मूल में वापस जाकर जगह बदलें।",
  "मान लें एक छोटी चौकोर प्रोफ़ाइल तस्वीर और दोनों कंधों वाला बड़ा पोर्ट्रेट है। बड़े पोर्ट्रेट से शुरू करें। इसमें छोटी तस्वीर को बड़ा किए बिना पंजीकरण के फ़्रेम में सिर ठीक जगह रख सकते हैं।",
  "क्या फ़ोटो 50 KB तक छोटी करूँ?",
  "दिए गए College Board पेज पर मान्य फ़ॉर्मैट और दिखने के नियम हैं। कोई अलग KB लक्ष्य नहीं दिया गया। अपलोड स्क्रीन छोटी फ़ाइल न माँगे तो फ़ोटो की बारीकियाँ बचाएँ।",
  "हस्ताक्षर की अलग सेटिंग कहाँ है?",
  "फ़ोटो के इन निर्देशों में हस्ताक्षर अपलोड करने का साइज़ नहीं दिया है। दूसरे कामों के लिए अपने पंजीकरण की सूची देखें और परीक्षा के दिन के पहचान नियम अलग पढ़ें।"
 ],
 "act":[
  "ACT राष्ट्रीय परीक्षा का पोर्ट्रेट कैसे जाँचें",
  "बिना फ़िल्टर वाला पोर्ट्रेट चुनें जिसमें सादी पृष्ठभूमि पर चेहरा और कंधे दिखते हों। मूल फ़ोटो अच्छी रोशनी में देखें और त्वचा या चेहरे की बनावट बदलने वाले फ़िल्टर से बचें।",
  "फ़ाइल की जानकारी में चौड़ाई और ऊँचाई पढ़ें। दोनों न्यूनतम माप जाँचें और फिर देखें कि फ़ोटो की ऊँचाई चौड़ाई से अधिक है। नई प्रति बनाने से पहले मूल देखें।",
  "मान्य फ़ॉर्मैट और अधिकतम साइज़ मिलाएँ। संभव हो तो नियम पूरे करती मूल फ़ोटो सीधे लगाएँ। पंजीकरण पूरा करने से पहले अपलोड की झलक में दिशा, कटे किनारे और गुणवत्ता देखें।",
  "640 × 480 की फ़ाइल अंकों की न्यूनतम सीमा में है लेकिन आड़ी है। 640 × 800 की इमेज खड़ी है और दोनों न्यूनतम माप पूरे करती है। यह केवल एक उदाहरण है। ACT के बाकी निर्देश भी लागू हैं।",
  "क्या आड़ी तस्वीर घुमाकर पोर्ट्रेट बना सकता हूँ?",
  "गलत दिशा में सेव फ़ोटो सीधी करना अलग बात है। सही खड़े व्यक्ति को आड़ा घुमाने से फ़ोटो ठीक नहीं होगी। तस्वीर बहुत चौड़ी हो तो नया खड़ा पोर्ट्रेट लें।",
  "क्या टूल डिजिटल बदलाव भी जाँचता है?",
  "फ़ाइल साइज़ से रीटचिंग या पहचान तय नहीं होती। कैमरे की मूल फ़ोटो लें। ACT के आधिकारिक नियम देखें और केवल फ़िल्टर वाली प्रति हो तो तस्वीर फिर खींचें।"
 ],
 "pan":[
  "PAN के लिए सही फ़ोटो निर्देश कैसे चुनें",
  "आवेदन साइट पर चुना तरीका पहचानें। यहाँ Protean के स्कैन वाले e-Sign की सेटिंग है। कागज़ी आवेदन और आधार e-KYC के निर्देश अलग हैं।",
  "खड़ी फ़ोटो और चौड़े हस्ताक्षर अलग तैयार करें। स्कैन से पहले तालिका में भौतिक माप देखें। दोनों की अधिकतम फ़ाइल सीमा समान है लेकिन आकार अलग हैं।",
  "डाउनलोड में दिशा, DPI और बाइट देखें। फ़ाइलें निजी फ़ोल्डर में रखें और आधिकारिक पोर्टल ही इस्तेमाल करें। झलक जाँचते समय निजी तस्वीरें सार्वजनिक सहायता पेज पर न डालें।",
  "178 DPI पर 25 × 35 मिमी की फ़ोटो लगभग 175 × 245 पिक्सेल है। 45 × 20 मिमी के हस्ताक्षर करीब 315 × 140 पिक्सेल हैं। ये 200 DPI से कम एक घनत्व पर भौतिक माप बदलने के उदाहरण हैं।",
  "क्या यही फ़ोटो कागज़ी फ़ॉर्म के लिए छापूँ?",
  "सीधे कागज़ी फ़ॉर्म के निर्देश पढ़ें। दिए गए फ़ॉर्म 93 में प्रिंट का माप अलग है और दो तस्वीरें चाहिए। मूल पोर्ट्रेट से कागज़ी नियमों के अनुसार प्रिंट तैयार करें।",
  "PAN या आधार संख्या कहाँ लिखूँ?",
  "इन टूल में फ़ोटो तैयार करने के लिए वह जानकारी नहीं चाहिए। आवेदन पूरा करते समय व्यक्तिगत जानकारी केवल संबंधित आधिकारिक सेवा में भरें।"
 ],
}
export default function ExamReading({exam,lang,t}:{exam:Exam,lang:Language,t:Local}){
 const copy=(lang==='hi'?hi:en)[exam.id]
 const extra:[string,string]=exam.photo.recipe||exam.sign.recipe?
 [t('Why might a file near the limit show a warning?','सीमा के पास होने पर चेतावनी क्यों मिलती है?'),t('This preset uses 1,024 bytes per KB for a minimum and 1,000 for a maximum to leave room for different counting methods. Compare the exact bytes with your application. Where there is a range, aim comfortably inside it.','गणना के अलग तरीकों को ध्यान में रखकर यहाँ न्यूनतम के लिए प्रति KB 1,024 और अधिकतम के लिए 1,000 बाइट लिए जाते हैं। सही बाइट अपने आवेदन से मिलाएँ। सीमा के दोनों सिरों से थोड़ी दूरी रखें।')]:
 [t('How do I keep my photo private?','अपनी फ़ोटो निजी कैसे रखें?'),t('Use a device you control and submit the picture through the official registration service. For help with an error, share the exact wording without your name, registration number or portrait.','अपने नियंत्रण वाले डिवाइस का इस्तेमाल करें और आधिकारिक पंजीकरण सेवा पर तस्वीर लगाएँ। मदद माँगते समय त्रुटि के शब्द लिखें लेकिन नाम, पंजीकरण नंबर या फ़ोटो न दें।')]
 return <Reading lang={lang} t={t} copy={copy} extra={extra} links={[
  ['upload-check',t('Check a file','फ़ाइल जाँचें')],
  ['blog/kb-vs-pixels',t('KB and pixels explained','KB और पिक्सेल का अंतर')],
  ['contact',t('Report a change','बदलाव की जानकारी दें')]
 ]}/>
}
