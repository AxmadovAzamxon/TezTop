'use client'

import { useState, useEffect, use } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Package, Save, Plus, X, ArrowLeft } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const supabase = createClient()
  const router = useRouter()
  const { t } = useLanguage()

  const [initialLoading, setInitialLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<{ id: string; name: string; name_uz: string; slug?: string }[]>([])
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }])
  const [categoryFields, setCategoryFields] = useState<any[]>([])
  const [dynamicSpecs, setDynamicSpecs] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    name: '', description: '', brand: '', model: '', category_id: '',
    price: '', discount_percent: '0', stock_count: '1',
    condition: 'new', warranty: '', is_available: true,
  })

  useEffect(() => {
    async function loadData() {
      // Load categories
      const { data: catData } = await supabase.from('categories').select('id, name, name_uz, slug').order('name')
      if (catData) setCategories(catData)

      // Load product
      const { data: p } = await supabase.from('products').select('*').eq('id', id).single()
      if (p) {
        setForm({
          name: p.name || '',
          description: p.description || '',
          brand: p.brand || '',
          model: p.model || '',
          category_id: p.category_id || '',
          price: p.price?.toString() || '',
          discount_percent: p.discount_percent?.toString() || '0',
          stock_count: p.stock_count?.toString() || '1',
          condition: p.condition || 'new',
          warranty: p.warranty || '',
          is_available: p.is_available ?? true,
        })

        let specsObj: Record<string, string> = {}
        if (p.specifications && typeof p.specifications === 'object') {
          specsObj = p.specifications
        }

        // Fetch category fields if category_id exists
        if (p.category_id) {
          const { data: fieldsData } = await supabase.from('category_fields')
            .select('*')
            .eq('category_id', p.category_id)
            .order('display_order')
            
          if (fieldsData) {
            setCategoryFields(fieldsData)
            const initialDynSpecs: Record<string, string> = {}
            fieldsData.forEach(f => {
              // try to extract from specsObj if it exists, matching either key or name
              const val = specsObj[f.field_name] || specsObj[f.field_key] || ''
              initialDynSpecs[f.field_key] = val
              
              // remove from specsObj so it doesn't appear in manual specs
              delete specsObj[f.field_name]
              delete specsObj[f.field_key]
            })
            setDynamicSpecs(initialDynSpecs)
          }
        }

        // The remaining specs are manual specs
        const manualSpecs = Object.entries(specsObj).map(([key, value]) => ({
          key,
          value: String(value),
        }))
        if (manualSpecs.length > 0) setSpecs(manualSpecs)
      }
      setInitialLoading(false)
    }
    loadData()
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Handle category change to load dynamic fields
  useEffect(() => {
    if (form.category_id && !initialLoading) {
      supabase.from('category_fields')
        .select('*')
        .eq('category_id', form.category_id)
        .order('display_order')
        .then(({ data }) => {
          if (data) {
            setCategoryFields(data)
            const initial: Record<string, string> = {}
            data.forEach(field => {
              // preserve existing if switching back, or empty
              initial[field.field_key] = dynamicSpecs[field.field_key] || ''
            })
            setDynamicSpecs(initial)
          }
        })
    }
  }, [form.category_id, initialLoading]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const specifications: Record<string, string> = {}
    
    // Add dynamic specs
    categoryFields.forEach(field => {
      const val = dynamicSpecs[field.field_key]
      if (val) {
        specifications[field.field_name] = val
      }
    })

    // Add manual specs
    specs.filter(s => s.key && s.value).forEach(s => { specifications[s.key] = s.value })

    const { error } = await supabase.from('products').update({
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
      is_available: form.is_available,
      specifications: Object.keys(specifications).length > 0 ? specifications : null,
    }).eq('id', id)

    if (error) {
      toast.error('Xatolik: ' + error.message)
      setLoading(false)
      return
    }

    toast.success(t('seller.products.addSuccess' as any) || 'Mahsulot ma\'lumotlari yangilandi!')
    router.push('/seller/products')
    router.refresh()
  }

  if (initialLoading) {
    return <div className="text-center py-20 opacity-60">Yuklanmoqda...</div>
  }

  return (
    <div className="max-w-2xl">
      <Link href="/seller/products" className="inline-flex items-center gap-1 text-sm opacity-60 hover:opacity-100 mb-4">
        <ArrowLeft className="w-4 h-4" /> {t('common.back' as any) || 'Orqaga'}
      </Link>

      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
        <Package className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
        {t('seller.products.edit' as any) || 'Mahsulotni Tahrirlash'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Availability toggle */}
        <div className="card flex items-center justify-between p-4">
          <div>
            <span className="font-semibold text-sm">{t('seller.products.availability' as any) || 'Sotuvda mavjudligi'}</span>
            <p className="text-xs opacity-50">{t('seller.products.availabilityDesc' as any) || "Mahsulotni qidiruv natijalarida ko'rsatish yoki yashirish"}</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={e => setForm({ ...form, is_available: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-accent)]"></div>
          </label>
        </div>

        {/* Basic info */}
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.products.basicInfo' as any) || "Asosiy ma'lumotlar"}</h2>

          <div>
            <label className="label">{t('seller.products.productName' as any) || 'Mahsulot nomi *'}</label>
            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>

          <div>
            <label className="label">{t('seller.products.description' as any) || 'Tavsif'}</label>
            <textarea className="input min-h-[100px] resize-y" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('seller.products.brand' as any) || 'Brend'}</label>
              <input className="input" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} />
            </div>
            <div>
              <label className="label">{t('seller.products.model' as any) || 'Model'}</label>
              <input className="input" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">{t('home.categories' as any) || 'Kategoriya'}</label>
            <select className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
              <option value="">{t('common.select' as any) || 'Tanlang'}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.slug ? t(`category.${c.slug}` as any) : (c.name_uz || c.name)}</option>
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
              <input className="input" type="number" required min="0" step="100" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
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
                <option value="new">{t('seller.products.conditionNew' as any) || 'Yangi'}</option>
                <option value="used">{t('seller.products.conditionUsed' as any) || 'Ishlatilgan'}</option>
                <option value="refurbished">{t('seller.products.conditionRefurbished' as any) || 'Tiklangan'}</option>
              </select>
            </div>
            <div>
              <label className="label">{t('seller.products.warranty' as any) || 'Kafolat'}</label>
              <input className="input" value={form.warranty} onChange={e => setForm({ ...form, warranty: e.target.value })} />
            </div>
          </div>

          </div>
        </div>

        {/* Dynamic Category Fields */}
        {categoryFields.length > 0 && (
          <div className="card space-y-5">
            <h2 className="text-xl font-bold mb-4">{t('seller.newProduct.categorySpecifications' as any) || "Kategoriya bo'yicha xususiyatlar"}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categoryFields.map((field) => (
                <div key={field.id}>
                  <label className="label">{field.field_name} {field.is_required && '*'}</label>
                  {field.field_type === 'select' && field.options ? (
                    <select 
                      className="input" 
                      required={field.is_required}
                      value={dynamicSpecs[field.field_key] || ''} 
                      onChange={e => setDynamicSpecs({ ...dynamicSpecs, [field.field_key]: e.target.value })}
                    >
                      <option value="">Tanlang</option>
                      {field.options.map((opt: string) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input 
                      className="input" 
                      type={field.field_type === 'number' ? 'number' : 'text'}
                      required={field.is_required}
                      value={dynamicSpecs[field.field_key] || ''} 
                      onChange={e => setDynamicSpecs({ ...dynamicSpecs, [field.field_key]: e.target.value })}
                      placeholder={field.field_name}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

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
                placeholder={t('seller.products.specKeyPlaceholder' as any) || "Xususiyat (masalan: Rang)"}
                value={spec.key}
                onChange={e => {
                  const newSpecs = [...specs]
                  newSpecs[i].key = e.target.value
                  setSpecs(newSpecs)
                }}
              />
              <input
                className="input flex-1"
                placeholder={t('seller.products.specValuePlaceholder' as any) || "Qiymat (masalan: Qora)"}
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
          {loading ? "..." : (t('seller.products.saveChanges' as any) || "O'zgarishlarni saqlash")}
        </button>
      </form>
    </div>
  )
}
