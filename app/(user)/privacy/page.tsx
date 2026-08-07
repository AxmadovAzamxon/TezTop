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
        <h1 className="text-3xl font-bold mb-8 font-heading">Maxfiylik Siyosati (Privacy Policy)</h1>
        
        <div className="prose prose-sm md:prose-base prose-purple max-w-none">
          <p className="opacity-80 leading-relaxed mb-6">
            Ushbu Maxfiylik Siyosati TEZTOP platformasi (keyingi o'rinlarda "biz" yoki "Platforma") foydalanuvchilarining shaxsiy ma'lumotlarini qanday yig'ishini, ishlatishini va himoya qilishini tushuntiradi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Yig'iladigan ma'lumotlar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Ro'yxatdan o'tish ma'lumotlari:</strong> Ism-familiya, elektron pochta manzili (email), telefon raqami.</li>
            <li><strong>Joylashuv ma'lumotlari:</strong> Qidiruv natijalarini va masofalarni hisoblash uchun siz taqdim etgan yoki avtomatik aniqlangan joylashuv (kenglik va uzunlik).</li>
            <li><strong>Foydalanish ma'lumotlari:</strong> Platformadagi harakatlaringiz, qidiruvlaringiz va ko'rgan mahsulotlaringiz (AI tavsiyalarini yaxshilash maqsadida).</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Ma'lumotlardan qanday foydalanamiz?</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Sizga shaxsiy va qulay xizmat ko'rsatish (jumladan, sizga eng yaqin do'konlarni va to'g'ri AI tavsiyalarini ko'rsatish) uchun.</li>
            <li>Sotuvchi va xaridor o'rtasida aloqani o'rnatish uchun (faqat buyurtma berilganda kerakli ma'lumotlar sotuvchiga ko'rsatiladi).</li>
            <li>Xavfsizlikni ta'minlash va firibgarlikning oldini olish uchun.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Ma'lumotlarni himoya qilish va ulashish</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Shaxsiy ma'lumotlaringiz maxfiy saqlanadi va uchinchi shaxslarga tijorat maqsadida sotilmaydi.</li>
            <li>Ma'lumotlar faqat qonunda belgilangan holatlarda vakolatli organlar so'roviga asosan taqdim etilishi mumkin.</li>
            <li>Platformamiz xavfsiz serverlarda ishlaydi va ma'lumotlarni shifrlangan holatda saqlaydi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Foydalanuvchi huquqlari</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Siz istalgan vaqtda shaxsiy profilingizdagi ma'lumotlarni o'zgartirishingiz yoki akkauntingizni butunlay o'chirib tashlash bo'yicha ma'muriyatga murojaat qilishingiz mumkin.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Aloqa uchun</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Maxfiylik siyosati bo'yicha savollaringiz bo'lsa, iltimos, bizning qo'llab-quvvatlash markaziga murojaat qiling.
          </p>

          <p className="text-sm opacity-50 mt-12">
            Oxirgi tahrir qilingan sana: 2024-yil 1-avgust
          </p>
        </div>
      </div>
    </div>
  )
}
