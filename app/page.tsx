'use client'

import { useState, useRef, useEffect } from 'react'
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
    transition: { delay: i * 0.12, duration: 0.55, ease: 'easeOut' as const },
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
  const videoRef = useRef<HTMLVideoElement>(null)
  const { t } = useLanguage()

  const navLinks = [t('landing.howItWorks' as any) || 'Qanday Ishlaydi', t('landing.forSellers' as any) || 'Sotuvchilar', t('landing.about' as any) || 'Haqida']

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.defaultMuted = true
    video.muted = true

    const playVideo = () => {
      video.play().catch(() => {
        const handleInteraction = () => {
          video.play().catch(() => {})
          window.removeEventListener('click', handleInteraction)
          window.removeEventListener('touchstart', handleInteraction)
          window.removeEventListener('scroll', handleInteraction)
        }
        window.addEventListener('click', handleInteraction, { once: true })
        window.addEventListener('touchstart', handleInteraction, { once: true })
        window.addEventListener('scroll', handleInteraction, { once: true })
      })
    }

    playVideo()
  }, [])

  return (
    <div className="w-full min-h-screen text-[#192837] overflow-x-hidden selection:bg-[#7342E2] selection:text-white">
      
      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-[280px] bg-white shadow-2xl p-6 flex flex-col justify-between md:hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <Link href="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <img src="/logo.png" alt="TezTop Logo" className="w-8 h-8 object-contain" />
                    <span className="font-heading text-lg font-bold">TEZTOP</span>
                  </Link>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-[#192837] hover:bg-gray-100 rounded-lg"
                    aria-label="Close menu"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex flex-col gap-4">
                  {navLinks.map((link, i) => (
                    <a
                      key={link}
                      href={navHrefs[i]}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-semibold text-[#192837] hover:text-[#7342E2] py-2 transition-colors"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-6 border-t border-gray-100">
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full justify-center text-center text-sm py-3"
                >
                  Boshlash — Bepul
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary w-full justify-center text-center text-sm py-3 bg-gray-100"
                >
                  Kirish
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* HEADER & HERO WRAPPER */}
      <div className="relative w-full overflow-hidden min-h-screen flex flex-col">
        {/* FULL BLEED BACKGROUND VIDEO */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-[70%_center] md:object-right opacity-100"
          >
            <source src="/hero-video.mp4" type="video/mp4" />
            <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260518_003132_8b7edcb6-c64d-4a52-a9ca-879942e122ad.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Navbar */}
        <nav className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-6 py-5 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="TezTop Logo" className="w-9 h-9 object-contain drop-shadow-sm hover:scale-105 transition-transform" />
            <span className="font-heading text-xl tracking-tight font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
              TEZTOP
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link, i) => (
              <a
                key={link}
                href={navHrefs[i]}
                className="text-sm font-medium opacity-80 hover:opacity-100 transition-opacity"
              >
                {link}
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/signup"
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-white shadow-lg transition-all hover:scale-105"
              style={{ background: '#7342E2' }}
            >
              Boshlash — Bepul
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-full text-sm font-semibold bg-white/80 backdrop-blur-md text-[#192837] border border-black/10 transition-all hover:bg-white"
            >
              Kirish
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-[#192837]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>

        {/* Hero Section */}
        <section className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-6 pt-6 sm:pt-10 lg:pt-14 pb-24 sm:pb-32 flex flex-col items-start">
          <motion.div
            className="max-w-[700px] w-full flex flex-col items-start text-left"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.h1
              className="font-heading leading-[1.1] tracking-[-0.015em] mb-8 text-[#192837] text-left"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(3rem, 6.5vw, 4.8rem)',
              }}
              variants={fadeUp}
              custom={0}
            >
              <div className="flex flex-wrap items-center justify-start gap-3 mb-3">
                <Zap className="w-10 h-10 md:w-12 md:h-12 text-[#7342E2]" />
                <span>Eng Yaxshi</span>
              </div>
              <div className="flex flex-wrap items-center justify-start gap-3 mb-3">
                <span>Mahsulotni</span>
                <Sparkles className="w-10 h-10 md:w-12 md:h-12 text-[#7342E2]" />
                <span>AI</span>
              </div>
              <div className="flex flex-wrap items-center justify-start gap-3">
                <span>Yordamida</span>
                <span className="gradient-text">Toping</span>
                <ShieldCheck className="w-10 h-10 md:w-12 md:h-12 text-[#7342E2]" />
              </div>
            </motion.h1>

            <motion.p
              className="text-left"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(1rem, 2.3vw, 1.25rem)',
                lineHeight: 1.65,
                maxWidth: 620,
              }}
              variants={fadeUp}
              custom={1}
            >
              TEZTOP sun&apos;iy intellekt yordamida barcha do&apos;konlarning narx, sifat, reyting va
              boshqa omillarini tahlil qilib sizga eng maqbul mahsulotni tavsiya qiladi.
              Vaqtingizni tejang — aqlli xarid qiling.
            </motion.p>

            <motion.div className="flex flex-wrap items-center justify-start gap-4 mt-8" variants={fadeUp} custom={2}>
              <Link href="/signup" className="btn-primary min-w-[210px] justify-between text-base py-4 px-7 shadow-xl">
                <span>Boshlash — Bepul</span>
                <ArrowRightCircle className="w-5 h-5" />
              </Link>
              <a href="#how-it-works" className="btn-secondary text-base py-4 px-7 bg-white/80 border border-black/10 backdrop-blur-md">
                Qanday ishlaydi?
              </a>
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
