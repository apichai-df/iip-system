const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function generateIIPPdf(plan) {
  return new Promise((resolve, reject) => {
    const regular = path.join(__dirname, '..', 'fonts', 'Sarabun-Regular.ttf');
    const bold = path.join(__dirname, '..', 'fonts', 'Sarabun-Bold.ttf');
    if (!fs.existsSync(regular) || !fs.existsSync(bold)) {
      return reject(new Error('ไม่พบฟอนต์ Sarabun ใน backend/fonts กรุณารัน download-fonts.ps1 แล้ว push ฟอนต์ขึ้น GitHub'));
    }
    const chunks=[];
    const doc=new PDFDocument({size:'A4',margin:45,info:{Title:`IIP - ${plan.studentName}`,Author:plan.schoolName||'ศูนย์การศึกษาพิเศษ'}});
    doc.registerFont('Thai',regular);doc.registerFont('ThaiBold',bold);
    doc.on('data',c=>chunks.push(c));doc.on('end',()=>resolve(Buffer.concat(chunks)));doc.on('error',reject);
    const ai=plan.aiResult||{}; const W=doc.page.width-90;
    const date=v=>{if(!v)return '-';const d=new Date(v);return Number.isNaN(d.getTime())?v:d.toLocaleDateString('th-TH',{year:'numeric',month:'long',day:'numeric'});};
    const txt=x=>typeof x==='string'?x:x?.description||''; const title=(x,f)=>typeof x==='string'?f:x?.title||f;
    const ensure=(need=80)=>{if(doc.y+need>doc.page.height-50)doc.addPage();};
    const heading=t=>{ensure(55);const y=doc.y+5;doc.rect(45,y,W,25).fill('#f97316');doc.fillColor('white').font('ThaiBold').fontSize(12).text(t,53,y+5,{width:W-16});doc.y=y+34;};
    const body=t=>{if(!t)return;ensure(80);doc.fillColor('#1f2937').font('Thai').fontSize(11).text(t,45,doc.y,{width:W,lineGap:4});doc.moveDown(.5);};
    const list=(items=[],duration=false)=>items.forEach((it,i)=>{ensure(90);doc.fillColor('#f97316').font('ThaiBold').fontSize(11).text(`${i+1}. ${title(it,`กิจกรรมที่ ${i+1}`)}${duration&&it?.duration?` (${it.duration})`:''}`,45,doc.y,{width:W});doc.fillColor('#1f2937').font('Thai').fontSize(10.5).text(txt(it),58,doc.y+2,{width:W-13,lineGap:3});doc.moveDown(.6);});
    doc.rect(0,0,doc.page.width,95).fill('#1a1a2e');doc.fillColor('white').font('ThaiBold').fontSize(19).text('แผนการจัดการเรียนรู้เฉพาะบุคคล (IIP)',45,20,{width:W});doc.font('Thai').fontSize(12).text(plan.schoolName||'ศูนย์การศึกษาพิเศษ',45,51,{width:W});doc.fillColor('#fb923c').fontSize(10).text(`จัดทำเมื่อ ${new Date().toLocaleDateString('th-TH')}`,45,72);
    doc.y=112; [['ชื่อ-นามสกุลผู้เรียน',plan.studentName],['ประเภทความพิการ',plan.disability],['พัฒนาการด้าน',plan.area],['ช่วงเวลา',`${date(plan.startDate)} ถึง ${date(plan.endDate)}`],['มาตรฐาน',plan.standardName],['ตัวบ่งชี้',plan.indicatorName]].forEach(([a,b])=>{ensure(30);doc.fillColor('#6b7280').font('ThaiBold').fontSize(10).text(`${a}:`,45,doc.y,{continued:true});doc.fillColor('#111827').font('Thai').text(` ${b||'-'}`,{width:W});doc.moveDown(.3);});
    heading('เป้าหมายระยะยาว 1 ปี');body(plan.longTermGoal);
    heading('จุดประสงค์เชิงพฤติกรรม');(plan.objectives||[]).forEach((o,i)=>{const v=typeof o==='string'?{text:o}:o;ensure(60);doc.fillColor('#111827').font('Thai').fontSize(10.5).text(`${i+1}. ${v.text}`,45,doc.y,{width:W,lineGap:3});if(v.startDate&&v.endDate)doc.fillColor('#7c3aed').fontSize(9.5).text(`ช่วงเวลา ${date(v.startDate)} ถึง ${date(v.endDate)}`,58,doc.y,{width:W-13});doc.moveDown(.4);});
    heading('เนื้อหา');body(ai.content);
    heading('กิจกรรมการสอน - ขั้นนำ');list(ai.intro_activities||[]);
    heading('กิจกรรมการสอน - ขั้นสอน');list(ai.teaching_activities||[],true);
    heading('กิจกรรมการสอน - ขั้นสรุป');const c=ai.conclusion_activity||ai.conclusion_activities;if(typeof c==='string')body(c);else{doc.fillColor('#f97316').font('ThaiBold').fontSize(11).text(`${c?.title||'ทบทวนและให้กำลังใจ'}${c?.duration?` (${c.duration})`:''}`,45,doc.y,{width:W});body(c?.description||'-');}
    heading('เทคนิค/วิธีการสอน');list(ai.teaching_methods||[]);
    heading('สื่อ/อุปกรณ์/สิ่งอำนวยความสะดวก/บริการ');list(ai.materials||[]);
    heading('การวัดและประเมินผล');body(ai.assessment);
    if(ai.notes){heading('คำแนะนำพิเศษสำหรับครู');body(ai.notes);}
    ensure(150);heading('ลายมือชื่อ');doc.moveDown(2);const y=doc.y;['ครูผู้สอน','ผู้ปกครอง','ผู้อำนวยการ'].forEach((role,i)=>{const w=(W-30)/3,x=45+i*(w+15);doc.font('Thai').fontSize(10).fillColor('#374151').text('(........................................)',x,y,{width:w,align:'center'}).text(role,x,y+24,{width:w,align:'center'});});
    doc.end();
  });
}
module.exports={generateIIPPdf};
