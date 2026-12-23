import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('blank worksheets and editable sample letters ship in both formats',()=>{
 for(const name of 'jp_form jp_schedule tdac evisa_id eta imuga schengen ecd vjw tz_visa vn_evisa mu_form sc_ta ph_etd in_evisa work_ref sponsor'.split(' ')){
  const file=ext=>readFileSync(new URL('../public/forms/'+name+'.'+ext,import.meta.url));
  const pdf=file('pdf'),word=file('docx');
  assert.ok(pdf.subarray(0,5).equals(Buffer.from('%PDF-'))&&pdf.includes(Buffer.from('%%EOF')),name);
  assert.ok(word.subarray(0,2).equals(Buffer.from('PK'))&&word.includes(Buffer.from('word/document.xml')),name);
 }
});
