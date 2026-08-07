const fetch = require('node-fetch');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Fallback models ตามลำดับ
const FALLBACK_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'openai/gpt-oss-20b'
];

const DISABILITY_HINTS = {
  'ออทิสติก': 'ใช้โครงสร้างชัดเจน Visual Schedule Social Story กิจวัตรสม่ำเสมอ',
  'บกพร่องทางสติปัญญา': 'สอนเป็นขั้นตอน Task Analysis ทำซ้ำ ใช้สื่อที่จับต้องได้',
  'บกพร่องทางการได้ยิน': 'ภาษามือ ภาพ สื่อสิ่งพิมพ์ เน้นการสื่อสารด้วยภาพ',
  'บกพร่องทางการเห็น': 'สื่อสัมผัส เสียง อักษรเบรลล์ เน้นประสาทสัมผัสอื่น',
  'บกพร่องทางร่างกายหรือการเคลื่อนไหว': 'ปรับสภาพแวดล้อม เทคโนโลยีช่วยเหลือ AAT',
  'บกพร่องทางการเรียนรู้': 'Multi-sensory เน้นจุดแข็ง ให้เวลาเพิ่ม',
  'บกพร่องทางการพูดและภาษา': 'AAC ฝึกภาษาเป็นระบบ',
  'ปัญหาทางพฤติกรรมหรืออารมณ์': 'เสริมแรงทางบวก สภาพแวดล้อมปลอดภัย ทักษะอารมณ์',
  'พิการซ้อน': 'ทีมสหวิชาชีพ ประเมินความต้องการจำเพาะ'
};

/**
 * สร้าง IIP Plan จาก Groq AI
 */
async function generateIIPPlan(data, apiKey) {
  const {
    studentName, disability, area, standardName, indicatorName,
    longTermGoal, objectives, startDate, endDate, duration,
    langStyle, additionalInfo, schoolName
  } = data;

  // สร้าง objectives string พร้อมช่วงเวลาของแต่ละข้อ
  const objectivesText = objectives.map((obj, i) =>
    `${i + 1}. ${obj.text}${obj.startDate && obj.endDate ? ` (ช่วงเวลา: ${obj.startDate} ถึง ${obj.endDate})` : ''}`
  ).join('\n');

  // วิเคราะห์ keyword จากจุดประสงค์สำหรับ "เนื้อหา"
  const firstObjective = objectives[0]?.text || longTermGoal;

  const prompt = `คุณคือครูผู้เชี่ยวชาญการศึกษาพิเศษ สังกัด${schoolName}

ออกแบบแผนการสอนเฉพาะบุคคล (IIP) สำหรับ:
- นักเรียน: ${studentName}
- ประเภทความพิการ: ${disability}
- ด้านพัฒนาการ: ${area}
- มาตรฐาน: ${standardName}
- ตัวบ่งชี้: ${indicatorName}
- เป้าหมายระยะยาว 1 ปี: ${longTermGoal}
- จุดประสงค์เชิงพฤติกรรม:
${objectivesText}
- ช่วงเวลาแผนรวม: ${startDate} ถึง ${endDate}
- เวลาต่อคาบ: ${duration} นาที
- ข้อมูลเพิ่มเติม: ${additionalInfo || '-'}
- คำแนะนำเฉพาะ: ${DISABILITY_HINTS[disability] || ''}

**กฎสำคัญ:**
1. "content" (เนื้อหา): วิเคราะห์จากจุดประสงค์เชิงพฤติกรรม "${firstObjective}" แล้วเขียนเนื้อหาที่เกี่ยวข้องกับทักษะนั้น 1 ย่อหน้า เช่น ถ้าจุดประสงค์เกี่ยวกับการนอน ให้เขียนเรื่องการนอน ถ้าเกี่ยวกับการล้างมือ ให้เขียนเรื่องการล้างมือ
2. แต่ละข้อใน intro_activities, teaching_activities ให้มีรายละเอียด 1-2 ประโยค อธิบายวิธีทำ
3. teaching_methods: กระชับ เข้าใจง่าย ไม่เกิน 5-7 คำต่อข้อ
4. ไม่มี behavioral_objective (AI) ในผลลัพธ์
5. ใช้ภาษา${langStyle}

ตอบเป็น JSON เท่านั้น ไม่มี markdown:
{
  "content": "เนื้อหาที่เกี่ยวข้องกับทักษะในจุดประสงค์ 1 ย่อหน้า",
  "intro_activities": [
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค"
  ],
  "teaching_activities": [
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค",
    "ชื่อกิจกรรม: อธิบายวิธีทำ 1-2 ประโยค"
  ],
  "conclusion_activities": "ชื่อกิจกรรม: อธิบายวิธีสรุป 1-2 ประโยค",
  "teaching_methods": ["เทคนิคกระชับ", "เทคนิคกระชับ", "เทคนิคกระชับ"],
  "materials": ["สื่อ/อุปกรณ์ 1", "สื่อ/อุปกรณ์ 2", "สื่อ/อุปกรณ์ 3"],
  "assessment": "วิธีวัดผล เกณฑ์ผ่าน ระดับคุณภาพ",
  "notes": "คำแนะนำพิเศษสำหรับครู"
}`;

  const preferred = process.env.GROQ_DEFAULT_MODEL || 'llama-3.3-70b-versatile';
  const models = [preferred, ...FALLBACK_MODELS.filter(m => m !== preferred)];

  let lastError = null;
  for (const model of models) {
    try {
      const res = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: 'คุณคือผู้เชี่ยวชาญการศึกษาพิเศษ ตอบเป็น JSON เท่านั้น ไม่มี markdown' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 4096
        })
      });

      if (!res.ok) {
        const err = await res.json();
        const msg = err?.error?.message || 'Groq API Error';
        if (/rate_limit|model_not_found|RESOURCE_EXHAUSTED/i.test(msg) || res.status === 429 || res.status === 404) {
          lastError = new Error(`[${model}] ${msg}`);
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
        throw new Error(msg);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (!text) throw new Error('Groq ไม่ส่งผลลัพธ์กลับมา');

      // Parse JSON
      let parsed;
      try {
        const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const match = clean.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match[0]);
      } catch (e) {
        parsed = { content: text, intro_activities: [], teaching_activities: [], conclusion_activities: '', teaching_methods: [], materials: [], assessment: '', notes: '' };
      }

      return { success: true, data: parsed, model };
    } catch (e) {
      if (/rate_limit|model_not_found|RESOURCE_EXHAUSTED/i.test(e.message)) {
        lastError = e; continue;
      }
      throw e;
    }
  }
  throw lastError || new Error('ไม่สามารถเชื่อมต่อ Groq ได้');
}

module.exports = { generateIIPPlan };
