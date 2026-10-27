/* =========================================================
   data.js — ข้อมูลทั้งหมดของเว็บอยู่ที่นี่ แก้ไฟล์นี้ไฟล์เดียวพอ
   ---------------------------------------------------------
   • ข้อความทุกอย่างพิมพ์ภาษาไทยได้เลย
   • path รูป/เพลง นับจากโฟลเดอร์ love-flix เช่น "images/memory-01.jpg"
   • ถ้าเว้น song ไว้เป็น "" เว็บจะไม่เล่นเพลงสำหรับการ์ดนั้น (ไม่ error)
   • ระวัง: ทุกบรรทัดในวงเล็บ { } ต้องคั่นด้วยลูกน้ำ , และข้อความต้องอยู่ใน " "
   ========================================================= */

const DATA = {
  // ชื่อเว็บ แสดงเป็นตัวแดงตอนอินโทร มุมซ้ายบน และชื่อแท็บเบราว์เซอร์
  siteName: "APINYAFLIX",

  // หัวข้อใหญ่ในหน้าเรียกดู
  pageTitle: "ขอบคุณนะที่น่ารักในทุกๆวัน ยิ้มเยอะๆนะ",

  // ข้อความใน popup ตอนกดปุ่ม "จัดการโปรไฟล์"
  manageProfilesMessage: "จัดการไม่ได้ เพราะทุกโปรไฟล์เป็นของผมคนเดียว ",

  // เสียงสั้นๆ ตอนกดเลือกโปรไฟล์ (ถ้าไม่มีไฟล์ เว็บจะข้ามไปเงียบๆ)
  introSound: "music/intro.mp3",

  // รายการแจ้งเตือนในกระดิ่ง (เพิ่ม/ลบได้ตามใจ)
  notifications: [
    "ตอนใหม่: วันนี้ผมชอบเธอมากกว่าเมื่อวาน",
    "อย่าลืมกินข้าวนะ ดื่มน้ำเยอะๆด้วย ",
    "แนะนำสำหรับคุณ: กอดผมหนึ่งที "
  ],

  // โปรไฟล์ในหน้า "เลือกผู้ชม" (ทุกอันคือเธอ)
  profiles: [
    {
      name: "คุณหญิงขี้งอน",                 // ชื่อใต้รูป และใช้แทน {profile} ในชื่อแถว
      image: "images/profiles/p1.jpg",      // รูปโปรไฟล์ (แนะนำจัตุรัส 400x400)
      greeting: "วันนี้ห้ามงอนนะ 💕"          // คำทักทายบนหน้าเรียกดูเมื่อเลือกโปรไฟล์นี้
    },
    { name: "เจ้าหญิงตื่นสาย", image: "images/profiles/p2.jpg", greeting: "ตื่นแล้วอย่าลืมดื่มน้ำด้วยนะ " },
    { name: "นักกินตัวจริง",   image: "images/profiles/p3.jpg", greeting: "หิวยัง เดี๋ยวพาไปกิน 🍜" },
    { name: "หน้าตอนเหวี่ยง",  image: "images/profiles/p4.jpg", greeting: "ขอบคุณนะ 🙏" },
    { name: "ซื่อบื้อ",       image: "images/profiles/p5.jpg", greeting: " ดีใจนะที่ได้คุยด้วย" }
  ],

  // หมวด = แถวการ์ดในหน้าเรียกดู (เรียงตามลำดับนี้)
  categories: [
    {
      // ชื่อแถว (ถ้าใส่ {profile} จะถูกแทนด้วยชื่อโปรไฟล์ที่เลือก)
      title: "กำลังมาแรง",
      items: [
        {
          title: "ยิ้มเยอะๆนะ",            // ชื่อเรื่อง (แสดงบนการ์ดและ popup)
          date: "08 ต.ค. 2003",                  // วันที่ของความทรงจำ
          location: "ที่ไหนก็ได้ที่มีเธอ",           // สถานที่
          cast: "เธอ",          // นักแสดงนำ
          // คำบรรยาย: เว้นบรรทัดว่างด้วย \n\n เพื่อขึ้นย่อหน้าใหม่
          description: "ยิ้มแบบนี้ทีไร ผมแพ้ทุกที จะงอนจะเหวี่ยงมาแค่ไหน เห็นยิ้มนี้ก็ลืมหมด\n\nขอให้ยิ้มแบบนี้ไปนานๆ นะ ผมจะเป็นคนทำให้เธอยิ้มเอง",
          // รูป: ใส่ได้หลายรูป ถ้ามีมากกว่า 1 รูปจะเป็นสไลด์โชว์อัตโนมัติ
          images: ["images/memory-04.jpg", "images/memory-02.jpg", "images/memory-23.jpg"],
          song: "music/song01.mp3",              // ไฟล์เพลง เช่น "music/song1.mp3" (เว้นว่าง = ไม่มีเพลง)
          songTitle: "เขียว เหลือง แดง (Get high) - PUN, THE TOYS", // ชื่อเพลงที่แสดง
          badge: "TOP 10",                       // ป้ายแดงขอบล่างการ์ด (เว้น "" = ไม่แสดง)
          titleColor: "#ffffff",                 // สีชื่อเรื่องบนการ์ด (รหัสสี)
          imagePosition: "center 25%"            // (ไม่บังคับ) จุดโฟกัสเวลาครอปรูปลงการ์ด เช่น "center top"
        },
        // ↓ การ์ดถัดไปใช้ฟิลด์แบบเดียวกันทั้งหมด
        {
          title: "แว่นชมพูคู่ใจ",
          date: "08 ต.ค. 2003",
          location: "ห้างแถวบ้าน",
          cast: "เธอ, แว่นชมพู",
          description: "วันนี้เหนื่อยไหมครูสองนิ้วนะคับ\n\nเราเป็นกำลังใจให้นะครูยิ้มเยอะๆนะคับ",
          images: ["images/memory-01.jpg", "images/memory-13.jpg"],
          song: "music/song02.mp3",
          songTitle: "คนที่ใช่ - TEDz",
          badge: "",
          titleColor: "#ffd1e3"
        },
        {
          title: "สาวมหาลัยคนสวย",
          date: "08 ต.ค. 2003",
          location: "มหาวิทยาลัย",
          cast: "เธอ",
          description: "ขอให้ได้งานที่ดีนะอย่าหักโหมมากเกินไปนะ\n\nเราเป็นกำลังใจให้นะครู ครูเก่งที่สุดเลย",
          images: ["images/memory-05.jpg", "images/memory-22.jpg"],
          imagePosition: "center 62%",
          song: "music/song03.mp3",
          songTitle: "เมื่อไหร่จะมี (มีใจให้กัน) - BLVCKHEART",
          badge: "ตอนใหม่",
          titleColor: "#ffffff"
        },
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "หน้ากระจก",
          cast: "เธอ (นางแบบ), กระจก",
          description: "ทุกชุดที่ใส่มาโชว์ ผมตอบว่าสวยหมดเพราะสวยจริง ไม่ได้ตอบส่งๆ นะ 5555",
          images: ["images/memory-10.jpg", "images/memory-06.jpg"],
          song: "music/song04.mp3",
          songTitle: "ศิโรราบ - BLVCKHEART",
          badge: "",
          titleColor: "#ffe08a"
        },
        {
          title: "เปียคู่คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "ห้องเธอ",
          cast: "เธอ, เปียซ้าย, เปียขวา",
          description: "เราอยากให้ครูมีความสุขนะ ดีใจนะที่คูยิ้ม",
          images: ["images/memory-24.jpg"],
          song: "music/song05.mp3",
          songTitle: "รักให้เธอรู้ (Cover กีตาร์โปร่ง)",
          badge: "TOP 10",
          titleColor: "#ffffff"
        }
      ]
    },
    {
      title: "ความน่ารักของครูคนสวย",
      items: [
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "คาเฟ่ในสวน",
          cast: "เธอ, ชาเย็นหนึ่งแก้ว",
          description: "สู้ๆนะครู เหนื่อยครูก็พักบ้างนะ เดินช้าอีกหน่อยมันไม่เป็นไรหรอกนะ",
          images: ["images/memory-11.jpg"],
          imagePosition: "center 72%",
          song: "music/song06.mp3",
          songTitle: "Skit - PUN",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "บนรถ",
          cast: "เธอ",
          description: "กินข้าวบ้างนะครู ตื่นมาดื่มน้ำเยอะๆด้วยนะ",
          images: ["images/memory-03.jpg"],
          song: "music/song07.mp3",
          songTitle: "ขอแค่นี้ (Forever n ever) - PUN",
          badge: "TOP 10",
          titleColor: "#ffffff"
        },
        {
          title: "แสงไฟยามค่ำ",
          date: "08 ต.ค. 2003",
          location: "ร้านอาหารร้านโปรด",
          cast: "เธอ",
          description: "ครูน่ารักนะขอบคุณที่บางทีก็ทำตัวน่ารักกับเรา\n\nเราขอให้ครูเจอคนที่ครูชอบและดีกับครูนะ เราเอาใจช่วย",
          images: ["images/memory-09.jpg", "images/memory-19.jpg"],
          song: "music/song08.mp3",
          songTitle: "ถ้าหากโลกนี้ไม่ใจดีกับเธอเดี๋ยวเราใจดีเองArmor",
          badge: "",
          titleColor: "#ffd1e3"
        },
        {
          title: "วันสบายๆของคุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "สวนหลังบ้าน",
          cast: "เธอ",
          description: "ขอบคุณนะที่ทำนั้นทำนี้ให้เรา เรามีความสุขนะ ขอบคุณจริงๆนะครู",
          images: ["images/memory-20.jpg"],
          song: "music/song09.mp3",
        songTitle: "LIMBO - KESHI",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "ร้านในห้าง",
          cast: "เธอ",
          description: "ไม่รู้จะให้กำลังใจยังไงแล้ว แต่พียังหวังดีกับครูตลอดนะอยากให้พีช่วยอะไรทักมาได้เลยนะคับครู",
          images: ["images/memory-17.jpg"],
          song: "music/song10.mp3",
          songTitle: "Time Flies - NONT TANONT ft. Jeff Satur",
          badge: "ห้ามพลาด",
          titleColor: "#ffffff"
        },
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "หน้าจอโทรศัพท์",
          cast: "เธอ",
          description: "ขอบคุณครูคนสวยยยยย\n\nคนอะไรน่ารักไม่มีหมด",
          images: ["images/memory-15.jpg", "images/memory-16.jpg"],
          song: "music/song11.mp3",
          songTitle: "พิง - NONT TANONT",
          badge: "",
          titleColor: "#ff6b81"
        }
      ]
    },
    {
      title: "คัดมาเพื่อ{profile}",
      items: [
        {
          title: "หน้างอนระดับตำนาน",
          date: "08 ต.ค. 2003",
          location: "ทุกที่",
          cast: "เธอ",
          description: "น่ารักจัง\n\nแต่เราขอให้ครูยิ้มแบบในรูปในทุกๆวันนะ ",
          images: ["images/memory-25.jpg"],
          song: "music/song12.mp3",
          songTitle: "Old Love - yuji, Putri Dahlia",
          badge: "TOP 10",
          titleColor: "#ffffff"
        },
        {
          title: "ตื่นนอนแล้วจ้า",
          date: "08 ต.ค. 2003",
          location: "บนเตียง",
          cast: "เจ้าหญิงตื่นสาย",
          description: "ตื่นมาก็ยังสวย สวยจริงๆสวยทุกวันไม่เคยไปทันงานเลย555",
          images: ["images/memory-07.jpg"],
          song: "music/song13.mp3",
          songTitle: "UNDERSTAND - keshi",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "ลุคผมดำของคุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "บ้าน",
          cast: "เธอ",
          description: "เรารู้สึกดีกับครูนะ ขอบคุณนะครู",
          images: ["images/memory-08.jpg"],
          song: "music/song14.mp3",
          songTitle: "garden - fujii kaze",
          badge: "",
          titleColor: "#ffe08a"
        },
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "ระหว่างทางไปกินข้าว",
          cast: "เธอ",
          description: "นี้คงเป็นสิ่งสุดท้ายที่เราจะได้ทำให้แล้ว เราขอให้ครูเจอที่สิ่งดีนะ",
          images: ["images/memory-12.jpg"],
          song: "music/song15.mp3",
          songTitle: "JVKE - this is what falling in love feels like",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "เซลฟี่กลางทาง",
          date: "08 ต.ค. 2003",
          location: "ระหว่างเดินเล่น",
          cast: "เธอ",
          description: "ขอให้ในทุกๆวันของครูคนสวยเป็นวันที่ดีนะ แต่ชีวิตก็ต้องมีปัญหาบ้าง ยิ้มบ้างนะเวลาที่เหนื่อยๆ สองนิ้วงับบบบ",
          images: ["images/memory-14.jpg"],
          song: "music/song16.mp3",
          songTitle: "ของขวัญ - Thetoys",
          badge: "ตอนใหม่",
          titleColor: "#ffffff"
        },
        {
          title: "คุณครูคนสวย",
          date: "08 ต.ค. 2003",
          location: "หน้าห้อง",
          cast: "เธอ",
          description: "ไม่รู้จะอวยพรอะไรแล้ว ขอบคุณนะครูคนสวย เดี๋ยววันเกิดครุเดี๋ยวพีกลับมาอวยพรนะคับครู",
          images: ["images/memory-21.jpg"],
          song: "music/song17.mp3",
          songTitle: "เธอคือความฝัน - พราว",
          badge: "",
          titleColor: "#ffd1e3"
        }
      ]
    }
  ]
};
