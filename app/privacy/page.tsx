import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Maxfiylik Siyosati | TEZTOP',
  description: 'TEZTOP platformasining maxfiylik siyosati va shaxsiy ma\'lumotlarni himoya qilish qoidalari. O\'zbekiston Respublikasi qonunchiligiga muvofiq.'
}

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold opacity-60 hover:opacity-100 mb-8 transition-opacity">
        <ArrowLeft className="w-4 h-4" />
        Bosh sahifaga qaytish
      </Link>
      
      <div className="card p-6 md:p-10">
        <h1 className="text-3xl font-bold mb-2 font-heading">Maxfiylik Siyosati</h1>
        <p className="text-sm opacity-50 mb-8">(Shaxsiy Ma'lumotlarni Himoya Qilish Siyosati)</p>
        
        <div className="prose prose-sm md:prose-base prose-purple max-w-none space-y-2">
          <p className="opacity-70 leading-relaxed font-semibold">
            Kuchga kirish sanasi: 1-Sentabr, 2026-yil | Oxirgi yangilanish: 1-Sentabr, 2026-yil
          </p>
          <p className="opacity-70 leading-relaxed text-sm italic mb-6">
            Ushbu Siyosat O'zbekiston Respublikasining "Shaxsiy ma'lumotlar to'g'risida"gi Qonuni 
            (2019-yil, 2-iyul, 547-son) va xalqaro ma'lumotlarni himoya qilish standartlari (GDPR tamoyillari) 
            asosida ishlab chiqilgan.
          </p>

          <p className="opacity-80 leading-relaxed mb-6">
            Ushbu Maxfiylik Siyosati <strong>"TEZTOP"</strong> platformasi (keyingi o'rinlarda — "Biz", "Platforma", "Kompaniya") 
            tomonidan foydalanuvchilarning (keyingi o'rinlarda — "Siz", "Foydalanuvchi") shaxsiy ma'lumotlarini 
            qanday yig'ish, qayta ishlash, saqlash, himoya qilish va o'chirish tartibini belgilaydi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Ma'lumot Operatorining Identifikatsiyasi</h2>
          <div className="opacity-80 leading-relaxed space-y-1 mb-6">
            <p><strong>Nomi:</strong> TEZTOP elektron tijorat platformasi</p>
            <p><strong>Manzil:</strong> O'zbekiston Respublikasi</p>
            <p><strong>Aloqa:</strong> ahmadovazamhon2106@gmail.com</p>
            <p className="text-sm opacity-70 italic mt-2">
              Platforma O'zbekiston Respublikasi "Shaxsiy ma'lumotlar to'g'risida"gi qonuning 16-moddasi 
              talablariga muvofiq shaxsiy ma'lumotlar operatori sifatida ro'yxatdan o'tgan.
            </p>
          </div>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Yig'iladigan Ma'lumotlar Turlari</h2>
          <p className="opacity-80 leading-relaxed mb-3">Biz faqat xizmat ko'rsatish uchun zarur va minimal hajmdagi ma'lumotlarni yig'amiz:</p>
          
          <h3 className="text-base font-bold mb-2 opacity-90">2.1. Foydalanuvchi tomonidan berilgan ma'lumotlar:</h3>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-4">
            <li><strong>Shaxsiy ma'lumotlar:</strong> Ism-familiya, elektron pochta manzili, telefon raqami.</li>
            <li><strong>Profil ma'lumotlari:</strong> Foydalanuvchi tomonidan qo'shilgan joylashuv, profil rasmi, do'kon nomi va tavsifi (sotuvchilar uchun).</li>
            <li><strong>To'lov ma'lumotlari:</strong> To'lov cheki (skrinshot). <em>Muhim: bank kartasi raqamlari bizning serverlarda saqlanmaydi; to'lov operatsiyalari litsenziyalangan to'lov tizimlari (Click, Payme) tomonidan qayta ishlanadi.</em></li>
          </ul>

          <h3 className="text-base font-bold mb-2 opacity-90">2.2. Avtomatik yig'iladigan ma'lumotlar:</h3>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Texnik ma'lumotlar:</strong> IP manzil, brauzer turi va versiyasi, qurilma operatsion tizimi, ekran o'lchami.</li>
            <li><strong>Foydalanish ma'lumotlari:</strong> Tashrif buyurilgan sahifalar, qidiruv so'rovlari, ko'rilgan mahsulotlar, sessiya davomiyligi.</li>
            <li><strong>Cookie fayllar:</strong> Sessiyani saqlash va funksionallikni ta'minlash uchun zaruriy cookie fayllar.</li>
            <li><strong>Joylashuv ma'lumotlari:</strong> Faqat Siz ruxsat bergan taqdirda GPS orqali taxminiy yoki aniq joylashuv (eng yaqin do'konlarni ko'rsatish uchun).</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Ma'lumotlarni Yig'ish Qonuniy Asoslari</h2>
          <p className="opacity-80 leading-relaxed mb-3">Biz ma'lumotlarni faqat quyidagi qonuniy asoslar mavjudligida yig'amiz:</p>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Rozilik (Foydalanuvchi aksepti):</strong> Platformadan foydalanish orqali Foydalanuvchi ushbu Siyosatga rozi bo'ladi.</li>
            <li><strong>Shartnomani bajarish:</strong> Xizmatlar ko'rsatish (obuna, to'lovlar, hisobni boshqarish) uchun zarur ma'lumotlarni qayta ishlash.</li>
            <li><strong>Qonuniy majburiyat:</strong> O'zbekiston qonunchiligiga muvofiq davlat organlari talabi bo'yicha.</li>
            <li><strong>Qonuniy manfaat:</strong> Firibgarlikni aniqlash, xavfsizlikni ta'minlash va platforma yaxshilash maqsadida.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Ma'lumotlarni Qayta Ishlash Maqsadlari</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li>Shaxsiy hisob (akkaunt) yaratish, avtorizatsiya va boshqarish.</li>
            <li>Sun'iy intellekt (AI) asosidagi shaxsiylashtirilgan narx, mahsulot va do'kon tavsiyalari taqdim etish.</li>
            <li>Obuna (Premium/Pro) xizmatlarini faollashtirish va boshqarish.</li>
            <li>Foydalanuvchi va Sotuvchi o'rtasida xavfsiz savdo aloqasini o'rnatish.</li>
            <li>Platforma xavfsizligini ta'minlash, firibgarlik va ruxsatsiz kirishlarni aniqlash.</li>
            <li>Qonuniy talablar va huquqiy da'volar uchun ma'lumotlar saqlash.</li>
            <li>Platformani yaxshilash maqsadida anonimlashtrilgan analitika (individual shaxslar aniqlanmaydi).</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Ma'lumotlarni Uchinchi Shaxslarga Uzatish</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Sotmaymiz:</strong> Shaxsiy ma'lumotlaringiz reklama agentliklari, ma'lumot brokerlari yoki boshqa uchinchi shaxslarga tijorat maqsadida hech qachon sotilmaydi.</li>
            <li><strong>Xizmat ko'rsatuvchi sheriklar:</strong> Ma'lumotlar faqat platforma xizmatini ta'minlash uchun zarur bo'lgan holatlarda, qat'iy maxfiylik shartnomasi asosida quyidagi tomonlarga berilishi mumkin:
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>To'lov tizimlari (Click, Payme) — tranzaksiyalarni qayta ishlash uchun.</li>
                <li>Supabase (ma'lumotlar bazasi xizmati) — ma'lumotlarni xavfsiz saqlash uchun.</li>
                <li>Google (Maps API, reCAPTCHA) — joylashuv xizmatlari va spam himoyasi uchun.</li>
              </ul>
            </li>
            <li><strong>Qonuniy talablar:</strong> Ma'lumotlar faqat O'zbekiston Respublikasi sud organlari yoki huquqni muhofaza qiluvchi organlarning rasmiy, qonuniy va asosli so'rovi bo'yicha taqdim etilishi mumkin. Bunday so'rovlar haqida imkon qadar foydalanuvchiga xabar beriladi (agar qonun taqiqlamasa).</li>
            <li><strong>Biznes o'tkazish:</strong> Kompaniya birlashuvlar yoki aktivlar sotilishida ma'lumotlar o'tkazilishi mumkin, bunda foydalanuvchilarga oldindan xabar beriladi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">6. Ma'lumotlarni Saqlash Muddati</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Akkaunt faol bo'lganda:</strong> Barcha shaxsiy ma'lumotlar akkaunt mavjud bo'lgan davr mobaynida saqlanadi.</li>
            <li><strong>Akkaunt o'chirilgandan so'ng:</strong> Shaxsiy ma'lumotlar 30 kun ichida o'chiriladi. Moliyaviy tranzaksiya ma'lumotlari O'zbekiston soliq qonunchiligi talablariga muvofiq 5 yil davomida saqlanadi.</li>
            <li><strong>Maxsus kategoriyalar:</strong> To'lov cheklari va tranzaksiya tarixlari qonuniy talablar asosida belgilangan muddatda saqlanadi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">7. Ma'lumotlar Xavfsizligi</h2>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Uzatish xavfsizligi:</strong> Barcha ma'lumotlar TLS 1.3 (HTTPS) protokoli orqali shifrlab uzatiladi.</li>
            <li><strong>Saqlash xavfsizligi:</strong> Ma'lumotlar AES-256 algoritmi bilan shifrlangan holda saqlanadi.</li>
            <li><strong>Kirish nazorati:</strong> Supabase RLS (Row Level Security) orqali har bir foydalanuvchi faqat o'z ma'lumotlariga kira oladi.</li>
            <li><strong>Parollar:</strong> Parollar bcrypt algoritmi bilan kriptografik shifrlangan holda saqlanadi — hatto Platforma xodimlari ham parollarni ko'ra olmaydi.</li>
            <li><strong>Monitoring:</strong> Ruxsatsiz kirish urinishlari avtomatik aniqlanadi va bloklanadi.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">8. Cookie Fayllar Siyosati</h2>
          <p className="opacity-80 leading-relaxed mb-3">Biz quyidagi turdagi cookie fayllardan foydalanamiz:</p>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Zaruriy cookie-lar:</strong> Tizimga kirish sessiyasini saqlash uchun. Bular o'chirilsa, platforma to'g'ri ishlamaydi.</li>
            <li><strong>Funksional cookie-lar:</strong> Til tanlovi va boshqa sozlamalarni eslab qolish uchun.</li>
            <li><strong>Analitika cookie-lari:</strong> Saytdan foydalanish statistikasini yig'ish uchun (ma'lumotlar anonimlashtrilgan). Siz ularni brauzer sozlamalaridan o'chirib qo'yishingiz mumkin.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">9. Foydalanuvchining Huquqlari</h2>
          <p className="opacity-80 leading-relaxed mb-3">O'zbekiston Respublikasi "Shaxsiy ma'lumotlar to'g'risida"gi Qonuniga va xalqaro standartlarga muvofiq, Sizda quyidagi huquqlar mavjud:</p>
          <ul className="list-disc pl-5 opacity-80 leading-relaxed space-y-2 mb-6">
            <li><strong>Kirish huquqi:</strong> O'z shaxsiy ma'lumotlaringizni ko'rish va nusxa so'rash (Profil sahifasi orqali).</li>
            <li><strong>Tuzatish huquqi:</strong> Noto'g'ri yoki to'liq bo'lmagan ma'lumotlarni tahrirlash (Profil sahifasi orqali yoki murojaat orqali).</li>
            <li><strong>O'chirish huquqi ("Unutish huquqi"):</strong> Barcha shaxsiy ma'lumotlaringizni va akkauntingizni o'chirishni talab qilish huquqi. Murojaat: ahmadovazamhon2106@gmail.com. Bu amal qaytarib bo'lmas xarakterda.</li>
            <li><strong>Portativlik huquqi:</strong> Ma'lumotlaringizni mashinalar tomonidan o'qiladigan formatda (JSON) olish huquqi — murojaat orqali amalga oshiriladi.</li>
            <li><strong>E'tiroz bildirish huquqi:</strong> Marketing xabarnomalaridan platforma sozlamalari orqali yoki murojaat yuborish orqali voz kechish.</li>
            <li><strong>Qayta ishlashni cheklash huquqi:</strong> Ma'lum maqsadlarda ma'lumotlarni qayta ishlashni to'xtatishni talab qilish.</li>
            <li><strong>Shikoyat huquqi:</strong> Agar huquqlaringiz buzilgan deb hisoblasangiz, O'zbekiston Respublikasining tegishli nazorat organiga murojaat qilishingiz mumkin.</li>
          </ul>
          <p className="opacity-80 leading-relaxed mb-6 text-sm italic">
            Huquqlaringizdan foydalanish uchun yuborgan murojaatlarga ish kunlari 5 kun ichida javob beriladi. 
            Murojaat asossiz yoki suiiste'mol qilinayotgan deb topilmasa, xizmat bepul ko'rsatiladi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">10. Bolalar Maxfiyligi</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Platforma 18 yoshdan kichik shaxslardan ataylab shaxsiy ma'lumotlar to'plamaydi. 
            Agar 18 yoshdan kichik shaxs platformada ro'yxatdan o'tgan bo'lsa va biz bu haqda 
            bilib qolsak, uning akkauntini va barcha ma'lumotlarini darhol o'chiramiz. 
            Ota-onalar yoki vasiylar muammo aniqlansa: ahmadovazamhon2106@gmail.com ga murojaat qilishlari mumkin.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">11. Xalqaro Ma'lumot Uzatish</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Ma'lumotlar xorijiy serverlarda (masalan, Supabase — AWS/Google Cloud infratuzilmasi asosida) 
            saqlanishi mumkin. Bunday hollarda biz ma'lumotlarni xalqaro standartlarga mos 
            xavfsizlik kafolatlari (maxfiylik shartnomalari) asosida uzatamiz va O'zbekiston 
            qonunlari talablariga rioya qilinishini ta'minlaymiz.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">12. Siyosatning O'zgartirilishi</h2>
          <p className="opacity-80 leading-relaxed mb-6">
            Biz ushbu Maxfiylik Siyosatini vaqti-vaqti bilan yangilab turishimiz mumkin. 
            Muhim o'zgarishlar haqida foydalanuvchilarga elektron pochta yoki platforma orqali 
            kamida 15 kun oldin xabar beriladi. O'zgartirishlar kuchga kirgandan so'ng platformadan 
            foydalanishni davom ettirish yangi Siyosatni qabul qilish deb hisoblanadi.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">13. Aloqa Va Murojaatlar</h2>
          <div className="opacity-80 leading-relaxed space-y-1 mb-6">
            <p>Maxfiylik Siyosati yoki shaxsiy ma'lumotlar bo'yicha savollar uchun bizga murojaat qiling:</p>
            <p className="mt-2"><strong>Elektron pochta:</strong> ahmadovazamhon2106@gmail.com</p>
            <p><strong>Platforma ichi chat:</strong> TEZTOP Qo'llab-quvvatlash (Shaxsiy kabinet orqali)</p>
            <p className="text-sm italic mt-3 opacity-70">
              Barcha murojaatlarga ish kunlari 1-5 kun ichida javob beriladi.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-gray-200 text-xs opacity-50 space-y-1">
            <p>Hujjat asosi: O'zbekiston Respublikasi "Shaxsiy ma'lumotlar to'g'risida"gi Qonun (547-son, 2019-yil), 
              "Elektron tijorat to'g'risida"gi Qonun (613-son, 2015-yil), GDPR tamoyillari.</p>
            <p>© 2026 TEZTOP. Barcha huquqlar himoyalangan.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
