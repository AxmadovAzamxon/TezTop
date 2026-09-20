'use client'

import { useState, useEffect, use } from 'react'
import { createClient } from '@/lib/supabase/client'
import { isActiveCategory } from '@/lib/utils/categories'
import { useRouter } from 'next/navigation'
import { Package, Save, Plus, X, ArrowLeft, Tag } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

import { useLanguage } from '@/lib/i18n/LanguageContext'
import { CATEGORY_FIELDS_BY_SLUG, DEFAULT_CATEGORY_FIELDS } from "@/lib/constants/categoryFields";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const supabase = createClient()
  const router = useRouter()
  const { t } = useLanguage()


  const [initialLoading, setInitialLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [storeId, setStoreId] = useState<string>('')
  const [categories, setCategories] = useState<{ id: string; name: string; name_uz: string; slug?: string }[]>([])
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }])
  const [categoryFields, setCategoryFields] = useState<any[]>([])
  const [dynamicSpecs, setDynamicSpecs] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    name: '', description: '', brand: '', model: '', category_id: '',
    price: '', discount_percent: '0', stock_count: '1',
    condition: 'new', warranty: '', is_available: true,
  })
  
  // Image states
  const [existingImages, setExistingImages] = useState<any[]>([])
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([])
  const [stockAdd, setStockAdd] = useState('')
  const [stockSub, setStockSub] = useState('')
  const [newImages, setNewImages] = useState<File[]>([])
  const [newImageUrls, setNewImageUrls] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: store } = await supabase.from('stores').select('id').eq('seller_id', user.id).maybeSingle()
      if (!store) {
        router.push('/seller/dashboard')
        return
      }

      // Load categories
      const { data: catData } = await supabase.from('categories').select('id, name, name_uz, slug').in('slug', ['clothing', 'electronics', 'phones-tablets']).order('name')
      if (catData) setCategories(catData)

      setStoreId(store.id)

      // Load product
      const { data: p } = await supabase.from('products').select('*').eq('id', id).eq('store_id', store.id).single()
      if (!p) {
        toast.error("Mahsulot topilmadi yoki sizga tegishli emas")
        router.push('/seller/products')
        return
      }
      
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

        // Fetch existing images
        const { data: imgData } = await supabase.from('product_images').select('*').eq('product_id', id).order('sort_order')
        if (imgData) {
          setExistingImages(imgData)
        }

        // Load existing tags
        if (p.tags && Array.isArray(p.tags)) {
          setTags(p.tags)
        }

        let specsObj: Record<string, string> = {}
        if (p.specifications && typeof p.specifications === 'object') {
          specsObj = p.specifications
        }

        // Fetch category fields if category_id exists
        if (p.category_id && catData) {
          const selectedCategory = catData.find(c => c.id === p.category_id);
          
          let fieldsData: any[] = [];
          if (selectedCategory && selectedCategory.slug) {
            fieldsData = CATEGORY_FIELDS_BY_SLUG[selectedCategory.slug] || DEFAULT_CATEGORY_FIELDS;
          } else {
            fieldsData = DEFAULT_CATEGORY_FIELDS;
          }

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
    if (form.category_id && !initialLoading && categories.length > 0) {
      const selectedCategory = categories.find(c => c.id === form.category_id);
      
      let fields: any[] = [];
      if (selectedCategory && selectedCategory.slug) {
        fields = CATEGORY_FIELDS_BY_SLUG[selectedCategory.slug] || DEFAULT_CATEGORY_FIELDS;
      } else {
        fields = DEFAULT_CATEGORY_FIELDS;
      }

      setCategoryFields(fields)
      const initial: Record<string, string> = {}
      fields.forEach(field => {
        // preserve existing if switching back, or empty
        initial[field.field_key] = dynamicSpecs[field.field_key] || ''
      })
      setDynamicSpecs(initial)
    }
  }, [form.category_id, initialLoading, categories]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const remainingImages = existingImages.filter(img => !imagesToDelete.includes(img.id)).length;
    if (remainingImages + newImages.length === 0) {
      toast.error(t('seller.products.imageKeepOne' as any) || "Iltimos, kamida bitta rasm qoldiring yoki yuklang.");
      setLoading(false);
      return;
    }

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
      tags: tags.length > 0 ? tags : [],
    }).eq('id', id).eq('store_id', storeId)

    if (error) {
      toast.error('Xatolik: ' + error.message)
      setLoading(false)
      return
    }

    // Handle Image Deletions
    if (imagesToDelete.length > 0) {
      // Delete from storage
      const { data: filesToDelete } = await supabase.from('product_images').select('image_url').in('id', imagesToDelete)
      if (filesToDelete) {
        const filePaths = filesToDelete.map(f => {
          const urlParts = f.image_url.split('/')
          return `${id}/${urlParts[urlParts.length - 1]}`
        })
        if (filePaths.length > 0) {
          await supabase.storage.from('products').remove(filePaths)
        }
      }
      // Delete from DB
      await supabase.from('product_images').delete().in('id', imagesToDelete)
    }

    // Handle New Image Uploads
    if (newImages.length > 0) {
      toast.loading('Yangi rasmlar yuklanmoqda...', { id: 'image-upload' })
      const currentImageCount = existingImages.filter(img => !imagesToDelete.includes(img.id)).length

      let uploadedUrls: string[] = [];
      for (let i = 0; i < newImages.length; i++) {
        const file = newImages[i];
        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('products')
          .upload(fileName, file);
          
        if (uploadError) {
          console.error("Storage upload error:", uploadError);
          toast.error(`Rasm yuklashda xatolik: ${uploadError.message}`);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('products')
          .getPublicUrl(fileName);
          
        uploadedUrls.push(publicUrl);
      }
      
      if (uploadedUrls.length > 0) {
        for (let i = 0; i < uploadedUrls.length; i++) {
          await supabase.from('product_images').insert({
            product_id: id,
            image_url: uploadedUrls[i],
            is_primary: currentImageCount === 0 && i === 0,
            sort_order: currentImageCount + i
          })
        }
      }
      toast.dismiss('image-upload')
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
            <label className="label">{t('seller.products.productName' as any) || 'Mahsulot nomi'} *</label>
            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>

          <div>
            <label className="label">{t('seller.products.description' as any) || 'Tavsif'} *</label>
            <textarea required className="input min-h-[100px] resize-y" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div>
            <label className="label">{t('home.categories' as any) || 'Kategoriya'}</label>
            <select className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
              <option value="">{t('common.select' as any) || 'Tanlang'}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id} disabled={!isActiveCategory(c.slug || '')}>
                  {c.slug ? t(`category.${c.slug}` as any) : (c.name_uz || c.name)}
                  {!isActiveCategory(c.slug || '') ? " (Yaqinda)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Tags input */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              Teglar (Qidiruv uchun kalit so'zlar)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
                  style={{ background: 'var(--color-accent)', color: 'white' }}
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((_, idx) => idx !== i))}
                    className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
                    e.preventDefault()
                    const newTag = tagInput.trim().toLowerCase().replace(/,/g, '')
                    if (newTag && !tags.includes(newTag)) {
                      setTags([...tags, newTag])
                    }
                    setTagInput('')
                  }
                }}
                placeholder="Masalan: iphone, telefon, apple... (Enter bosing)"
              />
              <button
                type="button"
                onClick={() => {
                  if (tagInput.trim()) {
                    const newTag = tagInput.trim().toLowerCase().replace(/,/g, '')
                    if (newTag && !tags.includes(newTag)) {
                      setTags([...tags, newTag])
                    }
                    setTagInput('')
                  }
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{ background: 'var(--color-accent)', color: 'white' }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs opacity-50 mt-1.5">
              Har bir tegni kiritib Enter bosing. Teglar qidiruv natijalarini yaxshilaydi.
            </p>
          </div>
        </div>

        {/* Dynamic Category Fields */}
        {categoryFields.length > 0 && (
          <div className="card space-y-5">
            <h2 className="font-bold">{t('seller.products.specifications' as any) || 'Xususiyatlar'}</h2>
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

        {/* Pricing */}
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.products.priceStock' as any) || 'Narx va zaxira'}</h2>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">{t('seller.products.price' as any) || "Narx (so'm)"} *</label>
              <input className="input" type="number" required min="0" step="100" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <label className="label">{t('seller.products.discount' as any) || 'Chegirma %'} *</label>
              <input className="input" type="number" required min="0" max="100" value={form.discount_percent} onChange={e => setForm({ ...form, discount_percent: e.target.value })} />
            </div>
            <div>
              <label className="label">{t('seller.products.stock' as any) || 'Zaxira soni'} *</label>
              <input className="input mb-2" type="number" required min="0" value={form.stock_count} onChange={e => setForm({ ...form, stock_count: e.target.value })} />
              
              <div className="flex gap-2">
                <div className="flex-1 flex items-center border border-red-200 bg-red-50/50 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-red-500/20">
                  <input 
                    type="number" 
                    min="1"
                    placeholder={t('seller.products.sold' as any) || "Sotildi"} 
                    className="w-full px-3 py-1.5 text-sm bg-transparent outline-none text-red-900 placeholder:text-red-300"
                    value={stockSub}
                    onChange={e => setStockSub(e.target.value)}
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!stockSub) return;
                      const val = parseInt(stockSub) || 0;
                      const current = parseInt(form.stock_count.toString() || '0');
                      setForm({ ...form, stock_count: Math.max(0, current - val).toString() });
                      setStockSub('');
                    }} 
                    className="bg-red-100 text-red-700 px-3 py-1.5 text-sm font-bold hover:bg-red-200 transition-colors"
                  >
                    -
                  </button>
                </div>

                <div className="flex-1 flex items-center border border-green-200 bg-green-50/50 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-green-500/20">
                  <input 
                    type="number" 
                    min="1"
                    placeholder={t('seller.products.arrived' as any) || "Keldi"} 
                    className="w-full px-3 py-1.5 text-sm bg-transparent outline-none text-green-900 placeholder:text-green-300"
                    value={stockAdd}
                    onChange={e => setStockAdd(e.target.value)}
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!stockAdd) return;
                      const val = parseInt(stockAdd) || 0;
                      const current = parseInt(form.stock_count.toString() || '0');
                      setForm({ ...form, stock_count: (current + val).toString() });
                      setStockAdd('');
                    }} 
                    className="bg-green-100 text-green-700 px-3 py-1.5 text-sm font-bold hover:bg-green-200 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* Images */}
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.products.images' as any) || 'Rasmlar'} *</h2>
          
          {/* Existing Images */}
          {existingImages.filter(img => !imagesToDelete.includes(img.id)).length > 0 && (
            <div className="mb-4">
              <p className="text-sm opacity-60 mb-2">{t('seller.products.currentImages' as any) || 'Joriy rasmlar:'}</p>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {existingImages.filter(img => !imagesToDelete.includes(img.id)).map((img) => (
                  <div key={img.id} className="relative aspect-square rounded-xl overflow-hidden group border border-gray-200">
                    <img src={img.image_url} alt="Product" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setImagesToDelete([...imagesToDelete, img.id])}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {img.is_primary && (
                      <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">{t('common.main' as any) || 'Asosiy'}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="label border-2 border-dashed border-gray-300 p-8 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
              <Plus className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-500 font-medium">{t('seller.products.addImage' as any) || t('seller.products.addImageMax' as any) || "Yangi rasm qo'shish (Max 5 MB)"}</span>
              <input 
                type="file" 
                className="hidden" 
                multiple 
                accept="image/jpeg, image/png, image/webp"
                onChange={(e) => {
                  if (e.target.files) {
                    const newFiles = Array.from(e.target.files)
                    const validFiles = newFiles.filter(f => {
                      if (f.size > 5 * 1024 * 1024) {
                        toast.error(`${f.name} ${t('seller.products.imageSize' as any) || 'hajmi 5MB dan katta'}`)
                        return false
                      }
                      if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(f.type)) {
                        toast.error(`${f.name} ${t('seller.products.imageFormat' as any) || "noto'g'ri formatda. Faqat JPG, PNG, WEBP"}`)
                        return false
                      }
                      return true
                    })
                    setNewImages([...newImages, ...validFiles])
                    const newUrls = validFiles.map(f => URL.createObjectURL(f))
                    setNewImageUrls([...newImageUrls, ...newUrls])
                  }
                }} 
              />
            </label>
          </div>
          
          {newImageUrls.length > 0 && (
            <div className="mt-4">
              <p className="text-sm opacity-60 mb-2">Yangi qo'shiladigan rasmlar:</p>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {newImageUrls.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden group border border-gray-200">
                    <img src={url} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => {
                        const updatedImages = [...newImages]
                        const updatedUrls = [...newImageUrls]
                        updatedImages.splice(i, 1)
                        updatedUrls.splice(i, 1)
                        setNewImages(updatedImages)
                        setNewImageUrls(updatedUrls)
                      }}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
          <Save className="w-4 h-4" />
          {loading ? "..." : (t('seller.products.saveChanges' as any) || "O'zgarishlarni saqlash")}
        </button>
      </form>
    </div>
  )
}
