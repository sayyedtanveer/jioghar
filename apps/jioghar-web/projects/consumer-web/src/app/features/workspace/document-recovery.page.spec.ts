import {acceptableFile,needsReplacement} from './document-recovery.page';
import {MyDocumentVersionDto} from 'models';
describe('upload recovery validity',()=>{
 it('only accepts nonempty supported files within the limit',()=>{expect(acceptableFile({type:'application/pdf',size:1})).toBeTrue();expect(acceptableFile({type:'application/pdf',size:0})).toBeFalse();expect(acceptableFile({type:'text/plain',size:1})).toBeFalse();expect(acceptableFile({type:'image/jpeg',size:20*1024*1024})).toBeFalse();});
 it('does not replace a pending or approved version',()=>{for(const status of ['Approved','ScanPending'])expect(needsReplacement({status} as MyDocumentVersionDto)).toBeFalse();for(const status of ['Rejected','NeedsCorrection'])expect(needsReplacement({status} as MyDocumentVersionDto)).toBeTrue();});
});
