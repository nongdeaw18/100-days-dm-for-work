const BIZ_POS_EVENTS = [
  {
    id: "pos_subsidy",
    title: "รัฐอัดฉีดกำลังซื้อ / เงินอุดหนุนหน้าร้าน",
    desc: "มาตรการกระตุ้นเศรษฐกิจช่วยเพิ่มกำลังซื้อหน้าร้าน กิจการของคุณมียอดขายพุ่งสูงขึ้น",
    cash: 4500,
    progress: 10,
    heat: -4,
    risk: -3,
    contacts: 1,
    effectText: "เงินสด +4,500 ฿ · ความพร้อม +10% · คอนเนคชั่น +1 · ธุรกิจมืด −4%",
  },
  {
    id: "pos_fasttrack",
    title: "อนุมัติโครงการเร่งด่วน / ลดดอกเบี้ย",
    desc: "ต้นทุนการขยายกิจการและภาระเงินทุนลดลง เปิดทางให้ขยายฐานลูกค้าได้ไวขึ้น",
    cash: 3200,
    progress: 12,
    heat: -3,
    risk: -5,
    contacts: 1,
    effectText: "เงินสด +3,200 ฿ · ความพร้อม +12% · ความเสี่ยง −5%",
  },
  {
    id: "pos_techboom",
    title: "บูมเทคโนโลยี AI / Data Center / EV / พลังงานสะอาด",
    desc: "กระแสลงทุนเทคโนโลยีใหม่ช่วยเพิ่มประสิทธิภาพการดำเนินงานและมูลค่าของกิจการ",
    cash: 5500,
    progress: 15,
    heat: 0,
    risk: -2,
    contacts: 2,
    effectText: "เงินสด +5,500 ฿ · ความพร้อม +15% · คอนเนคชั่น +2",
  },
  {
    id: "pos_localfever",
    title: "กระแสสินค้าท้องถิ่นฟีเวอร์",
    desc: "ลูกค้าแห่สนับสนุนแบรนด์ท้องถิ่น ยกระดับชื่อเสียงแบรนด์และกำลังซื้อของลูกค้า",
    cash: 3800,
    progress: 10,
    heat: -5,
    risk: -4,
    contacts: 2,
    effectText: "เงินสด +3,800 ฿ · คอนเนคชั่น +2 · ความเสี่ยง −4% · ธุรกิจมืด −5%",
  },
  {
    id: "pos_regionaldeal",
    title: "ดีลร่วมทุนระดับภูมิภาค",
    desc: "ได้พันธมิตรช่วยลดต้นทุนวัตถุดิบและเปิดช่องทางจัดจำหน่ายใหม่",
    cash: 6000,
    progress: 15,
    heat: -2,
    risk: -3,
    contacts: 2,
    effectText: "เงินสด +6,000 ฿ · ความพร้อม +15% · คอนเนคชั่น +2",
  },
];

const BIZ_GEN_CRISES = [
  // ซัพพลายเชนและโลจิสติกส์ (5)
  { id: "gen_drought", cat: "ซัพพลายเชนและโลจิสติกส์", title: "ภัยแล้งทำให้เส้นทางเดินเรือชะงัก", desc: "ระดับน้ำลดลงจนการขนส่งทางเรือล่าช้า สินค้าค้างสต็อกและต้นทุนขนส่งพุ่ง", cost: 3500, smartCost: 1000, reqIq: 55 },
  { id: "gen_flood", cat: "ซัพพลายเชนและโลจิสติกส์", title: "น้ำท่วมปิดสนามบินและคลังสินค้า", desc: "น้ำท่วมฉับพลันทำให้จุดกระจายสินค้าใช้งานไม่ได้ ต้องย้ายคลังสำรองด่วน", cost: 4200, smartCost: 1400, reqIq: 58 },
  { id: "gen_navjam", cat: "ซัพพลายเชนและโลจิสติกส์", title: "สัญญาณนำทางเรือและเครื่องบินถูกรบกวน", desc: "ระบบนำร่องขัดข้องเป็นวงกว้าง ตารางส่งสินค้าเลื่อนทั้งหมด", cost: 3200, smartCost: 900, reqIq: 55 },
  { id: "gen_supplier_bankrupt", cat: "ซัพพลายเชนและโลจิสติกส์", title: "ซัพพลายเออร์ชิ้นส่วนหลักล้มละลาย", desc: "คู่ค้าหลักปิดตัวกะทันหัน ต้องเร่งหาผู้ผลิตสำรองมารองรับออเดอร์", cost: 4800, smartCost: 1600, reqIq: 62 },
  { id: "gen_port_repair", cat: "ซัพพลายเชนและโลจิสติกส์", title: "สะพานและท่าเรือปิดซ่อมฉุกเฉิน", desc: "เส้นทางขนถ่ายสินค้าหลักถูกปิดซ่อม ต้องอ้อมเส้นทางไกลขึ้น", cost: 3000, smartCost: 800, reqIq: 52 },

  // ไซเบอร์และไอที (5)
  { id: "gen_ransomware", cat: "ไซเบอร์และไอที", title: "มัลแวร์เรียกค่าไถ่โจมตีระบบค้าปลีก", desc: "ระบบหน้าร้านและคลังข้อมูลถูกเข้ารหัส ต้องรีบกู้ระบบเพื่อไม่ให้ลูกค้าหนี", cost: 4500, smartCost: 1200, reqIq: 64 },
  { id: "gen_databreach", cat: "ไซเบอร์และไอที", title: "ข้อมูลรั่วไหลจากผู้ให้บริการซอฟต์แวร์คู่ค้า", desc: "ข้อมูลลูกค้าบางส่วนหลุดจากระบบคู่ค้า ต้องเร่งอุดรอยรั่วและชี้แจง", cost: 3800, smartCost: 1100, reqIq: 60 },
  { id: "gen_port_cyber", cat: "ไซเบอร์และไอที", title: "ระบบขนส่งและท่าเรือถูกโจมตีทางไซเบอร์", desc: "ระบบจัดการตู้สินค้าหยุดทำงานชั่วคราว ทำให้ออเดอร์สะดุด", cost: 4000, smartCost: 1200, reqIq: 62 },
  { id: "gen_ai_fraud", cat: "ไซเบอร์และไอที", title: "โจรกรรมทางไซเบอร์ด้วย AI หลอกโอนเงิน", desc: "มิจฉาชีพปลอมเสียงผู้บริหารสั่งโอนเงินบัญชีร้าน ต้องรีบตรวจสอบและอายัด", cost: 5000, smartCost: 1500, reqIq: 66 },
  { id: "gen_worm", cat: "ไซเบอร์และไอที", title: "หนอนคอมพิวเตอร์แทรกซึมระบบซอฟต์แวร์", desc: "ระบบบัญชีและสต็อกรวนหนัก ต้องล้างเครื่องและวางระบบป้องกันใหม่", cost: 3600, smartCost: 1000, reqIq: 60 },

  // เศรษฐกิจและการค้า (5)
  { id: "gen_tariff", cat: "เศรษฐกิจและการค้า", title: "สงครามภาษีนำเข้า-ส่งออก", desc: "กำแพงภาษีใหม่ทำให้ต้นทุนสินค้านำเข้าพุ่งขึ้นทันที", cost: 4200, smartCost: 1400, reqIq: 60 },
  { id: "gen_chip_export", cat: "เศรษฐกิจและการค้า", title: "มาตรการจำกัดการส่งออกแร่และชิป", desc: "อุปกรณ์อิเล็กทรอนิกส์และระบบอัตโนมัติขาดตลาด ราคาปรับตัวสูง", cost: 4600, smartCost: 1500, reqIq: 64 },
  { id: "gen_rate_hike", cat: "เศรษฐกิจและการค้า", title: "ดอกเบี้ยสูงจุดชนวนวิกฤตหนี้", desc: "ต้นทุนเงินทุนและภาระหมุนเวียนตึงตัว ลูกค้าลดการใช้จ่าย", cost: 3900, smartCost: 1200, reqIq: 58 },
  { id: "gen_tech_inflation", cat: "เศรษฐกิจและการค้า", title: "กระแสลงทุนเทคโนโลยีเร่งเงินเฟ้อระยะสั้น", desc: "ค่าเช่าพื้นที่ ค่าไฟ และค่าบริการระบบพุ่งสูงกว่าที่คาด", cost: 3400, smartCost: 1100, reqIq: 56 },
  { id: "gen_agri_price", cat: "เศรษฐกิจและการค้า", title: "ราคาวัตถุดิบการเกษตรพุ่งสูง", desc: "วัตถุดิบตั้งต้นขาดแคลน ราคาตลาดผันผวนจนกำไรหด", cost: 3100, smartCost: 900, reqIq: 54 },

  // แรงงาน สิ่งแวดล้อม และภูมิรัฐศาสตร์ (5)
  { id: "gen_strike", cat: "แรงงาน สิ่งแวดล้อม และภูมิรัฐศาสตร์", title: "พนักงานนัดหยุดงานประท้วง", desc: "ทีมงานรวมตัวเรียกร้องค่าจ้างและสวัสดิการเพิ่ม ทำให้หน้าร้านเดินต่อไม่ได้", cost: 4400, smartCost: 1500, reqIq: 58 },
  { id: "gen_talent_short", cat: "แรงงาน สิ่งแวดล้อม และภูมิรัฐศาสตร์", title: "ภาวะขาดแคลนแรงงานทักษะสูง", desc: "หาคนทำงานเฉพาะทางไม่ได้ ต้องเพิ่มค่าตอบแทนและเร่งฝึกคนใหม่", cost: 3700, smartCost: 1100, reqIq: 60 },
  { id: "gen_mine_storm", cat: "แรงงาน สิ่งแวดล้อม และภูมิรัฐศาสตร์", title: "พายุกระทบเหมืองและโรงงานต้นน้ำ", desc: "แหล่งผลิตต้นน้ำเสียหายหนัก สายพานการผลิตต้องชะลอตัว", cost: 4100, smartCost: 1300, reqIq: 58 },
  { id: "gen_esg", cat: "แรงงาน สิ่งแวดล้อม และภูมิรัฐศาสตร์", title: "กฎเกณฑ์คาร์บอนและ ESG เข้มงวดขึ้น", desc: "ต้องปรับปรุงมาตรฐานสิ่งแวดล้อมและระบบบัญชีคาร์บอนเพิ่ม", cost: 3500, smartCost: 1000, reqIq: 62 },
  { id: "gen_geo_energy", cat: "แรงงาน สิ่งแวดล้อม และภูมิรัฐศาสตร์", title: "ความขัดแย้งในภูมิภาคปั่นป่วนพลังงานและขนส่ง", desc: "ราคาพลังงานและค่าขนส่งผันผวนหนัก กระทบกำไรรายวัน", cost: 4700, smartCost: 1600, reqIq: 64 },
];

const BIZ_GREY_CRISES = [
  // การบังคับใช้กฎหมายและอำนาจรัฐ (6)
  { id: "grey_raid", cat: "การบังคับใช้กฎหมายและอำนาจรัฐ", title: "ตำรวจบุกทลายแหล่งผลิต", desc: "เจ้าหน้าที่เข้าตรวจค้นจุดพักสินค้าแบบไม่ทันตั้งตัว เสี่ยงถูกยึดของกลางและพาดพิงถึงคุณ", cost: 8000, risk: 12, heat: 16 },
  { id: "grey_customs", cat: "การบังคับใช้กฎหมายและอำนาจรัฐ", title: "สินค้าล็อตใหญ่ถูกยึดที่ด่านศุลกากร", desc: "ตู้สินค้าติดด่านตรวจเข้ม เอกสารไม่ตรงตามที่แจ้งไว้", cost: 7200, risk: 10, heat: 14 },
  { id: "grey_aml", cat: "การบังคับใช้กฎหมายและอำนาจรัฐ", title: "วิกฤตฟอกเงินสะดุด", desc: "บัญชีม้าและเส้นทางหมุนเงินถูกอายัดชั่วคราว ต้องรีบหาทางระบายยอด", cost: 8500, risk: 14, heat: 18 },
  { id: "grey_bribe_demand", cat: "การบังคับใช้กฎหมายและอำนาจรัฐ", title: "เจ้าหน้าที่รัฐเรียกรับสินบนมหาศาล", desc: "มีคนถือแฟ้มลับมาขอส่วนแบ่งเพิ่ม มิฉะนั้นจะเปิดโปงเส้นทางธุรกิจ", cost: 9000, risk: 11, heat: 15 },
  { id: "grey_new_law", cat: "การบังคับใช้กฎหมายและอำนาจรัฐ", title: "กฎหมายใหม่เพิ่มบทลงโทษรุนแรง", desc: "ข้อบังคับใหม่เพิ่งมีผล ทำให้รูปแบบเดิมเสี่ยงโดนโทษหนักกว่าเดิมหลายเท่า", cost: 6500, risk: 12, heat: 12 },
  { id: "grey_crackdown", cat: "การบังคับใช้กฎหมายและอำนาจรัฐ", title: "ปฏิบัติการกวาดล้างใหญ่ระดับประเทศ", desc: "ชุดเฉพาะกิจลงพื้นที่ตรวจทุกจุดสีเทา ต้องเร่งเคลียร์ร่องรอยทันที", cost: 9500, risk: 15, heat: 20 },

  // การทรยศและคนวงใน (5)
  { id: "grey_righthand", cat: "การทรยศและคนวงใน", title: "การหักหลังโดยหุ้นส่วนมือขวา", desc: "คนสนิทแอบยักยอกเงินและดึงฐานลูกค้าออกไปตั้งวงแข่ง", cost: 7800, risk: 10, heat: 12 },
  { id: "grey_witness", cat: "การทรยศและคนวงใน", title: "ลูกน้องคนสนิทพลิกลิ้นเป็นพยานปากเอก", desc: "อดีตลูกทีมถูกกดดันจนเตรียมส่งหลักฐานให้ฝ่ายตรงข้าม", cost: 8800, risk: 14, heat: 18 },
  { id: "grey_mafia_betray", cat: "การทรยศและคนวงใน", title: "การหักหลังในวงการมาเฟีย", desc: "กลุ่มอิทธิพลที่เคยคุ้มครองกลับคำตกลงและเรียกค่าคุ้มครองเพิ่ม", cost: 8200, risk: 13, heat: 16 },
  { id: "grey_team_split", cat: "การทรยศและคนวงใน", title: "การหักหลังกันเองภายในทีม", desc: "คนในทีมขัดแย้งเรื่องส่วนแบ่งจนปล่อยข่าวลับรั่วไหล", cost: 6400, risk: 9, heat: 11 },
  { id: "grey_trust_crisis", cat: "การทรยศและคนวงใน", title: "วิกฤตศรัทธาในเครือข่ายพันธมิตร", desc: "คู่ค้าในวงการเริ่มไม่ไว้ใจและชะลอการส่งต่อดีลสำคัญ", cost: 6800, risk: 10, heat: 10 },

  // การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ (9)
  { id: "grey_turf_war", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "สงครามแย่งชิงเขตอิทธิพล", desc: "แก๊งคู่แข่งส่งคนมากดดันหน้าร้านและตัดเส้นทางส่งของ", cost: 7500, risk: 14, heat: 17 },
  { id: "grey_blackmail", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "โดนแบล็กเมลจากแฮกเกอร์สายมืด", desc: "แฮกเกอร์ขโมยคลิปและบัญชีลับไปขู่รีดไถเงินก้อนโต", cost: 7600, risk: 12, heat: 14 },
  { id: "grey_media_scandal", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "สื่อมวลชนขุดคุ้ยข่าวฉาว", desc: "นักข่าวเจาะเบื้องหลังธุรกิจและเตรียมปล่อยสกู๊ปเปิดโปง", cost: 7000, risk: 11, heat: 15 },
  { id: "grey_extort_supply", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "ซัพพลายเออร์ใต้ดินขึ้นราคาขูดรีด", desc: "แหล่งส่งของลับบีบขึ้นราคาหน้างาน ไม่มีทางเลือกอื่นในระยะสั้น", cost: 6200, risk: 9, heat: 10 },
  { id: "grey_client_default", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "ลูกค้ารายใหญ่เบี้ยวหนี้ก้อนโต", desc: "ลูกค้ารายใหญ่ชิ่งหนี้หลังรับสินค้าไปแล้ว ทำสภาพคล่องสะดุด", cost: 8000, risk: 10, heat: 11 },
  { id: "grey_secret_accident", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "อุบัติเหตุร้ายแรงในสถานที่ลับ", desc: "เกิดเหตุฉุกเฉินในจุดปฏิบัติการลับ ต้องรีบปิดข่าวและเยียวยา", cost: 8400, risk: 13, heat: 16 },
  { id: "grey_price_war", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "การแข่งขันตัดราคาจากแก๊งหน้าใหม่", desc: "หน้าใหม่ยอมขาดทุนตัดราคาแย่งลูกค้าจนตลาดปั่นป่วน", cost: 5800, risk: 9, heat: 12 },
  { id: "grey_logistics_collapse", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "เครือข่ายการขนส่งล่มสลาย", desc: "คนขับและจุดพักรถถูกกวาดล้างพร้อมกันทั้งสาย ต้องวางเส้นทางใหม่", cost: 7900, risk: 12, heat: 15 },
  { id: "grey_fake_brand", cat: "การปะทะ ตลาดมืด และความเสี่ยงปฏิบัติการ", title: "การแอบอ้างแบรนด์และสินค้าปลอม", desc: "มีคนทำสินค้าปลอมแอบอ้างชื่อร้านคุณจนลูกค้าเสียหายและร้องเรียน", cost: 6600, risk: 10, heat: 13 },
];

let activeBizEvent = null;

const BIZ_METHOD_EVENTS = {
  direct: {
    npcIdx: 0,
    tone: "good",
    speech: "เจ้าของกิจการเดิม · ถ้าพร้อมจ่ายเต็มจำนวน เราก็โอนสิทธิ์ให้ทันที!",
    title: "1. เจรจาซื้อกิจการตรง",
    desc: (biz, price) => "คุณกำลังเข้าซื้อ " + biz.name + " แบบโปร่งใส ใช้เงินสด " + num(price) + " ฿ เพื่อรับรายได้ +" + num(biz.income) + " ฿/วัน",
    sub: (biz, price) => "จ่าย " + num(price) + " ฿ · ใช้สิทธิ์เสี่ยงโชค 1 ครั้ง",
  },
  roulette: {
    npcIdx: 12,
    tone: "good",
    speech: "เจ้ามือโต๊ะเจรจา · กล้าเสี่ยงทายลด 50% ไหมล่ะ ถ้าพลาดริบมัดจำ 2,000 ฿ นะ!",
    title: "2. เสี่ยงทายรูเล็ตชิงดีล",
    desc: (biz, price) => "เดิมพันขอซื้อ " + biz.name + " ในราคาลด 50% (" + num(Math.round(price * 0.5)) + " ฿) หากพลาดจะเสียค่ามัดจำ 2,000 ฿",
    sub: (biz, price) => "ลุ้นจ่าย " + num(Math.round(price * 0.5)) + " ฿ (พลาดเสีย 2,000 ฿)",
  },
  spy: {
    npcIdx: 8,
    tone: "bad",
    speech: "สายลับวงใน · จ่าย 3,000 ฿ เดี๋ยวปล่อยข่าวป่วนให้ราคาตก 25%!",
    title: "3. ส่งสปาย / บ่อนทำลายคู่แข่ง",
    desc: (biz) => "ส่งสายเข้าไปปั่นป่วน " + biz.name + " เพื่อกดราคาซื้อลง 25% (ลดสูงสุด 45%) แต่ค่าธุรกิจมืดจะเพิ่ม +5%",
    sub: () => "จ่าย 3,000 ฿ · ลดราคา 25% · ธุรกิจมืด +5%",
  },
  bribe: {
    npcIdx: 10,
    tone: "bad",
    speech: "นายหน้าสีเทา · จ่ายค่าดำเนินการใต้โต๊ะแล้วเดินเรื่องให้เงียบๆ เลย!",
    title: "4. จ่ายส่วย / ดีลสีเทา",
    desc: (biz, price) => "ใช้เงินสีเทาเข้าซื้อ " + biz.name + " ในราคา " + num(Math.round(price * 0.75)) + " ฿ แลกกับค่าธุรกิจมืด +12%",
    sub: (biz, price) => "จ่าย " + num(Math.round(price * 0.75)) + " ฿ · ธุรกิจมืด +12%",
  },
  gov: {
    npcIdx: 1,
    tone: "good",
    speech: "เจ้าหน้าที่รัฐ · ใช้เส้นสายเร่งอนุมัติใบอนุญาต ปิดดีลได้ไวกว่าเดิม!",
    title: "5. ใช้ดีลรัฐบาล / จ้างเจ้าหน้าที่",
    desc: (biz, price) => "ใช้ความสัมพันธ์ภาครัฐ (ต้อง >= 10%) เข้าซื้อ " + biz.name + " ราคา " + num(Math.round(price * 0.8)) + " ฿ และช่วยลดธุรกิจมืด −8%",
    sub: (biz, price) => "จ่าย " + num(Math.round(price * 0.8)) + " ฿ · ธุรกิจมืด −8%",
  },
  body: {
    npcIdx: 7,
    tone: "bad",
    speech: "ผู้ทรงอิทธิพล · ยอมแลกด้วยเสน่ห์และความใกล้ชิด ดีลนี้ลดให้พิเศษเลย!",
    title: "6. เอาตัวเข้าแลกดีลพิเศษ",
    desc: (biz, price) => "ใช้เสน่ห์ (สวย >= 70) เข้าแลกเพื่อซื้อ " + biz.name + " ในราคา " + num(Math.round(price * 0.7)) + " ฿ (อดทน −20, ความเสี่ยง +8%)",
    sub: (biz, price) => "จ่าย " + num(Math.round(price * 0.7)) + " ฿ · อดทน −20 · เสี่ยง +8%",
  },
  blackmail: {
    npcIdx: 10,
    tone: "bad",
    speech: "มือมืด · มีหลักฐานมัดตัวเจ้าของเดิมแล้ว จะบีบให้ยอมขายราคาถูกเลยไหม?",
    title: "7. แบล็กเมล์บีบขายกิจการ",
    desc: (biz, price) => "ใช้ข้อมูลลับบีบเจ้าของ " + biz.name + " ให้ยอมขายในราคา " + num(Math.round(price * 0.55)) + " ฿ (ธุรกิจมืด +18%, เสี่ยง +12%)",
    sub: (biz, price) => "จ่าย " + num(Math.round(price * 0.55)) + " ฿ · ธุรกิจมืด +18% · เสี่ยง +12%",
  },
  takeover: {
    npcIdx: 10,
    tone: "bad",
    speech: "สายตำรวจระดับสูง · กวาดล้างเจ้าของเดิมแล้วยึดกิจการนี้เป็นของคุณทันที!",
    title: "8. ยึดกิจการขั้นเด็ดขาด",
    desc: (biz) => "ใช้แฟนตำรวจตีบวกสูงสุด (+8) เข้าฮุบ " + biz.name + " ทันที! ความเสี่ยงจะไม่ต่ำกว่า 90% แต่ไม่ถึง 99%",
    sub: () => "เสี่ยง 90–98% · ใช้สิทธิ์เสี่ยงโชค 1 ครั้ง",
  },
};

function previewAcquireBiz(bizId, method) {
  if (catchUp()) return render();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  const meta = BIZ_METHOD_EVENTS[method];
  if (!biz || !meta) return;
  activeBizEvent = { kind: "deal", bizId, method, biz, meta, npcIdx: meta.npcIdx };
  modal.close();
  $("pageView").hidden = true;
  render();
}

function hasGreyOrDarkPartner() {
  return (p.lovers || []).some((j) => {
    if (p.links?.[j]?.away) return false;
    const c = typeof career === "function" ? career(j) : null;
    return c && (c.track === "ธุรกิจสีเทา" || c.track === "ธุรกิจมืด");
  });
}

function maybeTriggerBizEvent(source, item = null) {
  if (p.done || p.ev === "jail") return false;
  const b = bizState();
  if (source === "bubble") {
    b.bubbleCount = (b.bubbleCount || 0) + 1;
    if (b.bubbleCount < 2) return false;
    if (rand(100) >= 60) return false;
  }
  const isPos = rand(100) < 45;
  if (isPos) {
    const ev = BIZ_POS_EVENTS[rand(BIZ_POS_EVENTS.length)];
    activeBizEvent = { kind: "pos", ev, npcIdx: rand(14), returnMap: source === "buy" };
    return true;
  }
  const track = item?.track || "";
  const preferGrey = track === "ธุรกิจสีเทา" || track === "ธุรกิจมืด" || b.heat >= 15 || p.risk >= 35;
  const useGrey = preferGrey ? rand(100) < 70 : rand(100) < 45;
  if (useGrey) {
    const ev = BIZ_GREY_CRISES[rand(BIZ_GREY_CRISES.length)];
    activeBizEvent = { kind: "grey", ev, npcIdx: rand(14), returnMap: source === "buy" };
  } else {
    const ev = BIZ_GEN_CRISES[rand(BIZ_GEN_CRISES.length)];
    activeBizEvent = { kind: "gen", ev, npcIdx: rand(14), returnMap: source === "buy" };
  }
  return true;
}

function drawBizSpecial() {
  if (!activeBizEvent) return false;
  const b = bizState();
  const { kind, ev, npcIdx } = activeBizEvent;
  const pop = $("eventPop");
  pop.hidden = false;
  pop.classList.toggle("lifeStage", true);
  pop.classList.toggle("purpleRoom", false);
  pop.querySelector(".episode").scrollTop = 0;
  $("resume").hidden = true;
  $("receipt").hidden = true;
  $("dmList").hidden = true;
  $("dmAnswer").hidden = true;
  $("seatInfo").hidden = true;
  $("later").hidden = true;
  for (const id of ["workBar", "dock", "fight"]) $(id).inert = true;
  pop.dataset.tone = kind === "pos" ? "good" : "bad";
  pop.style.backgroundImage = "";

  if (kind === "deal") {
    const price = bizPrice(ev ? ev : activeBizEvent.biz);
    const { biz, meta, method } = activeBizEvent;
    pop.dataset.tone = meta.tone;
    $("tag").textContent = meta.title + " · " + biz.name;
    html("bubble", npc(meta.npcIdx % 14) + esc(meta.speech));
    $("story").textContent = meta.desc(biz, price);
    if (typeof showCast === "function") showCast();
    html(
      "cards",
      [
        card(["", "ยืนยัน", meta.sub(biz, price)], 0, "resolveBizEvent", false),
        card(["", "ยกเลิก", "กลับไปหน้ารายละเอียดกิจการ"], 1, "resolveBizEvent", false),
      ].join(""),
    );
    return true;
  }

  const speechMap = {
    pos: "คนในวงการ · ช่วงนี้จังหวะดีมาก รีบคว้าโอกาสนี้เลย!",
    gen: "ผู้จัดการร้าน · เกิดปัญหาด่วนหน้างาน ต้องรีบตัดสินใจตอนนี้!",
    grey: "สายข่าววงใน · เรื่องใหญ่แล้ว รีบเลือกทางออกก่อนบานปลาย!",
  };
  $("tag").textContent = (kind === "pos" ? "อีเวนต์ธุรกิจ · " : kind === "gen" ? "วิกฤตธุรกิจ · " : "วิกฤตสีเทา · ") + ev.title;
  html("bubble", npc(npcIdx % 14) + esc(speechMap[kind]));
  $("story").textContent = ev.desc;
  if (typeof showCast === "function") showCast();

  let options = [];
  if (kind === "pos") {
    options = [
      [["รับเงินสดเข้ากระเป๋าทันที", "+" + num(ev.cash) + " ฿ · ความเสี่ยง " + ev.risk + "%"], false],
      [["ต่อยอดขยายความพร้อมธุรกิจ", "ความพร้อม +" + ev.progress + "% · คอนเนคชั่น +" + ev.contacts], false],
      [["เคลียร์ภาพลักษณ์และลดธุรกิจมืด", "+" + num(Math.round(ev.cash * 0.5)) + " ฿ · ธุรกิจมืด −" + Math.max(4, Math.abs(ev.heat)) + "%"], false],
    ];
  } else if (kind === "gen") {
    const canSmart = p.iq >= ev.reqIq && p.cash >= ev.smartCost;
    options = [
      [["จ่ายเงินแก้ไขด่วน", "−" + num(ev.cost) + " ฿ · จบปัญหาทันที"], p.cash < ev.cost],
      [["ใช้ความฉลาดแก้เกม", "ต้อง ฉลาด >= " + ev.reqIq + " · เสีย " + num(ev.smartCost) + " ฿"], !canSmart],
      [["ชะลอและแบกรับผลกระทบ", "ไม่เสียเงิน · ความพร้อม −10% · เสี่ยง +8%"], false],
    ];
  } else {
    const hasConn = (p.contacts || 0) >= 6 || hasGreyOrDarkPartner();
    const midCost = Math.round(ev.cost * 0.35);
    options = [
      [["ก. จ่ายเงินเคลียร์ปัญหา", "−" + num(ev.cost) + " ฿ · ธุรกิจมืด +0%"], p.cash < ev.cost],
      [["ข. ใช้คอนเนคชั่น / คู่สายสีเทา-มืด", "−" + num(midCost) + " ฿ · ธุรกิจมืด +4%"], !hasConn || p.cash < midCost],
      [["ค. ชนตรง / ตัดหางปล่อยวัด", "ไม่เสียเงิน · ธุรกิจมืด +" + ev.heat + "% · เสี่ยง +" + ev.risk + "%"], false],
    ];
  }

  html(
    "cards",
    options
      .map(([pair, disabled], i) => card(["", pair[0], pair[1]], i, "resolveBizEvent", disabled))
      .join(""),
  );
  return true;
}

function resolveBizEvent(i) {
  if (!activeBizEvent) return;
  const b = bizState();
  const { kind, ev, returnMap } = activeBizEvent;
  if (kind === "deal") {
    const { bizId, method } = activeBizEvent;
    activeBizEvent = null;
    for (const id of ["workBar", "dock", "fight"]) $(id).inert = false;
    if (i === 0) {
      acquireBiz(bizId, method);
    } else {
      render();
      bizDetail(bizId);
    }
    return;
  }
  if (kind === "pos") {
    if (i === 0) {
      p.cash += ev.cash;
      p.risk = clamp(p.risk + ev.risk);
      p.note = "อีเวนต์เชิงบวก: " + ev.title + " (+" + num(ev.cash) + " ฿)";
    } else if (i === 1) {
      b.progress = clamp((b.progress || 0) + ev.progress);
      p.contacts = (p.contacts || 0) + ev.contacts;
      p.note = "ต่อยอดธุรกิจ: " + ev.title + " (ความพร้อม +" + ev.progress + "%)";
    } else {
      const half = Math.round(ev.cash * 0.5);
      p.cash += half;
      b.heat = clamp(b.heat - Math.max(4, Math.abs(ev.heat)));
      p.note = "เคลียร์ภาพลักษณ์: " + ev.title + " (+" + num(half) + " ฿ · ลดธุรกิจมืด)";
    }
    sound("coin");
  } else if (kind === "gen") {
    if (i === 0) {
      p.cash = Math.max(0, p.cash - ev.cost);
      p.note = "จ่ายแก้ปัญหา " + ev.title + " (−" + num(ev.cost) + " ฿)";
    } else if (i === 1) {
      if (p.iq < ev.reqIq || p.cash < ev.smartCost) return;
      p.cash -= ev.smartCost;
      b.progress = clamp((b.progress || 0) + 5);
      p.note = "ใช้ความฉลาดแก้เกม " + ev.title + " (−" + num(ev.smartCost) + " ฿)";
    } else {
      b.progress = clamp((b.progress || 0) - 10);
      p.risk = clamp(p.risk + 8);
      p.note = "แบกรับผลกระทบ " + ev.title + " (ความพร้อม −10%, เสี่ยง +8%)";
    }
  } else {
    if (i === 0) {
      p.cash = Math.max(0, p.cash - ev.cost);
      p.note = "ก. จ่ายเงินเคลียร์ " + ev.title + " (−" + num(ev.cost) + " ฿)";
    } else if (i === 1) {
      const midCost = Math.round(ev.cost * 0.35);
      p.cash = Math.max(0, p.cash - midCost);
      b.heat = clamp(b.heat + 4);
      p.risk = clamp(p.risk + 3);
      p.note = "ข. เจรจาผ่านสายสีเทา " + ev.title + " (−" + num(midCost) + " ฿)";
    } else {
      b.heat = clamp(b.heat + ev.heat);
      p.risk = clamp(p.risk + ev.risk);
      p.note = "ค. ชนตรงในเหตุการณ์ " + ev.title + " (ธุรกิจมืด +" + ev.heat + "%, เสี่ยง +" + ev.risk + "%)";
    }
  }
  activeBizEvent = null;
  for (const id of ["workBar", "dock", "fight"]) $(id).inert = false;
  check();
  render();
  if (returnMap && !p.done && p.ev !== "jail") bizMap();
}
