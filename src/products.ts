// Additional utilities. The UI loads their processing engines only when needed.
export const products=[
 ['upsc-triple-signature','image','UPSC triple signature maker','UPSC तीन हस्ताक्षर बनाएँ','Clean a scan of three signatures and check signature.jpg.','तीन हस्ताक्षरों का स्कैन साफ़ करें और signature.jpg जाँचें।','purple','sign'],
] as const
export type ProductId=typeof products[number][0]
export function isProduct(id:string):id is ProductId{return products.some(entry=>entry[0]===id)}
