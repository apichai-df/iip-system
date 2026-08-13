const fetch = require('node-fetch');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const FALLBACK_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'openai/gpt-oss-20b'
];

const DISABILITY_HINTS = {
  'ออทิสติก': 'ใช้โครงสร้างชัดเจน การสนับสนุนด้วยภาพ การชี้นำอย่างเป็นลำดับ และค่อย ๆ ลดการช่วยเหลือ',
  'บกพร่องทางสติปัญญา': 'แบ่งงานเป็นขั้นตอนย่อย สาธิต จับมือทำ ฝึกซ้ำ และให้แรงเสริมทันที',
  'บกพร่องทางการได้ยิน': 'ใช้ภาษามือ ภาพ สัญลักษณ์ การสาธิต และจัดตำแหน่งให้เห็นใบหน้าครูชัดเจน',
  'บกพร่องทางการเห็น': 'ใช้สื่อสัมผัส เสียง คำบรรยาย และการจัดสภาพแวดล้อมที่ปลอดภัย',
  'บกพร่องทางร่างกายหรือการเคลื่อนไหว': 'ปรับอุปกรณ์ ท่าทาง พื้นที่ และระดับการช่วยเหลือให้เหมาะกับผู้เรียน',
  'บกพร่องทางการเรียนรู้': 'ใช้หลายประสาทสัมผัส ตัวอย่างที่ชัดเจน การทบทวน และเวลาเพิ่มเติม',
  'บกพร่องทางการพูดและภาษา': 'ใช้ AAC ภาพ สัญลักษณ์ การเลียนแบบ และการรอคอยการตอบสนอง',
  'ปัญหาทางพฤติกรรมหรืออารมณ์': 'สร้างความปลอดภัย ใช้ข้อตกลงที่ชัดเจน และแรงเสริมทางบวก',
  'พิการซ้อน': 'ปรับกิจกรรมเป็นรายบุคคลและใช้การช่วยเหลือจากทีมสหวิชาชีพ'
};

function buildPrompt(data) {
  const {
    studentName, disability, area, standardName, indicatorName,
    longTermGoal, objectives = [], startDate, endDate, duration = '60',
    langStyle = 'กึ่งทางการ', additionalInfo, schoolName
  } = data;
  const objectiveText = objectives.map((obj, index) => {
    const text = typeof obj === 'string' ? obj : obj.text;
    const period = typeof obj === 'object' && obj.startDate && obj.endDate
      ? ` ช่วงเวลา ${obj.startDate} ถึง ${obj.endDate}` : '';
    return `${index + 1}. ${text}${period}`;
  }).join('\n');
  const first = objectives[0];
  const targetObjective = (typeof first === 'string' ? first : first?.text) || longTermGoal;
  const teachingMinutes = String(duration) === '60' ? 40 : Math.max(20, Number(duration || 60) - 20);

  return `คุณคือครูผู้เชี่ยวชาญด้านการศึกษาพิเศษ สังกัด${schoolName || 'ศูนย์การศึกษาพิเศษ'}

จัดทำแผนการจัดการเรียนรู้เฉพาะบุคคล IIP โดยใช้ข้อมูลต่อไปนี้
นักเรียน: ${studentName}
ประเภทความพิการ: ${disability}
พัฒนาการด้าน: ${area}
มาตรฐาน: ${standardName}
ตัวบ่งชี้: ${indicatorName}
เป้าหมายระยะยาว 1 ปี: ${longTermGoal}
จุดประสงค์เชิงพฤติกรรม:
${objectiveText}
ช่วงเวลาแผน: ${startDate} ถึง ${endDate}
เวลาต่อคาบ: ${duration} นาที
ข้อมูลเพิ่มเติม: ${additionalInfo || '-'}
แนวทางเฉพาะความพิการ: ${DISABILITY_HINTS[disability] || ''}

ข้อกำหนดด้านเนื้อหา
1. วิเคราะห์ทักษะหลักจากจุดประสงค์เชิงพฤติกรรมนี้: "${targetObjective}"
2. เขียน content เป็นเนื้อหาเกี่ยวกับทักษะนั้นโดยตรง 1 ย่อหน้า เช่น จุดประสงค์เกี่ยวกับการนอน ให้เขียนเรื่องการนอน การเตรียมตัว และประโยชน์ของการพักผ่อน
3. ห้ามสร้างหัวข้อจุดประสงค์เชิงพฤติกรรมฉบับ AI เพิ่ม

กิจกรรมการสอน
ขั้นนำมี 4 ข้อ
ข้อ 1 ต้องคงสาระนี้: ผู้เรียนเคารพธงชาติ ไหว้พระสวดมนต์ และครูสร้างความคุ้นเคยโดยทำกิจกรรมวงกลม การเคลื่อนไหวตามบทกลอนประจำหน่วยการเรียนรู้ และกิจกรรมการเคลื่อนไหว
ข้อ 2 ต้องคงสาระนี้: ผู้เรียนและครูกล่าวนำกิจกรรมในการเรียนรู้ ครูเปิดการสนทนา พูดคุย แลกเปลี่ยนเรียนรู้เหตุการณ์ต่าง ๆ ที่เกิดขึ้น และสร้างความคุ้นเคยกันโดยสนทนาถึงสถานการณ์ในปัจจุบัน
ข้อ 3 และข้อ 4 ให้คิดเพิ่มโดยสัมพันธ์กับจุดประสงค์ ประเภทความพิการ ความสนใจ และการเตรียมความพร้อม แต่ละข้อมีชื่อและคำอธิบาย 1-2 ประโยค

ขั้นสอนออกแบบ 5 ข้อ รวมเวลาประมาณ ${teachingMinutes} นาที
ข้อ 1 สร้างความพร้อม การสนใจร่วม หรือความตระหนักรู้ต่อทักษะเป้าหมาย
ข้อ 2 สาธิตและให้การช่วยเหลือเต็มที่ เช่น Full Physical Prompt, Model Prompt หรือ Visual Prompt
ข้อ 3 ฝึกปฏิบัติและค่อย ๆ ลดการช่วยเหลือด้วย Fading
ข้อ 4 ฝึกซ้ำในสถานการณ์หรือสื่อหลากหลายเพื่อถ่ายโยงการเรียนรู้
ข้อ 5 ประเมินรายบุคคลตามจุดประสงค์และบันทึกระดับคุณภาพ
ทุกข้อมี title, duration และ description ยาว 2-4 ประโยคที่ครูนำไปใช้สอนได้จริง

ขั้นสรุปต้องคงสาระนี้: ผู้เรียน เพื่อน และครูทำกิจกรรมทบทวนด้วยการร้องเพลงประกอบท่าทาง และทบทวนสิ่งที่ได้เรียนในวันนี้แบบย้อนกลับ โดยครูช่วยเหลือและลดการช่วยเหลือลงเมื่อผู้เรียนทำได้ ครูแสดงการชื่นชมและปรบมือเป็นกำลังใจ

เทคนิค/วิธีการสอนออกแบบ 3 ข้อ แต่ละข้อมี title และ description กระชับ เข้าใจง่าย และเหมาะกับจุดประสงค์กับความพิการ
สื่อ/อุปกรณ์/สิ่งอำนวยความสะดวก/บริการออกแบบ 3 ข้อ แต่ละข้อมี title และ description และสัมพันธ์กับกิจกรรม
ใช้ภาษา${langStyle} และเรียกผู้เรียนด้วยชื่อ "${studentName}" อย่างเหมาะสม

ตอบเป็น JSON เท่านั้น ห้ามมี markdown โดยใช้โครงสร้างนี้:
{
  "content":"เนื้อหา 1 ย่อหน้า",
  "intro_activities":[
    {"title":"ชื่อกิจกรรม","description":"รายละเอียด"},
    {"title":"ชื่อกิจกรรม","description":"รายละเอียด"},
    {"title":"ชื่อกิจกรรม","description":"รายละเอียด"},
    {"title":"ชื่อกิจกรรม","description":"รายละเอียด"}
  ],
  "teaching_activities":[
    {"title":"ชื่อขั้นสอน","duration":"8 นาที","description":"รายละเอียด 2-4 ประโยค"},
    {"title":"ชื่อขั้นสอน","duration":"8 นาที","description":"รายละเอียด 2-4 ประโยค"},
    {"title":"ชื่อขั้นสอน","duration":"8 นาที","description":"รายละเอียด 2-4 ประโยค"},
    {"title":"ชื่อขั้นสอน","duration":"8 นาที","description":"รายละเอียด 2-4 ประโยค"},
    {"title":"ชื่อขั้นสอน","duration":"8 นาที","description":"รายละเอียด 2-4 ประโยค"}
  ],
  "conclusion_activity":{"title":"ทบทวนและให้กำลังใจ","duration":"10 นาที","description":"รายละเอียด"},
  "teaching_methods":[
    {"title":"ชื่อเทคนิค","description":"คำอธิบายกระชับ"},
    {"title":"ชื่อเทคนิค","description":"คำอธิบายกระชับ"},
    {"title":"ชื่อเทคนิค","description":"คำอธิบายกระชับ"}
  ],
  "materials":[
    {"title":"ชื่อสื่อ","description":"วิธีใช้"},
    {"title":"ชื่อสื่อ","description":"วิธีใช้"},
    {"title":"ชื่อสื่อ","description":"วิธีใช้"}
  ],
  "assessment":"วิธีวัด เครื่องมือ เกณฑ์ผ่าน และระดับคุณภาพ",
  "notes":"คำแนะนำพิเศษสำหรับครู"
}`;
}

function parseResult(text) {
  const clean = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  const match = clean.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI response is not valid JSON');
  return JSON.parse(match[0]);
}

async function generateIIPPlan(data, apiKey) {
  const prompt = buildPrompt(data);
  const preferred = process.env.GROQ_DEFAULT_MODEL || 'llama-3.3-70b-versatile';
  const models = [preferred, ...FALLBACK_MODELS.filter(model => model !== preferred)];
  let lastError;
  for (const model of models) {
    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: 'คุณคือครูผู้เชี่ยวชาญการศึกษาพิเศษ ตอบเป็น JSON ภาษาไทยเท่านั้น' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.55,
          max_tokens: 5000,
          response_format: { type: 'json_object' }
        })
      });
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody?.error?.message || `Groq API error ${response.status}`;
        if (response.status === 404 || response.status === 429 || /rate|model/i.test(message)) {
          lastError = new Error(`[${model}] ${message}`);
          continue;
        }
        throw new Error(message);
      }
      const result = await response.json();
      const text = result?.choices?.[0]?.message?.content;
      if (!text) throw new Error('Groq ไม่ส่งผลลัพธ์กลับมา');
      return { success: true, data: parseResult(text), model };
    } catch (error) { lastError = error; }
  }
  throw lastError || new Error('ไม่สามารถสร้างแผน IIP ได้');
}

module.exports = { generateIIPPlan, buildPrompt };
