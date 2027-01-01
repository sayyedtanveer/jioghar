const fs=require('node:fs'),path=require('node:path'),test=require('node:test'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
test('gallery validation and account locale synchronization are identical across Web and native',()=>{
 assert.equal(read('jioghar-web/projects/models/src/lib/public-gallery.ts'),read('jioghar-mobile/src/shared/api/publicGallery.ts'));
 assert.equal(read('jioghar-web/projects/utilities/src/lib/language-sync.ts'),read('jioghar-mobile/src/shared/ui/language-sync.ts'));
});
