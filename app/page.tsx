'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Sparkles,
  ShieldCheck,
  ArrowRightCircle,
  Menu,
  X,
  Zap,
  BarChart3,
  MapPin,
  Star,
  Store,
  TrendingUp,
  Users,
  Bot,
} from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/LanguageContext'

const navHrefs = ['#how-it-works', '#for-sellers', '#about']

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] as any },
  }),
}

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { t } = useLanguage()

  const navLinks = [t('landing.howItWorks' as any) || 'Qanday Ishlaydi', t('landing.forSellers' as any) || 'Sotuvchilar', t('landing.about' as any) || 'Haqida']

  return (
    <div className="w-full min-h-screen bg-[var(--color-login-bg,#F2F2EE)] text-[var(--color-text,#192837)] overflow-x-hidden selection:bg-[var(--color-accent,#7342E2)] selection:text-white" style={{ fontFamily: 'var(--font-body)' }}>
      
      {/* HEADER & HERO WRAPPER */}
      <div className="relative w-full overflow-hidden min-h-screen flex flex-col">
        {/* FULL BLEED BACKGROUND VIDEO */}
        <div 
          className="absolute inset-0 z-0 pointer-events-none"
          dangerouslySetInnerHTML={{
            __html: `
              <video
                autoplay
                loop
                muted
                playsinline
                class="w-full h-full object-cover opacity-100"
                src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260518_003132_8b7edcb6-c64d-4a52-a9ca-879942e122ad.mp4"
              ></video>
            `
          }}
        />

        {/* Navbar */}
        <nav className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between">
          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" overflow="visible" viewBox="0 0 256 256">
              <path d="M 64 128 L 64.5 128 L 32 95 L 0 64 L 0 0 L 64 0 L 128 64 L 128 64.5 L 161 32 L 192 0 L 256 0 L 256 64 L 192 128 L 128 128 L 128 192 L 96 223 L 63.5 256 L 0 256 L 0 192 Z M 256 192 L 224 223 L 191.5 256 L 128 256 L 128 192 L 192 128 L 256 128 Z" fill="var(--color-text,#192837)"/>
            </svg>
            <span className="font-heading tracking-tight font-bold text-xl" style={{ fontFamily: 'var(--font-heading)' }}>
              TEZTOP
            </span>
          </Link>

          {/* Center (desktop only) */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link, i) => (
              <a
                key={link}
                href={navHrefs[i]}
                className="text-sm font-medium opacity-80 hover:opacity-100 transition-opacity text-[var(--color-text)]"
              >
                {link}
              </a>
            ))}
          </div>

          {/* Right (desktop only) */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/signup"
              className="px-5 py-2.5 rounded-full text-sm font-medium text-white transition-all hover:scale-105"
              style={{ background: 'var(--color-accent,#7342E2)' }}
            >
              Boshlash — Bepul
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:brightness-95"
              style={{ background: 'var(--color-login-bg,#F2F2EE)', color: 'var(--color-text,#192837)' }}
            >
              Kirish
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-[var(--color-text)] relative z-50"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>

        {/* Mobile Menu Sheet */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-40 bg-[#192837]/35 backdrop-blur-[4px]"
              />
              {/* Sheet */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="fixed right-0 top-0 h-[100dvh] w-[min(88vw,360px)] bg-[#CFC8C5] z-50 shadow-[-12px_0_48px_rgba(25,40,55,0.18)] flex flex-col"
              >
                <div className="flex items-center justify-between p-5 border-b border-black/10">
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" overflow="visible" viewBox="0 0 256 256">
                      <path d="M 64 128 L 64.5 128 L 32 95 L 0 64 L 0 0 L 64 0 L 128 64 L 128 64.5 L 161 32 L 192 0 L 256 0 L 256 64 L 192 128 L 128 128 L 128 192 L 96 223 L 63.5 256 L 0 256 L 0 192 Z M 256 192 L 224 223 L 191.5 256 L 128 256 L 128 192 L 192 128 L 256 128 Z" fill="#192837"/>
                    </svg>
                    <span className="font-heading font-bold" style={{ fontFamily: 'var(--font-heading)' }}>TEZTOP</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-2">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="flex flex-col p-6 gap-6">
                  {navLinks.map((link, i) => (
                    <motion.a
                      key={link}
                      href={navHrefs[i]}
                      onClick={() => setMobileMenuOpen(false)}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.18 + i * 0.07, duration: 0.4 }}
                      className="text-lg font-medium text-[#192837]"
                    >
                      {link}
                    </motion.a>
                  ))}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                    className="flex flex-col gap-3 mt-4"
                  >
                    <Link
                      href="/signup"
                      className="px-5 py-3 rounded-full text-center text-sm font-medium text-white transition-all"
                      style={{ background: 'var(--color-accent,#7342E2)' }}
                    >
                      Boshlash — Bepul
                    </Link>
                    <Link
                      href="/login"
                      className="px-5 py-3 rounded-full text-center text-sm font-medium transition-all"
                      style={{ background: '#F2F2EE', color: '#192837' }}
                    >
                      Kirish
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Hero Section */}
        <section className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col items-start" style={{ paddingTop: 'clamp(40px, 8vw, 72px)' }}>
          <motion.div
            className="w-full flex flex-col items-start text-left"
            style={{ maxWidth: '560px' }}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              className="text-[#192837] text-left"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.65rem, 5vw, 3rem)',
                lineHeight: 1.05,
                letterSpacing: '-0.01em',
                marginBottom: '24px'
              }}
              variants={fadeUp}
              custom={0}
            >
              <Zap className="inline-block w-6 h-6 text-[#192837] relative -top-[2px] mr-2" />
              Eng Yaxshi Mahsulotni
              <Sparkles className="inline-block w-6 h-6 text-[#192837] relative -top-[2px] mx-2" />
              AI Yordamida Toping
              <ShieldCheck className="inline-block w-6 h-6 text-[#192837] relative -top-[2px] ml-2" />
            </motion.h1>

            <motion.p
              className="text-left"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
                lineHeight: 1.65,
                opacity: 0.8,
                maxWidth: '560px',
              }}
              variants={fadeUp}
              custom={1}
            >
              TEZTOP sun'iy intellekt yordamida barcha do'konlarning narx, sifat, reyting va boshqa omillarini tahlil qilib sizga eng maqbul mahsulotni tavsiya qiladi. Vaqtingizni tejang — aqlli xarid qiling.
            </motion.p>

            <motion.div className="mt-8" variants={fadeUp} custom={2}>
              <Link 
                href="/signup" 
                className="inline-flex items-center justify-between transition-all hover:scale-[1.04] hover:brightness-110 active:scale-95"
                style={{ 
                  background: 'var(--color-accent,#7342E2)',
                  color: 'white',
                  borderRadius: '50px',
                  padding: '17px 24px',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 600,
                  fontSize: 'clamp(0.9rem, 2vw, 1rem)',
                  boxShadow: '0 4px 24px rgba(115,66,226,0.28)',
                  minWidth: '210px',
                  gap: '32px'
                }}
              >
                <span>Boshlash — Bepul</span>
                <ArrowRightCircle className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </section>
      </div>

      {/* Old vs New Section */}
      <section className="relative z-10 py-24 bg-[#F8F7F5]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
            custom={0}
          >
            <h2
              className="font-heading mb-4 text-[#192837]"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.5rem, 4vw, 2.4rem)',
              }}
            >
              Nega aynan <span className="gradient-text">TEZTOP</span>?
            </h2>
            <p className="text-base opacity-75 max-w-lg mx-auto">Vaqtingizni va pulingizni qadrlaymiz</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Old Way */}
            <motion.div 
              className="card p-8 border-2 border-red-500/10 bg-white shadow-lg relative overflow-hidden"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={fadeUp}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center border border-red-100 shadow-sm">
                  <img src="https://api.iconify.design/noto/weary-face.svg" alt="Sad face" className="w-8 h-8 drop-shadow-sm" />
                </div>
                <h3 className="text-xl font-bold text-[#192837]">Eski usul</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "Soatlab do'konma-do'kon yurish",
                  "Narxlarni solishtirish uchun qog'oz qalam",
                  "Aldanib qolish xavfi yuqori",
                  "Yashirin nuqsonlari bo'lishi mumkin"
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-3 opacity-75">
                    <img src="https://api.iconify.design/noto/cross-mark.svg" alt="Cross" className="w-5 h-5 mt-0.5 flex-shrink-0 drop-shadow-sm" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* New Way */}
            <motion.div 
              className="card p-8 border-2 border-[#7342E2]/20 bg-white shadow-xl relative overflow-hidden transform md:-translate-y-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={fadeUp}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#7342E2]/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
              <div className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                Tavsiya etiladi
              </div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#7342E2]/10 flex items-center justify-center border border-[#7342E2]/20 shadow-sm">
                  <img src="https://api.iconify.design/noto/smiling-face-with-sunglasses.svg" alt="Cool face" className="w-8 h-8 drop-shadow-sm" />
                </div>
                <h3 className="text-xl font-bold text-[#192837] gradient-text">TEZTOP usuli</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "1 soniyada barcha do'konlar narxlari",
                  "AI yordamida xolis reyting va tavsiya",
                  "Faqat ishonchli va tekshirilgan sotuvchilar",
                  "Haqiqiy xaridorlarning real sharhlari"
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-3 font-medium">
                    <img src="https://api.iconify.design/noto/check-mark-button.svg" alt="Check" className="w-5 h-5 mt-0.5 flex-shrink-0 drop-shadow-sm" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="about" className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 py-24">
        <motion.div
          className="text-center mb-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeUp}
          custom={0}
        >
          <h2
            className="font-heading mb-4 text-[#192837]"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.5rem, 4vw, 2.4rem)',
            }}
          >
            Nima uchun <span className="gradient-text">TEZTOP</span>?
          </h2>
          <p className="text-base opacity-75 max-w-lg mx-auto">
            Oddiy narx taqqoslash emas — sun&apos;iy intellekt bilan aqlli xarid
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
        >
          {[
            {
              iconSrc: 'https://api.iconify.design/noto/robot.svg',
              title: 'AI Tavsiyalar',
              desc: "Sun'iy intellekt narx, sifat, reyting va boshqa omillarni tahlil qilib eng yaxshi mahsulotni tavsiya qiladi.",
              color: '#7342E2',
            },
            {
              iconSrc: 'https://api.iconify.design/noto/hundred-points.svg',
              title: 'AI Score — 100 Ball',
              desc: "Har bir mahsulot uchun 100 ballik AI baholash tizimi. Bir qarashda eng yaxshisini bilasiz.",
              color: '#E879F9',
            },
            {
              iconSrc: 'https://api.iconify.design/noto/round-pushpin.svg',
              title: "Yaqin Do'konlar",
              desc: "Sizga eng yaqin do'konlarni toping. Masofa, ish vaqti va telefon raqami ko'rsatiladi.",
              color: '#22C55E',
            },
            {
              iconSrc: 'https://api.iconify.design/noto/star.svg',
              title: 'Haqiqiy Sharhlar',
              desc: "Foydalanuvchilarning real sharhlari va baholari asosida qaror qabul qiling.",
              color: '#F59E0B',
            },
          ].map(({ iconSrc, title, desc, color }, i) => (
            <motion.div
              key={title}
              className="card group cursor-default bg-white/80 backdrop-blur-md border border-white/60 shadow-lg hover:shadow-xl"
              variants={fadeUp}
              custom={i}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ background: `${color}15` }}
              >
                <img src={iconSrc} alt={title} className="w-8 h-8 drop-shadow-sm" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-[#192837]">{title}</h3>
              <p className="text-sm opacity-75 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 py-24 bg-[#E0DEDC]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
            custom={0}
          >
            <h2
              className="font-heading mb-4 text-[#192837]"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.5rem, 4vw, 2.4rem)',
              }}
            >
              Qanday <span className="gradient-text">Ishlaydi</span>?
            </h2>
            <p className="text-base opacity-75 max-w-lg mx-auto">3 oddiy qadamda eng yaxshi mahsulotni toping</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
          >
            {[
              {
                step: '01',
                title: 'Qidiring',
                desc: 'Kerakli mahsulotni yozing. Masalan: "500 minggacha yaxshi blender"',
                icon: Search,
              },
              {
                step: '02',
                title: 'AI Tahlil Qiladi',
                desc: "Sun'iy intellekt barcha do'konlarning mahsulotlarini narx, sifat, reyting bo'yicha tahlil qiladi.",
                icon: Sparkles,
              },
              {
                step: '03',
                title: 'Eng Yaxshisini Tanlang',
                desc: "AI sizga eng maqbul variantni sababi bilan birga tavsiya qiladi. Siz tanlaysiz.",
                icon: Zap,
              },
            ].map(({ step, title, desc, icon: Icon }, i) => (
              <motion.div key={step} className="text-center" variants={fadeUp} custom={i}>
                <div className="relative mx-auto w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-xl bg-[#7342E2]">
                  <Icon className="w-8 h-8 text-white" />
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white text-xs font-bold flex items-center justify-center shadow-lg text-[#7342E2]">
                    {step}
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#192837]">{title}</h3>
                <p className="text-sm opacity-75 leading-relaxed max-w-[280px] mx-auto">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="relative z-10 py-24 bg-white">
        <div className="max-w-[800px] mx-auto px-5 sm:px-8">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
            custom={0}
          >
            <h2
              className="font-heading mb-4 text-[#192837]"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.5rem, 4vw, 2.4rem)',
              }}
            >
              Ko'p beriladigan <span className="gradient-text">savollar</span>
            </h2>
          </motion.div>

          <motion.div 
            className="space-y-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
          >
            {[
              {
                q: "TEZTOP dan foydalanish pullikmi?",
                a: "Yo'q, xaridorlar uchun mutlaqo bepul. Bizning maqsadimiz sizga eng yaxshi mahsulotni topishga yordam berish."
              },
              {
                q: "AI reytingi qanday hisoblanadi?",
                a: "Sun'iy intellekt minglab omillarni (narx, sharhlar sifati, do'kon ishonchliligi, yetkazib berish tezligi) tahlil qilib xolis 100 ballik reyting beradi."
              },
              {
                q: "Bu yerdan to'g'ridan-to'g'ri sotib olamanmi?",
                a: "Biz sizga barcha do'konlardagi narxlarni solishtirib beramiz. Ma'qul kelganini tanlaganingizdan so'ng, xaridni to'g'ridan-to'g'ri sotuvchining o'zidan amalga oshirasiz."
              }
            ].map((faq, i) => (
              <motion.div key={i} className="card p-6 bg-[#F8F7F5] border border-black/5" variants={fadeUp} custom={i}>
                <h4 className="text-lg font-bold text-[#192837] mb-2">{faq.q}</h4>
                <p className="opacity-75">{faq.a}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Final Dual CTA Section */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 py-24" id="for-sellers">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Buyer CTA */}
          <motion.div
            className="rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-xl border border-black/5 bg-white"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
            custom={0}
          >
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-[#7342E2]/10 blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto bg-[#7342E2]/10 rounded-2xl flex items-center justify-center mb-6">
                <img src="https://api.iconify.design/noto/shopping-bags.svg" alt="Shopping" className="w-8 h-8 drop-shadow-sm" />
              </div>
              <h2 className="font-heading text-[#192837] mb-4 text-2xl md:text-3xl" style={{ fontFamily: 'var(--font-heading)' }}>
                Xaridorlar uchun
              </h2>
              <p className="opacity-75 text-base max-w-sm mx-auto mb-8 leading-relaxed">
                Aqlli xaridni bugundan boshlang! Vaqtingiz va pulingizni tejang.
              </p>
              <Link
                href="/signup"
                className="btn-primary inline-flex items-center gap-3 px-8 py-4 w-full justify-center text-base shadow-lg"
              >
                Ro'yxatdan o'tish
                <ArrowRightCircle className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>

          {/* Seller CTA */}
          <motion.div
            className="rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-xl"
            style={{
              background: 'linear-gradient(135deg, #7342E2 0%, #9B6FFF 50%, #E879F9 100%)',
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
            custom={1}
          >
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 blur-2xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white/10 blur-2xl translate-y-1/2 -translate-x-1/2" />
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto bg-white/20 rounded-2xl flex items-center justify-center mb-6 border border-white/30 backdrop-blur-sm">
                <img src="https://api.iconify.design/noto/convenience-store.svg" alt="Store" className="w-8 h-8 drop-shadow-sm" />
              </div>
              <h2 className="font-heading text-white mb-4 text-2xl md:text-3xl" style={{ fontFamily: 'var(--font-heading)' }}>
                Sotuvchimisiz?
              </h2>
              <p className="text-white/85 text-base max-w-sm mx-auto mb-8 leading-relaxed">
                Do'koningizni platformaga qo'shing. AI minglab mos xaridorlarni topishga yordam beradi.
              </p>
              <Link
                href="/signup?role=seller"
                className="inline-flex items-center gap-3 px-8 py-4 w-full justify-center rounded-full bg-white font-bold text-base shadow-xl transition-all hover:scale-105 text-[#7342E2]"
              >
                Do'kon Ochish
                <ArrowRightCircle className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-black/10 bg-[#E3E1DF]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="TezTop Logo" className="w-8 h-8 object-contain drop-shadow-sm hover:scale-105 transition-transform" />
              <span className="font-heading text-lg font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                TEZTOP
              </span>
            </div>
            <div className="flex items-center gap-6 text-sm font-medium opacity-70">
              <a href="#about" className="hover:opacity-100 transition-opacity">{t('landing.about' as any) || 'Haqida'}</a>
              <a href="#how-it-works" className="hover:opacity-100 transition-opacity">{t('landing.howItWorks' as any) || 'Qanday Ishlaydi'}</a>
              <a href="#for-sellers" className="hover:opacity-100 transition-opacity">{t('landing.forSellers' as any) || 'Sotuvchilar'}</a>
              <Link href="/login" className="hover:opacity-100 transition-opacity">{t('common.login' as any) || 'Kirish'}</Link>
            </div>
            <p className="text-sm opacity-50">© 2025 TEZTOP. Barcha huquqlar himoyalangan.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
