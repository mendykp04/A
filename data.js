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
  siteName: "AAสายฝอ",

  // หัวข้อใหญ่ในหน้าเรียกดู
  pageTitle: "ขอบคุณนะเอ่ยเอ๊ย ยิ้มบ่อยๆนะถ้าได้ดูสิ่งนี้แล้วก็ยิ้มให้ผมด้วยนะ ",

  // ข้อความใน popup ตอนกดปุ่ม "จัดการโปรไฟล์"
  manageProfilesMessage: "จัดการไม่ได้ เพราะทุกโปรไฟล์เป็นของเอ่ยเอ๊ยคนเดียว ",

  // เสียงสั้นๆ ตอนกดเลือกโปรไฟล์ (ถ้าไม่มีไฟล์ เว็บจะข้ามไปเงียบๆ)
  introSound: "music/intro.mp3",

  // รายการแจ้งเตือนในกระดิ่ง (เพิ่ม/ลบได้ตามใจ)
  notifications: [
    "ตอนใหม่: ไม่รู้ว่าเธอจะเข้ามาอ่านไหมนะ แต่ก็อยากให้เธอได้อ่านนะ",
    "อย่าลืมกินข้าวนะ ดื่มน้ำเยอะๆด้วย ",
    "แนะนำสำหรับคุณ: ยิ้มให้ผมหน่อยได้ไหมเอ๊ย "
  ],

  // โปรไฟล์ในหน้า "เลือกผู้ชม" (ทุกอันคือเธอ)
  profiles: [
    {
      name: "คุณหญิงเอ๊ย",                 // ชื่อใต้รูป และใช้แทน {profile} ในชื่อแถว
      image: "images/profiles/cover-1.jpg",      // รูปโปรไฟล์ (แนะนำจัตุรัส 400x400)
      greeting: "วันนี้เอ่ยเอ๊ยยิ้มหรือยังคับ ตั้งใจฟังกีต้าร์ผมด้วยนะพยายามดีดทุกเพลงที่ยังพอเล่นไหว "          // คำทักทายบนหน้าเรียกดูเมื่อเลือกโปรไฟล์นี้
    },
    { name: "เอ่ยเอ๊ย", image: "images/profiles/cover-2.jpg", greeting: "ตื่นแล้วอย่าลืมดื่มน้ำด้วยนะ " },
    { name: "ชนิดา จันทร์อ้น",   image: "images/profiles/cover-3.jpg", greeting: "หิวยัง เดี๋ยวพาไปกิน 🍜" },
    { name: "ซื่อบื้อ",  image: "images/profiles/cover-4.jpg", greeting: "ขอบคุณนะ 🙏" },
    { name: "จัดง่าว",       image: "images/profiles/cover-5.jpg", greeting: " ดีใจนะที่ได้เจอเธอ" }
  ],

  // หมวด = แถวการ์ดในหน้าเรียกดู (เรียงตามลำดับนี้)
  categories: [
    {
      // ชื่อแถว (ถ้าใส่ {profile} จะถูกแทนด้วยชื่อโปรไฟล์ที่เลือก)
      title: "กำลังมาแรง",
      items: [
        {
          title: "ยิ้มเยอะๆนะเอ่ยเอ๊ย",            // ชื่อเรื่อง (แสดงบนการ์ดและ popup)
          date: "12 ส.ค. 2023",                  // วันที่ของความทรงจำ
          location: "เอ่ยเอ๊ย",           // สถานที่
          cast: "เธอ",          // นักแสดงนำ
          // คำบรรยาย: เว้นบรรทัดว่างด้วย \n\n เพื่อขึ้นย่อหน้าใหม่
          description: "ยิ้มแบบนี้ทีไร ผมแพ้ทุกที จะงอนจะเหวี่ยงมาแค่ไหน เห็นยิ้มนี้ก็ลืมหมด\n\nขอให้ยิ้มแบบนี้ไปนานๆ นะ ผมจะเป็นคนทำให้เธอยิ้มเอง",
          // รูป: ใส่ได้หลายรูป ถ้ามีมากกว่า 1 รูปจะเป็นสไลด์โชว์อัตโนมัติ
          images: ["images/memory-08.jpg"],
          song: "music/song01.mp3?v=2",              // ไฟล์เพลง เช่น "music/song1.mp3" (เว้นว่าง = ไม่มีเพลง)
          songTitle: "รักแรกพบ -  Cover จากไอ้พี", // ชื่อเพลงที่แสดง
          badge: "TOP 10",                       // ป้ายแดงขอบล่างการ์ด (เว้น "" = ไม่แสดง)
          titleColor: "#ffffff",                 // สีชื่อเรื่องบนการ์ด (รหัสสี)
          imagePosition: "center center"         // (ไม่บังคับ) จุดโฟกัสเวลาครอปรูปลงการ์ด เช่น "center top"
        },
        // ↓ การ์ดถัดไปใช้ฟิลด์แบบเดียวกันทั้งหมด
        {
          title: "น่ารักนะตอนเด็กถึงโตมาจะน้อยลงไปบ้าง",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "วันนี้เหนื่อยไหมครูสองนิ้วนะคับ\n\nเราเป็นกำลังใจให้นะครูยิ้มเยอะๆนะคับ",
          images: ["images/memory-10.jpg"],
          song: "music/song03.mp3?v=2",
          songTitle: "รักแรกพบ Cover จากไอ้พี",
          badge: "",
          titleColor: "#ffd1e3"
        },
        {
          title: "ซื่อยื้อแต่เด็กเลย",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ขอให้ได้งานที่ดีนะอย่าหักโหมมากเกินไปนะ\n\nเราเป็นกำลังใจให้นะครู ครูเก่งที่สุดเลย",
          images: ["images/memory-11.jpg"],
          song: "music/song02.mp3?v=2",
          songTitle: "Limbo - keshi Cover จากไอ้พี",
          badge: "ตอนใหม่",
          titleColor: "#ffffff"
        },
        {
          title: "เอ๊ยน่าจะมาเจอผมตอนเด็กนะ",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ทุกชุดที่ใส่มาโชว์ ผมตอบว่าสวยหมดเพราะสวยจริง ไม่ได้ตอบส่งๆ นะ 5555",
          images: ["images/memory-12.jpg"],
          song: "music/song04.mp3?v=2",
          songTitle: "Nothing's Gonna Change My Love For You - GCover จากไอ้พี",
          badge: "",
          titleColor: "#ffe08a"
        },
        {
          title: "คนบ้าอะไรสวยชิปหาย",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "เราอยากให้ครูมีความสุขนะ ดีใจนะที่คูยิ้ม",
          images: ["images/memory-03.jpg"],
          song: "music/song05.mp3?v=2",
          songTitle: "เมื่อไหร่จะมี (มีใจให้กัน) Cover จากไอ้พี",
          badge: "TOP 10",
          titleColor: "#ffffff"
        }
      ]
    },
    {
      title: "ความน่ารักของเอ่ยเอ๊ย",
      items: [
        {
          title: "เอ่ยเอ๊ยคนสวย",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "สู้ๆนะครู เหนื่อยครูก็พักบ้างนะ เดินช้าอีกหน่อยมันไม่เป็นไรหรอกนะ",
          images: ["images/memory-06.jpg"],
          song: "music/song06.mp3?v=2",
          songTitle: "Wish - Cover จากไอ้พี",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "สมัยเรียนมอปลายน่ารักฟินๆ",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "กินข้าวบ้างนะครู ตื่นมาดื่มน้ำเยอะๆด้วยนะ",
          images: ["images/memory-14.jpg"],
          song: "music/song07.mp3?v=2",
          songTitle: "Open Arms - Cover จากไอ้พี",
          badge: "TOP 10",
          titleColor: "#ffffff"
        },
        {
          title: "ปี1อย่างติ๋ม",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ครูน่ารักนะขอบคุณที่บางทีก็ทำตัวน่ารักกับเรา\n\nเราขอให้ครูเจอคนที่ครูชอบและดีกับครูนะ เราเอาใจช่วย",
          images: ["images/memory-01.jpg"],
          song: "music/song08.mp3?v=2",
          songTitle: "Here With Me - Cover จากไอ้พี",
          badge: "",
          titleColor: "#ffd1e3"
        },
        {
          title: "อันนี้โตแล้วแอบโป๊นะจ้ะ",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ขอบคุณนะที่ทำนั้นทำนี้ให้เรา เรามีความสุขนะ ขอบคุณจริงๆนะครู",
          images: ["images/memory-09.jpg"],
          song: "music/song09.mp3?v=2",
        songTitle: "Love - Cover จากไอ้พี",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "จะฆ่ากันรึ",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ไม่รู้จะให้กำลังใจยังไงแล้ว แต่พียังหวังดีกับครูตลอดนะอยากให้พีช่วยอะไรทักมาได้เลยนะคับครู",
          images: ["images/memory-02.jpg"],
          song: "music/song10.mp3?v=2",
          songTitle: "คำถาม - Cover จากไอ้พี",
          badge: "ห้ามพลาด",
          titleColor: "#ffffff"
        },
        {
          title: "น่ารักแบบน้ำลายเต็มตัวผม",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ขอบคุณครูคนสวยยยยย\n\nคนอะไรน่ารักไม่มีหมด",
          images: ["images/memory-15.jpg"],
          song: "music/song11.mp3?v=2",
          songTitle: "Staying - Lizzy McAlpine ",
          badge: "",
          titleColor: "#ff6b81"
        }
      ]
    },
    {
      title: "คัดมาเพื่อบอกความในใจ",
      items: [
        {
          title: "miss aoie",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "เห็นข้อวามนี้แล้วอยากจะบ้า ผมคิดถึงเอ่ยเอ๊ย ผมขอโทษ\n\nผมยังอยากให้เอ่ยเอ๊ยยิ้มเหมือนเดิมนะ แล้วจำไว้ไ้ด้เลยผมจะไม่ได้ให้แค่พิชช่าและบ้านผมให้ได้ทั้งบ้าน ถ้าวันไหนที่เอ่ยเอ๊ยต้องการหรือลำบาก ไม่ได้พูดเอาเท่นะ ผมพูดจริงๆ",
          images: ["images/memory-13.jpg"],
          song: "music/song12.mp3?v=2",
          songTitle: "คำบางคำ 242",
          badge: "TOP 10",
          titleColor: "#ffffff"
        },
        {
          title: "สวัสดีปีใหม่นะเอ่ยเอ๊ย",
          date: "12 ส.ค. 20233",
          location: "เอ่ยเอ๊ย",
          cast: "เจ้าหญิงเอ่ยเอ๊ย,ผม",
          description: "ตื่นมาก็ยังสวย สวยจริงๆสวยทุกวันไม่เคยไปทันงานเลย555",
          images: ["images/memory-04.jpg"],
          song: "music/song13.mp3?v=2",
          songTitle: "Yours - Justin Vasquez ",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "สวยตั้งแต่วันแรกจนวันสุดท้าย",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ,ผม",
          description: "เรารู้สึกดีกับครูนะ ขอบคุณนะครู",
          images: ["images/memory-07.jpg"],
          song: "music/song14.mp3?v=2",
          songTitle: "ชีวิตคืออะไร - Thetoys",
          badge: "",
          titleColor: "#ffe08a"
        },
        {
          title: "เค้กจากไอ้อ้วน",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "นี้คงเป็นสิ่งสุดท้ายที่เราจะได้ทำให้แล้ว เราขอให้ครูเจอที่สิ่งดีนะ",
          images: ["images/memory-05.jpg"],
          song: "music/song15.mp3?v=2",
          songTitle: "ชีวิตฉันไม่เคยพิเศษ - thetoys",
          badge: "",
          titleColor: "#ffffff"
        },
        {
          title: "ผมรักเอ่ยเอ๊ย",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ขอให้ในทุกๆวันของครูคนสวยเป็นวันที่ดีนะ แต่ชีวิตก็ต้องมีปัญหาบ้าง ยิ้มบ้างนะเวลาที่เหนื่อยๆ สองนิ้วงับบบบ",
          images: ["images/memory-10.jpg"],
          song: "music/song16.mp3?v=2",
          songTitle: "รักแรกพบ - Cover จากไอ้พี",
          badge: "ตอนใหม่",
          titleColor: "#ffffff"
        },
        {
          title: "ผมอยากมอบทุกอย่างให้เอ่ยเอ๊ย",
          date: "12 ส.ค. 2023",
          location: "เอ่ยเอ๊ย",
          cast: "เธอ",
          description: "ไม่รู้จะอวยพรอะไรแล้ว ขอบคุณนะครูคนสวย เดี๋ยววันเกิดครุเดี๋ยวพีกลับมาอวยพรนะคับครู",
          images: ["images/memory-11.jpg"],
          song: "music/song17.mp3?v=2",
          songTitle: "รักแรกพบ Cover จากไอ้พี",
          badge: "",
          titleColor: "#ffd1e3"
        }
      ]
    }
  ]
};
