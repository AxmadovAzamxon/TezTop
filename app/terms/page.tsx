import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Foydalanish shartlari (Ommaviy oferta) | TEZTOP',
  description: 'TEZTOP platformasidan foydalanish shartlari va qoidalari. O\'zbekiston Respublikasi qonunchiligiga muvofiq tuzilgan.'
}

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold opacity-60 hover:opacity-100 mb-8 transition-opacity">
        <ArrowLeft className="w-4 h-4" />
        Bosh sahifaga qaytish
      </Link>
      
      <div className="card p-6 md:p-10">
        <h1 className="text-3xl font-bold mb-2 font-heading">Foydalanish Shartlari</h1>
        <p className="text-sm opacity-50 mb-8">(Ommaviy Oferta Shartnomasi)</p>
        
        <div className="prose prose-sm md:prose-base prose-purple max-w-none space-y-2">
          <p className="opacity-70 leading-relaxed font-semibold">
            Kuchga kirish sanasi: 1-Sentabr, 2026-yil | Oxirgi yangilanish: 1-Sentabr, 2026-yil
          </p>
          <p className="opacity-70 leading-relaxed text-sm italic mb-6">
            Hujjat O'zbekiston Respublikasining "Elektron tijorat to'g'risida"gi Qonuni (2015-yil, 11-mart, 613-son), 
            "Iste'molchilarning huquqlarini himoya qilish to'g'risida"gi Qonuni va "Shaxsiy ma'lumotlar to'g'risida"gi 
            Qonuni (2019-yil, 2-iyul, 547-son) talablariga muvofiq tuzilgan.
          </p>

          <p className="opacity-80 leading-relaxed mb-6">
            Ushbu hujjat <strong>"TEZTOP"</strong> elektron tijorat platformasining (keyingi o'rinlarda — "Platforma", "Biz", 
            "Kompaniya") Ommaviy Ofertasi hisoblanadi. Platforma saytidan foydalanish, ro'yxatdan o'tish yoki 
            xizmatlarimizdan foydalanish orqali Siz ("Foydalanuvchi") ushbu hujjatdagi barcha shartlarga 
            so'zsiz qo'shilasiz (aksept bildirasiz). Agar shartlarga rozi bo'lmasangiz, platformadan 
            foydalanishni to'xtatishingizni iltimos qilamiz.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Atamalar va Ta'riflar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>TEZTOP</strong> — xaridorlar va mustaqil sotuvchilarni bog'lovchi, sun'iy intellekt (AI) yordamida eng yaxshi narx va sifatli mahsulotlarni topishga ko'maklashuvchi elektron tijorat bozori (marketplace) platformasi.</li>
            <li><strong>Foydalanuvchi</strong> — platformadan foydalanadigan jismoniy shaxs (xaridor yoki sotuvchi).</li>
            <li><strong>Sotuvchi</strong> — platformada do'kon ochib, mahsulot yoki xizmatlarini taklif qiluvchi yakka tartibdagi tadbirkor yoki yuridik shaxs.</li>
            <li><strong>Xaridor</strong> — platformadan mahsulot yoki xizmat tanlayotgan foydalanuvchi.</li>
            <li><strong>Obuna</strong> — platformaning kengaytirilgan funksiyalaridan foydalanish huquqini beruvchi pulli tarif (Premium yoki Pro).</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Platformaning Tabiati va Xizmatlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>TEZTOP faqat vositachilik (axborot) xizmatini ko'rsatadi. Platforma sotuvchilar va xaridorlar o'rtasidagi munosabatda ishtirokchi bo'lmaydi; savdo shartnomasi bevosita Xaridor va Sotuvchi o'rtasida tuziladi.</li>
            <li>Platforma sotuvchilar tomonidan joylashtirilgan mahsulotlar sifati, xavfsizligi, qonuniyligiga kafolat bermaydi, ammo har qanday qonun buzilishini aniqlash va oldini olish uchun barcha zarur choralarni ko'radi.</li>
            <li>Xizmatlar "Freemium" modeli asosida: asosiy xizmatlar bepul, kengaytirilgan funksiyalar (Pro va Premium obunalar) pullik taqdim etiladi.</li>
            <li>Platforma AI tavsiyalari, narx tahlili va analitika xizmatlarini taqdim etadi. Ushbu tavsiyalar ma'lumot maqsadida bo'lib, Platforma ular asosida qabul qilingan qarorlar natijasi uchun javob bermaydi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Ro'yxatdan O'tish va Akkaunt</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Yosh talabi:</strong> Platformadan mustaqil foydalanish faqat muomala layoqatiga ega (18 yoshdan katta) shaxslar uchun ruxsat etiladi. O'zbekiston Respublikasi Fuqarolik Kodeksining 22-moddasi talablari inobatga olingan. 18 yoshdan kichik shaxslar faqat ota-ona yoki qonuniy vakil nazorati ostida foydalanishlari mumkin.</li>
            <li><strong>To'g'ri ma'lumotlar:</strong> Ro'yxatdan o'tishda taqdim etiladigan barcha ma'lumotlar (F.I.Sh., elektron pochta, telefon raqami) haqiqiy va to'g'ri bo'lishi shart. Noto'g'ri ma'lumot kiritish akkaunt bloklanishiga olib kelishi mumkin.</li>
            <li><strong>Soxta akkaunt:</strong> Boshqa shaxs nomi yoki tashkilot nomidan soxta akkaunt ochish qat'iyan taqiqlanadi va qonuniy javobgarlikka sabab bo'lishi mumkin.</li>
            <li><strong>Xavfsizlik majburiyati:</strong> Foydalanuvchi login ma'lumotlarini sir saqlashi shart. Akkauntdan ruxsatsiz foydalanish aniqlansa, darhol Platforma ma'muriga xabar berish lozim. Foydalanuvchi e'tiborsizligi natijasida yuzaga kelgan zarar uchun Platforma javobgar emas.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Foydalanuvchining Huquqlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Platformaning barcha bepul funksiyalaridan foydalanish.</li>
            <li>Sotuvchilar va mahsulotlar haqida shikoyat yoki murojaat yuborish.</li>
            <li>Shaxsiy ma'lumotlarini ko'rish, tahrirlash va o'chirish (Maxfiylik Siyosatiga muvofiq).</li>
            <li>Platforma siyosatlari haqida shikoyat yoki taklif yuborish.</li>
            <li>Iste'molchilarning huquqlarini himoya qilish to'g'risidagi qonun asosida kelib chiqadigan barcha huquqlardan foydalanish.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Foydalanuvchining Majburiyatlari va Taqiqlangan Harakatlar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Platformada noqonuniy (taqiqlangan) mahsulot, xizmat yoki kontent joylashtirish qat'iyan man etiladi.</li>
            <li>Platformaning AI tizimlarini, qidiruv algoritmlarini yoki reytinglarni manipulyatsiya qilish taqiqlanadi.</li>
            <li>Boshqa foydalanuvchilarga spam yuborish, ta'qib qilish, haqorat yoki tahdid qilish taqiqlanadi.</li>
            <li>Platformadan avtomatlashtirilgan skript, bot yoki krecher orqali ruxsatsiz foydalanish taqiqlanadi.</li>
            <li>Platforma ma'lumotlarini ruxsatsiz ko'chirish (scraping) yoki tijorat maqsadida ishlatish taqiqlanadi.</li>
            <li>Platformaning texnik himoyasini chetlab o'tish yoki buzishga urinish taqiqlanadi va Jinoyat Kodeksining tegishli moddalari bo'yicha javobgarlikka tortilishi mumkin.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">6. Sotuvchilar uchun Maxsus Shartlar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Qonuniy faoliyat:</strong> Sotuvchi O'zbekiston Respublikasi qonunchiligiga muvofiq faoliyat yuritishi shart (tegishli litsenziya, soliq ro'yxati va boshq.).</li>
            <li><strong>Mahsulot talablari:</strong> Joylashtirilgan mahsulotlar O'zbekiston Respublikasida muomalaga ruxsat etilgan va sertifikatlangan bo'lishi lozim. Taqiqlangan tovarlar ro'yxati: noqonuniy dori vositalari, giyohvandlik moddalari, qurol-yarog', kontrafakt (noto'g'ri brendlangan) mahsulotlar, pornografik kontent va O'z.R. qonunlariga zid boshqa tovarlar.</li>
            <li><strong>Narx va tavsif to'g'riligi:</strong> Mahsulot narxi, xarakteristikasi va rasmlari haqiqiy bo'lishi shart. Aldamchi reklama O'z.R. "Reklama to'g'risida"gi qonuniga zid hisoblanadi.</li>
            <li><strong>Xaridor huquqlari:</strong> Sotuvchi xaridorga O'z.R. "Iste'molchilarning huquqlarini himoya qilish to'g'risida"gi qonun talablariga muvofiq kafolat va qaytarish huquqini ta'minlashi shart.</li>
            <li><strong>Javobgarlik:</strong> Sotuvchi mahsulot sifati, yetkazib berish va xaridor bilan munosabatlar uchun to'liq javobgar. Platforma vositachi sifatida yuzaga keladigan nizolarda yordam beradi, lekin javobgarlik olmaydi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">7. Obuna va To'lov Shartlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Obuna to'lovlari Platforma belgilagan tariflar asosida amalga oshiriladi. Joriy narxlar Platforma sahifasida ko'rsatilgan.</li>
            <li>To'lovlar Click, Payme yoki bank o'tkazmasi orqali amalga oshiriladi. To'lov amalga oshirilgandan so'ng 1-24 soat ichida obuna faollashtiriladi.</li>
            <li><strong>Qaytarish siyosati:</strong> Obuna to'lovlari, agar xizmat undan foydalanilmagan bo'lsa ham, 3 kun ichida qaytarilishi mumkin. Murojaat uchun: ahmadovazamhon2106@gmail.com. 3 kundan so'ng to'lovlar qaytarilmaydi.</li>
            <li>Tariflar o'zgarishi haqida Platforma foydalanuvchilarga kamida 15 kun oldin xabar beradi.</li>
            <li>Platforma tizim xatosi yoki texnik nosozlik natijasida to'lov undirilsa, to'liq qaytarishni ta'minlaydi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">8. Kontent va Intellektual Mulk</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Platformaning barcha dasturiy ta'minoti, dizayn, logotip, matn, AI algoritmlari va interfeysi TEZTOP intellektual mulki hisoblanadi va O'z.R. "Mualliflik huquqi va turdosh huquqlar to'g'risida"gi qonun bilan himoyalangan.</li>
            <li>Foydalanuvchilar platformada joylashtiradigan kontent (rasm, tavsif, sharh va h.k.) uchun to'liq javobgar. Foydalanuvchi ushbu kontentni joylashtirish huquqiga ega ekanligiga kafolat beradi.</li>
            <li>Platforma foydalanuvchi kontentidan xizmat ko'rsatish (masalan, qidiruv, tavsiyalar) uchun foydalanish huquqini egallaydi.</li>
            <li>Platforma materiallaridan Kompaniyaning yozma ruxsatisiz tijorat maqsadida foydalanish, nusxa ko'chirish yoki tarqatish taqiqlanadi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">9. Javobgarlikni Cheklash</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Platforma "boricha" (as-is) tamoyilida ishlaydi. Kompaniya serverlardagi texnik uzilishlar, uchinchi tomon xizmatlari (to'lov tizimlari, SMS provayderlar) xatoliklari yoki kiber-hujumlar natijasida yuzaga keladigan bilvosita zararlar uchun javobgarlikni o'z zimmasiga olmaydi.</li>
            <li>Kompaniya Sotuvchi va Xaridor o'rtasidagi savdo munosabatlaridan, mahsulot sifati yoki yetkazib berishdan kelib chiqadigan da'volar uchun javobgar emas.</li>
            <li>Qonun majburiy qilgan hollarda (masalan, iste'molchilar huquqini himoya qilish sohasida) ushbu cheklov tatbiq etilmaydi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">10. Platforma Muddatsizligi va Akkauntni Bloklash</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Platforma ushbu shartlarni buzgan foydalanuvchining akkauntini ogohlantirishsiz bloklash yoki o'chirish huquqini o'zida saqlab qoladi.</li>
            <li>Foydalanuvchi o'z akkauntini istalgan vaqt o'chirishi mumkin. Akkaunt o'chirilgandan so'ng shaxsiy ma'lumotlar Maxfiylik Siyosatida belgilangan tartibda o'chiriladi.</li>
            <li>Platforma texnik sabablarga ko'ra xizmat ko'rsatishni vaqtincha to'xtatish yoki o'zgartirish huquqini saqlab qoladi. Bu haqda foydalanuvchilarga oldindan xabar beriladi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">11. Nizolarni Hal Qilish</h2>
          <p className="opacity-80 leading-relaxed mb-4">
            Ushbu Shartnomadan kelib chiqadigan barcha nizolar avvalo muzokaralar yo'li bilan hal qilinadi. 
            Muzokaralar natija bermagan taqdirda nizolar O'zbekiston Respublikasining tegishli sudlarida 
            hal qilinadi. Ushbu Shartnomaga O'zbekiston Respublikasi qonunlari tatbiq etiladi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">12. Shartlarning O'zgartirilishi</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Platforma ushbu Foydalanish Shartlariga o'zgartirishlar kiritish huquqini saqlab qoladi. 
            Muhim o'zgarishlar haqida foydalanuvchilarga kamida 15 kun oldin elektron pochta 
            yoki platforma orqali xabar beriladi. O'zgartirishlar e'lon qilinganidan keyin 
            platformadan foydalanishni davom ettirish yangi shartlarni qabul qilish deb hisoblanadi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">13. Aloqa Ma'lumotlari</h2>
          <div className="opacity-80 leading-relaxed space-y-1 mb-6">
            <p>Ushbu Foydalanish Shartlari bo'yicha savollar yoki shikoyatlar uchun:</p>
            <p><strong>Elektron pochta:</strong> ahmadovazamhon2106@gmail.com</p>
            <p><strong>Platforma:</strong> TEZTOP Qo'llab-quvvatlash chat (Shaxsiy kabinet orqali)</p>
            <p className="text-sm italic mt-3 opacity-70">
              Arizalarga ish kunlari 1-5 kun ichida javob beriladi.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-gray-200 text-xs opacity-50 space-y-1">
            <p>Hujjat asosi: O'zbekiston Respublikasi "Elektron tijorat to'g'risida"gi Qonun (613-son), 
              "Iste'molchilarning huquqlarini himoya qilish to'g'risida"gi Qonun, 
              "Shaxsiy ma'lumotlar to'g'risida"gi Qonun (547-son).</p>
            <p>© 2026 TEZTOP. Barcha huquqlar himoyalangan.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
