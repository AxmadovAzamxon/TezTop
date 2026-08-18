import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Foydalanish shartlari (Ommaviy oferta) | TEZTOP',
  description: 'TEZTOP platformasidan foydalanish shartlari va qoidalari'
}

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold opacity-60 hover:opacity-100 mb-8 transition-opacity">
        <ArrowLeft className="w-4 h-4" />
        Bosh sahifaga qaytish
      </Link>
      
      <div className="card p-6 md:p-10">
        <h1 className="text-3xl font-bold mb-8 font-heading">Foydalanish Shartlari (Ommaviy Oferta)</h1>
        
        <div className="prose prose-sm md:prose-base prose-purple max-w-none">
          <p className="opacity-80 leading-relaxed mb-6 font-semibold">
            Kuchga kirish sanasi: 18-Avqust, 2026-yil
          </p>

          <p className="opacity-80 leading-relaxed mb-6">
            Ushbu hujjat "TEZTOP" platformasining (keyingi o'rinlarda "Kompaniya" yoki "Platforma") Ommaviy Ofertasi (Foydalanish Shartlari) hisoblanadi. Saytdan foydalanish, ro'yxatdan o'tish yoki xizmatlarimizdan foydalanish orqali Siz ushbu hujjatdagi barcha shartlarga so'zsiz rozi ekanligingizni (aksept) bildirasiz. Agar shartlarga rozi bo'lmasangiz, platformadan foydalanishni to'xtatishingizni so'raymiz.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Umumiy qoidalar va Xizmatlar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>TEZTOP</strong> - bu xaridorlar va mustaqil sotuvchilarni bog'lovchi, sun'iy intellekt (AI) orqali maqbul narx va sifatni topishga yordam beruvchi innovatsion bozor (marketplace) platformasi.</li>
            <li>Kompaniya faqat axborot vositachisi vazifasini bajaradi va sotuvchilar tomonidan joylashtirilgan mahsulotlarning sifati, yaroqliligi yoki xavfsizligi uchun bevosita javobgar emas. Savdo munosabatlari to'g'ridan-to'g'ri Xaridor va Sotuvchi o'rtasida amalga oshiriladi.</li>
            <li>Platformadagi xizmatlar "Freemium" (asosiy bepul va qo'shimcha pullik - "Pro" va "Premium") modellar asosida taqdim etiladi. Obuna shartlari har bir paket tariflarida aniq belgilangan.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Foydalanuvchilarning huquq va majburiyatlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Haqqoniylik:</strong> Foydalanuvchi platformada faqat ishonchli va to'g'ri ma'lumotlarni taqdim etishi shart. Boshqa shaxs nomidan soxta akkaunt ochish qat'iyan man etiladi.</li>
            <li><strong>Yosh chegarasi:</strong> Platformadan mustaqil ravishda faqatgina O'zbekiston Respublikasi qonunchiligiga muvofiq muomala layoqatiga ega bo'lgan (18 yoshga to'lgan) shaxslar foydalanishi mumkin. Voyaga yetmaganlar xizmatlardan faqat ota-ona yoki vasiy nazorati ostida foydalanishi mumkin.</li>
            <li><strong>Akkaunt xavfsizligi:</strong> Foydalanuvchi o'z login va parolini sir saqlashi shart. Akkauntdan uchinchi shaxslarning ruxsatsiz foydalanishi natijasida kelib chiqqan zararlar uchun Kompaniya javobgar emas.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Sotuvchilar (Do'konlar) uchun maxsus shartlar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Sotuvchi platformada sotishi qonunan taqiqlangan (noqonuniy dori vositalari, qurol-yarog', kontrafakt va h.k.) mahsulotlarni joylashtirmaslik majburiyatini oladi.</li>
            <li>Sotuvchi narxlar va mahsulot xarakteristikalarini haqiqiy va aniq ko'rsatishi shart. Sun'iy intellekt (AI) algoritmlarini aldash yoki asossiz reytinglarni ko'tarishga urinishlar aniqlansa, do'kon ogohlantirishsiz bloklanishi mumkin.</li>
            <li>Pro tarifidagi xizmatlar (AI Business Assistant, Price Intelligence, Analytics) ko'rsatkichlari tavsiyaviy xarakterga ega bo'lib, ular asosida qabul qilingan biznes qarorlar xavfi Sotuvchining o'zida qoladi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Obuna va To'lov shartlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Premium (Xaridor) va Pro (Sotuvchi) obunalari uchun to'lovlar oylik asosda avtomatik yechilmaydi, foydalanuvchi obunani o'z xohishiga ko'ra uzaytiradi (bu funksiya to'lov tizimlari to'liq integratsiya qilingandan so'ng kuchga kiradi).</li>
            <li>Tariflar o'zgarishi haqida Kompaniya kamida 15 kun oldin platforma orqali xabar beradi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Intellektual mulk va mualliflik huquqi</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Platformaning barcha dasturiy ta'minoti, dizayni, matnlari, logotiplari va sun'iy intellekt algoritmlari TEZTOP kompaniyasining intellektual mulki hisoblanadi. Ulardan Kompaniyaning yozma ruxsatisiz nusxa ko'chirish, tarqatish yoki tijorat maqsadida foydalanish qat'iyan taqiqlanadi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">6. Nizolarni hal qilish va javobgarlikni cheklash</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Platforma "boricha" (as is) tamoyili asosida ishlaydi. Kompaniya serverlardagi texnik uzilishlar yoki kiber-hujumlar natijasida yuzaga keladigan bilvosita zararlar (tijorat foydasini yo'qotish) uchun javobgarlikni o'z zimmasiga olmaydi. Barcha kelishmovchiliklar muzokaralar yo'li bilan, iloji bo'lmaganda esa O'zbekiston Respublikasi sudlarida hal qilinadi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">7. Aloqa uchun</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Mazkur Foydalanish Shartlari bo'yicha savollar bo'lsa bizga yozing: <strong>ahmadovazamhon2106@gmail.com</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
