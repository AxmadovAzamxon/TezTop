'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Package, Save, Plus, X } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function NewProductPage() {
  const supabase = createClient()
  const router = useRouter()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<{ id: string; name: string; name_uz: string }[]>([])
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }])
  const [images, setImages] = useState<File[]>([])
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [form, setForm] = useState({
    name: '', description: '', brand: '', model: '', category_id: '',
    price: '', discount_percent: '0', stock_count: '1',
    condition: 'new', warranty: '', barcode: '',
  })

  useEffect(() => {
    supabase.from('categories').select('id, name, name_uz').order('name').then(({ data }) => {
      if (data) setCategories(data)
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { data: claimsData } = await supabase.auth.getClaims()
    if (!claimsData?.claims) return
    const userId = claimsData.claims.sub as string

    const { data: store } = await supabase
      .from('stores')
      .select('id')
      .eq('seller_id', userId)
      .single()

    if (!store) return

    const specifications: Record<string, string> = {}
    specs.filter(s => s.key && s.value).forEach(s => { specifications[s.key] = s.value })

    const { data, error } = await supabase.from('products').insert({
      store_id: store.id,
      name: form.name,
      description: form.description || null,
      brand: form.brand || null,
      model: form.model || null,
      category_id: form.category_id || null,
      price: parseFloat(form.price),
      discount_percent: parseInt(form.discount_percent) || 0,
      stock_count: parseInt(form.stock_count) || 0,
      condition: form.condition,
      warranty: form.warranty || null,
      barcode: form.barcode || null,
      specifications: Object.keys(specifications).length > 0 ? specifications : null,
    }).select().single()

    if (error) {
      toast.error('Xatolik: ' + error.message)
      setLoading(false)
      return
    }

    const newProduct = data

    // Upload images
    if (images.length > 0 && newProduct) {
      toast.loading(t('seller.products.uploadingImages' as any) || 'Rasmlar yuklanmoqda...', { id: 'image-upload' })
      for (let i = 0; i < images.length; i++) {
        const file = images[i]
        const fileExt = file.name.split('.').pop()
        const fileName = `${newProduct.id}/${Math.random()}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('products')
          .upload(fileName, file)

        if (uploadError) {
          console.error('Error uploading image:', uploadError)
          continue
        }

        const { data: { publicUrl } } = supabase.storage
          .from('products')
          .getPublicUrl(fileName)

        await supabase.from('product_images').insert({
          product_id: newProduct.id,
          image_url: publicUrl,
          is_primary: i === 0,
          display_order: i
        })
      }
      toast.dismiss('image-upload')
    }



    toast.success(t('seller.products.addSuccess' as any) || 'Yangi mahsulot qo\'shildi!')
    router.push('/seller/products')
    router.refresh()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
        <Package className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
        {t('seller.products.new' as any) || 'Yangi Mahsulot'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.products.basicInfo' as any) || "Asosiy ma'lumotlar"}</h2>

          <div>
            <label className="label">{t('seller.products.productName' as any) || 'Mahsulot nomi *'}</label>
            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Masalan: Apple AirPods Pro 2" />
          </div>

          <div>
            <label className="label">{t('seller.products.description' as any) || 'Tavsif'}</label>
            <textarea className="input min-h-[100px] resize-y" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder={t('seller.products.descriptionPlaceholder' as any) || 'Mahsulot haqida batafsil...'} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('seller.products.brand' as any) || 'Brend'}</label>
              <input className="input" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} placeholder="Apple" />
            </div>
            <div>
              <label className="label">{t('seller.products.model' as any) || 'Model'}</label>
              <input className="input" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="AirPods Pro 2" />
            </div>
          </div>

          <div>
            <label className="label">{t('home.categories' as any) || 'Kategoriya'}</label>
            <select className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
              <option value="">{t('common.select' as any) || 'Tanlang'}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name_uz || c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Pricing */}
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.products.priceStock' as any) || 'Narx va zaxira'}</h2>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">{t('seller.products.price' as any) || "Narx (so'm) *"}</label>
              <input className="input" type="number" required min="0" step="100" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="500000" />
            </div>
            <div>
              <label className="label">{t('seller.products.discount' as any) || 'Chegirma %'}</label>
              <input className="input" type="number" min="0" max="100" value={form.discount_percent} onChange={e => setForm({ ...form, discount_percent: e.target.value })} />
            </div>
            <div>
              <label className="label">{t('seller.products.stock' as any) || 'Zaxira soni'}</label>
              <input className="input" type="number" min="0" value={form.stock_count} onChange={e => setForm({ ...form, stock_count: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('seller.products.condition' as any) || 'Holati'}</label>
              <select className="input" value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}>
                <option value="new">{t('seller.products.condition.new' as any) || 'Yangi'}</option>
                <option value="used">{t('seller.products.condition.used' as any) || 'Ishlatilgan'}</option>
                <option value="refurbished">{t('seller.products.condition.refurbished' as any) || 'Tiklangan'}</option>
              </select>
            </div>
            <div>
              <label className="label">{t('seller.products.warranty' as any) || 'Kafolat'}</label>
              <input className="input" value={form.warranty} onChange={e => setForm({ ...form, warranty: e.target.value })} placeholder="1 yil" />
            </div>
          </div>

          <div>
            <label className="label">{t('seller.products.barcode' as any) || 'Shtrix-kod'}</label>
            <input className="input" value={form.barcode} onChange={e => setForm({ ...form, barcode: e.target.value })} placeholder="1234567890123" />
          </div>
        </div>

        {/* Images */}
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.products.images' as any) || 'Rasmlar'}</h2>
          <div>
            <label className="label border-2 border-dashed border-gray-300 p-8 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
              <Plus className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-500 font-medium">{t('seller.products.addImage' as any) || "Yangi rasm qo'shish (Max 5 MB)"}</span>
              <input 
                type="file" 
                className="hidden" 
                multiple 
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files) {
                    const newFiles = Array.from(e.target.files)
                    setImages([...images, ...newFiles])
                    
                    // Create preview URLs
                    const newUrls = newFiles.map(f => URL.createObjectURL(f))
                    setImageUrls([...imageUrls, ...newUrls])
                  }
                }} 
              />
            </label>
          </div>
          
          {imageUrls.length > 0 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                  <img src={url} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => {
                      const newImages = [...images]
                      const newUrls = [...imageUrls]
                      newImages.splice(i, 1)
                      newUrls.splice(i, 1)
                      setImages(newImages)
                      setImageUrls(newUrls)
                    }}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">{t('seller.products.form.mainImage' as any) || 'Asosiy'}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Specifications */}
        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{t('seller.products.specifications' as any) || 'Texnik xususiyatlar'}</h2>
            <button
              type="button"
              onClick={() => setSpecs([...specs, { key: '', value: '' }])}
              className="text-sm font-medium flex items-center gap-1"
              style={{ color: 'var(--color-accent)' }}
            >
              <Plus className="w-3 h-3" /> {t('common.add' as any) || "Qo'shish"}
            </button>
          </div>
          {specs.map((spec, i) => (
            <div key={i} className="flex gap-3 items-center">
              <input
                className="input flex-1"
                placeholder={t('seller.products.specKeyPlaceholder' as any) || "Rang, Og'irlik, ..."}
                value={spec.key}
                onChange={e => {
                  const newSpecs = [...specs]
                  newSpecs[i].key = e.target.value
                  setSpecs(newSpecs)
                }}
              />
              <input
                className="input flex-1"
                placeholder={t('seller.products.specValuePlaceholder' as any) || "Qora, 1.5kg, ..."}
                value={spec.value}
                onChange={e => {
                  const newSpecs = [...specs]
                  newSpecs[i].value = e.target.value
                  setSpecs(newSpecs)
                }}
              />
              {specs.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSpecs(specs.filter((_, j) => j !== i))}
                  className="p-2 text-red-400 hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
          <Save className="w-4 h-4" />
          {loading ? (t('common.saving' as any) || "Saqlanmoqda...") : (t('seller.products.add' as any) || "Mahsulot qo'shish")}
        </button>
      </form>
    </div>
  )
}
