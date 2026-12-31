// src=file:// images would taint a canvas even in its own directory.
// Only the portable bundle needs these bytes. HTTP always decodes the
// original relative URLs and never imports the base64 module.
export async function picture(img,name){
 img.src=location.protocol==='file:'?(await import('./file-art.js')).embedded[name]:'art/'+name+'.webp'
 await img.decode()
 return img
}
