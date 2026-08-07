import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Foydalanish shartlari | TEZTOP',
  description: 'TEZTOP platformasidan foydalanish qoidalari va shartlari'
}

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold opacity-60 hover:opacity-100 mb-8 transition-opacity">
        <ArrowLeft className="w-4 h-4" />
        Bosh sahifaga qaytish
      </Link>
      
      <div className="card p-6 md:p-10">
        <h1 className="text-3xl font-bold mb-8 font-heading">Foydalanish shartlari va Ommaviy oferta (Kelishuv)</h1>
        
        <div className="prose prose-sm md:prose-base prose-purple max-w-none">
          <p className="opacity-80 leading-relaxed mb-6">
            Ushbu Foydalanish shartlari va Ommaviy oferta (keyingi o'rinlarda "Shartlar") TEZTOP platformasidan (keyingi o'rinlarda "Platforma") foydalanish qoidalarini belgilaydi. Platformadan foydalanish orqali siz ushbu Shartlarga to'liq va so'zsiz rozilik bildirasiz.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Umumiy qoidalar</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>TEZTOP - bu xaridorlar va sotuvchilarni bog'lovchi onlayn savdo maydonchasi (marketplace).</li>
            <li>Platformada joylashtirilgan mahsulotlar sotuvchilar (do'konlar) tomonidan taqdim etiladi. TEZTOP faqatgina axborot vositachisi hisoblanadi.</li>
            <li>Siz Platformadan faqat qonuniy maqsadlarda foydalanishingiz kerak.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Foydalanuvchi (Xaridor) huquq va majburiyatlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Xaridor ro'yxatdan o'tishda aniq va to'g'ri ma'lumotlarni taqdim etishi shart.</li>
            <li>O'z akkauntining xavfsizligini ta'minlash Xaridorning mas'uliyati hisoblanadi.</li>
            <li>Sotib olingan mahsulotlar yuzasidan barcha e'tirozlar to'g'ridan-to'g'ri mahsulotni sotgan Do'konga bildirilishi kerak.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Sotuvchi huquq va majburiyatlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Sotuvchi o'zi joylashtirayotgan mahsulotlarning sifati, tavsifining to'g'riligi va qonuniyligi uchun to'liq javobgar hisoblanadi.</li>
            <li>Platformada taqiqlangan, noqonuniy yoki qalbaki mahsulotlarni sotish qat'iyan man etiladi.</li>
            <li>Sotuvchi xaridorlar bilan muomala qilishda odob-axloq qoidalariga rioya qilishi va buyurtmalarni o'z vaqtida yetkazib berishi shart.</li>
            <li>Ushbu shartlar buzilganda, TEZTOP sotuvchi akkauntini va do'konini bloklash yoki butunlay o'chirish huquqiga ega.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Tomonlarning javobgarligi</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            TEZTOP sotuvchilar va xaridorlar o'rtasidagi kelishmovchiliklar uchun bevosita javobgar emas. Biroq, TEZTOP firibgarlik yoki shartlar buzilishi holatlarida foydalanuvchilarning shikoyatlarini ko'rib chiqish va kerakli chora (do'konni bloklash kabi) ko'rish huquqini o'zida saqlab qoladi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. O'zgartirishlar kiritish</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            TEZTOP ushbu Shartlarga istalgan vaqtda o'zgartirishlar kiritish huquqiga ega. O'zgartirishlar Platformada e'lon qilingan vaqtdan boshlab kuchga kiradi.
          </p>
          
          <p className="text-sm opacity-50 mt-12">
            Oxirgi tahrir qilingan sana: 2024-yil 1-avgust
          </p>
        </div>
      </div>
    </div>
  )
}
