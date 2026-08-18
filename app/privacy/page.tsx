import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Maxfiylik siyosati | TEZTOP',
  description: 'TEZTOP platformasining maxfiylik siyosati va shaxsiy ma\'lumotlarni himoya qilish qoidalari'
}

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold opacity-60 hover:opacity-100 mb-8 transition-opacity">
        <ArrowLeft className="w-4 h-4" />
        Bosh sahifaga qaytish
      </Link>
      
      <div className="card p-6 md:p-10">
        <h1 className="text-3xl font-bold mb-8 font-heading">Maxfiylik Siyosati</h1>
        
        <div className="prose prose-sm md:prose-base prose-purple max-w-none">
          <p className="opacity-80 leading-relaxed mb-6 font-semibold">
            Kuchga kirish sanasi: 18-Avqust, 2026-yil
          </p>

          <p className="opacity-80 leading-relaxed mb-6">
            Ushbu Maxfiylik Siyosati (keyingi o'rinlarda "Siyosat") "TEZTOP" platformasi (keyingi o'rinlarda "Biz", "Kompaniya" yoki "Platforma") tomonidan foydalanuvchilarning (keyingi o'rinlarda "Siz" yoki "Foydalanuvchi") shaxsiy ma'lumotlarini qanday yig'ish, qayta ishlash, saqlash va himoya qilish tartibini belgilaydi. Ushbu Siyosat O'zbekiston Respublikasining "Shaxsiy ma'lumotlar to'g'risida"gi qonuniga va xalqaro huquq normalariga muvofiq ishlab chiqilgan.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Yig'iladigan ma'lumotlar va ularning manbalari</h2>
          <p className="opacity-80 leading-relaxed mb-2">Biz faqat xizmat ko'rsatish uchun zarur bo'lgan quyidagi turdagi ma'lumotlarni yig'amiz:</p>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Ro'yxatdan o'tish ma'lumotlari:</strong> F.I.Sh., elektron pochta manzili, telefon raqami, va parol (kriptografik shifrlangan holatda saqlanadi).</li>
            <li><strong>Moliyaviy va obuna ma'lumotlari:</strong> "Premium" yoki "Pro" obunalarni rasmiylashtirishda va to'lovlarni amalga oshirishda tranzaksiya ma'lumotlari (bank kartasi raqamlari bizning serverlarda saqlanmaydi, ular faqat litsenziyaga ega bo'lgan to'lov tizimlari tomonidan qayta ishlanadi).</li>
            <li><strong>Geolokatsiya ma'lumotlari:</strong> Sizga eng yaqin do'konlarni va to'g'ri AI tavsiyalarini taqdim etish uchun GPS, IP manzil yoki mobil tarmoq orqali aniqlanadigan aniq va taxminiy joylashuv.</li>
            <li><strong>Foydalanish va analitika:</strong> Qidiruv so'rovlari, ko'rilgan mahsulotlar, xarid savati tarixi, qurilma turi, brauzer ma'lumotlari, IP-manzil va Cookie fayllar.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Ma'lumotlarni qayta ishlash maqsadi</h2>
          <p className="opacity-80 leading-relaxed mb-2">Sizning shaxsiy ma'lumotlaringiz quyidagi maqsadlarda ishlatiladi:</p>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>TEZTOP platformasida shaxsiy hisob (akkaunt) yaratish va uni boshqarish.</li>
            <li>Sizning byudjetingiz, joylashuvingiz va qiziqishlaringizga moslashtirilgan sun'iy intellekt (AI) asosidagi "Smart Shopping" tavsiyalarini ishlab chiqish.</li>
            <li>Foydalanuvchi va Sotuvchi o'rtasida ishonchli va xavfsiz savdo aloqasini o'rnatish.</li>
            <li>Obuna (Freemium va Premium) xizmatlarini taqdim etish va to'lovlarni nazorat qilish.</li>
            <li>Platforma xavfsizligini ta'minlash, firibgarlik (fraud) holatlarini aniqlash va oldini olish.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Uchinchi shaxslarga ma'lumot uzatish</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Qat'iy taqiq:</strong> Biz shaxsiy ma'lumotlaringizni reklama agentliklariga, ma'lumot brokerlariga yoki uchinchi shaxslarga tijorat maqsadida SOTMAYMIZ.</li>
            <li><strong>Xizmat ko'rsatuvchilar:</strong> Biz ma'lumotlarni faqat to'lov tizimlari (masalan, Payme, Click), SMS shlyuzlar, va xavfsiz bulutli server xizmatlari (Supabase) bilan qat'iy maxfiylik shartnomalari asosida bo'lishishimiz mumkin.</li>
            <li><strong>Qonuniy talablar:</strong> Ma'lumotlar faqatgina O'zbekiston Respublikasi sud organlari yoki huquqni muhofaza qiluvchi organlarning rasmiy va qonuniy so'rovi bo'lgan taqdirdagina taqdim etilishi mumkin.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Axborot xavfsizligi va himoya</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Sizning ma'lumotlaringiz xalqaro axborot xavfsizligi standartlariga (ISO/IEC 27001) mos ravishda himoyalanadi. Barcha ma'lumotlar uzatish vaqtida TLS (HTTPS) protokoli orqali, saqlanish vaqtida esa AES-256 algoritmi orqali shifrlanadi. Tizimimiz qat'iy RLS (Row Level Security) siyosati va CORS (Cross-Origin Resource Sharing) himoyasi bilan himoyalangan.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Foydalanuvchi huquqlari (O'z profilingizni boshqarish)</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>O'zgartirish va Yangilash:</strong> O'z profilingizdagi ma'lumotlarni istalgan vaqtda platforma orqali tahrirlash huquqiga egasiz.</li>
            <li><strong>Ma'lumotlarni o'chirish (Unutish huquqi):</strong> Siz istalgan vaqtda akkauntingizni va barcha shaxsiy ma'lumotlaringizni tizimdan butunlay o'chirib tashlashni talab qilishingiz mumkin. Bu amal qaytarib bo'lmas xarakterga ega.</li>
            <li><strong>E'tiroz bildirish:</strong> Marketing xabarlari yoki AI analitikasidan profilingiz sozlamalari orqali voz kechishingiz mumkin.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">6. O'zgartirishlar va aloqa</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Biz ushbu Maxfiylik Siyosatiga vaqti-vaqti bilan o'zgartirishlar kiritishimiz mumkin. Muhim o'zgarishlar haqida elektron pochta orqali yoki platformada maxsus xabarnoma orqali ogohlantiramiz.
          </p>
          <p className="opacity-80 leading-relaxed mb-6">
            Savol va takliflar uchun biz bilan bog'laning: <strong>ahmadovazamhon2106@gmail.com</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
