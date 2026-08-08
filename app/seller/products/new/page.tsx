"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Package, Save, Plus, X } from "lucide-react";
import { toast } from "react-hot-toast";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { CATEGORY_FIELDS_BY_SLUG, DEFAULT_CATEGORY_FIELDS } from "@/lib/constants/categoryFields";

export default function NewProductPage() {
  const supabase = createClient();
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<
    { id: string; name: string; name_uz: string; slug?: string }[]
  >([]);

  // Custom manual specs
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([
    { key: "", value: "" },
  ]);

  // Dynamic category fields
  const [categoryFields, setCategoryFields] = useState<any[]>([]);
  const [dynamicSpecs, setDynamicSpecs] = useState<Record<string, string>>({});

  const [images, setImages] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    brand: "",
    model: "",
    category_id: "",
    price: "",
    discount_percent: "0",
    stock_count: "1",
    condition: "new",
    warranty: "",
  });

  useEffect(() => {
    supabase
      .from("categories")
      .select("id, name, name_uz, slug")
      .order("name")
      .then(({ data }) => {
        if (data) setCategories(data);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch category fields when category_id changes
  useEffect(() => {
    if (form.category_id && categories.length > 0) {
      const selectedCategory = categories.find(c => c.id === form.category_id);
      
      let fields: any[] = [];
      if (selectedCategory && selectedCategory.slug) {
        fields = CATEGORY_FIELDS_BY_SLUG[selectedCategory.slug] || DEFAULT_CATEGORY_FIELDS;
      } else {
        fields = DEFAULT_CATEGORY_FIELDS;
      }

      setCategoryFields(fields);
      // Initialize dynamic specs state
      const initial: Record<string, string> = {};
      fields.forEach((field) => {
        initial[field.field_key] = "";
      });
      setDynamicSpecs(initial);
    } else {
      setCategoryFields([]);
      setDynamicSpecs({});
    }
  }, [form.category_id, categories]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const userId = user.id as string;

    const { data: store } = await supabase
      .from("stores")
      .select("id, is_verified")
      .eq("seller_id", userId)
      .single();

    if (!store) return;

    if (!store.is_verified) {
      toast.error("Do'koningiz tasdiqlanmagan. Mahsulot qo'sha olmaysiz.");
      setLoading(false);
      return;
    }

    // Combine manual specs and dynamic specs
    const specifications: Record<string, string> = {};

    // Add dynamic specs (mapping field_name for display purposes if needed, but usually we just store keys or labels)
    // Here we'll store the field_name as the key in the JSONB so it displays nicely
    categoryFields.forEach((field) => {
      const val = dynamicSpecs[field.field_key];
      if (val) {
        specifications[field.field_name] = val;
      }
    });

    // Add manual specs
    specs
      .filter((s) => s.key && s.value)
      .forEach((s) => {
        specifications[s.key] = s.value;
      });

    const { data, error } = await supabase
      .from("products")
      .insert({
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
        specifications:
          Object.keys(specifications).length > 0 ? specifications : null,
      })
      .select()
      .single();

    if (error) {
      toast.error("Xatolik: " + error.message);
      setLoading(false);
      return;
    }

    const newProduct = data;

    // Upload images
    if (images.length > 0 && newProduct) {
      toast.loading(
        t("seller.products.uploadingImages" as any) || "Rasmlar yuklanmoqda...",
        { id: "image-upload" },
      );
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const fileExt = file.name.split(".").pop();
        const fileName = `${newProduct.id}/${Math.random()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(fileName, file);

        if (uploadError) {
          console.error("Error uploading image:", uploadError);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("products").getPublicUrl(fileName);

        await supabase.from("product_images").insert({
          product_id: newProduct.id,
          image_url: publicUrl,
          is_primary: i === 0,
          sort_order: i,
        });
      }
      toast.dismiss("image-upload");
    }

    toast.success(
      t("seller.products.addSuccess" as any) || "Yangi mahsulot qo'shildi!",
    );
    router.push("/seller/products");
    router.refresh();
  };

  return (
    <div className="max-w-2xl">
      <h1
        className="text-2xl font-bold mb-8 flex items-center gap-2"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        <Package className="w-6 h-6" style={{ color: "var(--color-accent)" }} />
        {t("seller.products.new" as any) || "Yangi Mahsulot"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Category Selection */}
        <div className="card space-y-5 border-l-4 border-[var(--color-accent)]">
          <div>
            <h2 className="font-bold text-lg">
              {t("seller.products.category" as any) ||
                "1-Qadam: Kategoriya tanlang"}{" "}
              *
            </h2>
            <p className="text-sm opacity-70 mt-1 mb-4">
              Mahsulot qo'shish uchun avval kategoriyani tanlang. Kategoriya
              asosida tegishli ma'lumotlar so'raladi.
            </p>
            <select
              className="input text-lg font-medium py-3"
              required
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
            >
              <option value="">{t("common.select" as any) || "Tanlang"}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.slug
                    ? t(`category.${c.slug}` as any)
                    : c.name_uz || c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {form.category_id && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Dynamic Category Fields */}
            {categoryFields.length > 0 && (
              <div className="card space-y-5 border-l-4 border-blue-500">
                <h2 className="text-xl font-bold mb-4">
                  {t("seller.newProduct.categorySpecifications" as any) ||
                    "2-Qadam: Kategoriya bo'yicha xususiyatlar"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {categoryFields.map((field) => (
                    <div key={field.id}>
                      <label className="label">
                        {field.field_name} {field.is_required && "*"}
                      </label>
                      {field.field_type === "select" && field.options ? (
                        <select
                          className="input"
                          required={field.is_required}
                          value={dynamicSpecs[field.field_key] || ""}
                          onChange={(e) =>
                            setDynamicSpecs({
                              ...dynamicSpecs,
                              [field.field_key]: e.target.value,
                            })
                          }
                        >
                          <option value="">Tanlang</option>
                          {field.options.map((opt: string) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          className="input"
                          type={
                            field.field_type === "number" ? "number" : "text"
                          }
                          required={field.is_required}
                          value={dynamicSpecs[field.field_key] || ""}
                          onChange={(e) =>
                            setDynamicSpecs({
                              ...dynamicSpecs,
                              [field.field_key]: e.target.value,
                            })
                          }
                          placeholder={field.field_name}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Basic info */}
            <div className="card space-y-5">
              <h2 className="font-bold">
                {t("seller.products.basicInfo" as any) ||
                  "3-Qadam: Asosiy ma'lumotlar"}
              </h2>

              <div>
                <label className="label">
                  {t("seller.products.name" as any) || "Mahsulot nomi *"}
                </label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={
                    t("seller.products.name" as any) ||
                    "Masalan: Apple AirPods Pro 2"
                  }
                />
              </div>

              <div>
                <label className="label">
                  {t("seller.products.description" as any) || "Tavsif"}
                </label>
                <textarea
                  className="input min-h-[100px] resize-y"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder={
                    t("seller.products.description" as any) ||
                    "Mahsulot haqida batafsil..."
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">
                    {t("seller.products.brand" as any) || "Brend"}
                  </label>
                  <input
                    className="input"
                    value={form.brand}
                    onChange={(e) =>
                      setForm({ ...form, brand: e.target.value })
                    }
                    placeholder="Masalan: Apple"
                  />
                </div>
                <div>
                  <label className="label">
                    {t("seller.products.model" as any) || "Model"}
                  </label>
                  <input
                    className="input"
                    value={form.model}
                    onChange={(e) =>
                      setForm({ ...form, model: e.target.value })
                    }
                    placeholder="Masalan: AirPods Pro 2"
                  />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="card space-y-5">
              <h2 className="font-bold">
                {t("seller.products.price" as any) || "Narx va zaxira"}
              </h2>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label">
                    {t("seller.products.price" as any) || "Narx *"}
                  </label>
                  <input
                    className="input"
                    type="number"
                    required
                    min="0"
                    step="100"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="500000"
                  />
                </div>
                <div>
                  <label className="label">
                    {t("seller.products.discount" as any) || "Chegirma %"}
                  </label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={form.discount_percent}
                    onChange={(e) =>
                      setForm({ ...form, discount_percent: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">
                    {t("seller.products.stock" as any) || "Zaxira soni"}
                  </label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={form.stock_count}
                    onChange={(e) =>
                      setForm({ ...form, stock_count: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">
                    {t("seller.products.condition" as any) || "Holati"}
                  </label>
                  <select
                    className="input"
                    value={form.condition}
                    onChange={(e) =>
                      setForm({ ...form, condition: e.target.value })
                    }
                  >
                    <option value="new">
                      {t("seller.products.conditionNew" as any) || "Yangi"}
                    </option>
                    <option value="used">
                      {t("seller.products.conditionUsed" as any) ||
                        "Ishlatilgan"}
                    </option>
                    <option value="refurbished">
                      {t("seller.products.conditionRefurbished" as any) ||
                        "Tiklangan"}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="label">
                    {t("seller.products.warranty" as any) || "Kafolat"}
                  </label>
                  <input
                    className="input"
                    value={form.warranty}
                    onChange={(e) =>
                      setForm({ ...form, warranty: e.target.value })
                    }
                    placeholder="1 yil"
                  />
                </div>
              </div>
            </div>

            {/* Specifications */}
            <div className="card space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">
                  {t("seller.products.specifications" as any) ||
                    "Boshqa xususiyatlar (ixtiyoriy)"}
                </h2>
                <button
                  type="button"
                  onClick={() => setSpecs([...specs, { key: "", value: "" }])}
                  className="text-sm font-medium flex items-center gap-1"
                  style={{ color: "var(--color-accent)" }}
                >
                  <Plus className="w-3 h-3" />{" "}
                  {t("common.add" as any) || "Qo'shish"}
                </button>
              </div>
              {specs.map((spec, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <input
                    className="input flex-1"
                    placeholder="Rang, Og'irlik, ..."
                    value={spec.key}
                    onChange={(e) => {
                      const newSpecs = [...specs];
                      newSpecs[i].key = e.target.value;
                      setSpecs(newSpecs);
                    }}
                  />
                  <input
                    className="input flex-1"
                    placeholder="Qora, 1.5kg, ..."
                    value={spec.value}
                    onChange={(e) => {
                      const newSpecs = [...specs];
                      newSpecs[i].value = e.target.value;
                      setSpecs(newSpecs);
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

            {/* Images */}
            <div className="card space-y-5">
              <h2 className="font-bold">
                {t("seller.products.images" as any) || "Rasmlar"}
              </h2>
              <div>
                <label className="label border-2 border-dashed border-gray-300 p-8 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                  <Plus className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-500 font-medium">
                    {t("seller.products.addImage" as any) ||
                      "Yangi rasm qo'shish (Max 5 MB)"}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    multiple
                    accept="image/jpeg, image/png, image/webp"
                    onChange={(e) => {
                      if (e.target.files) {
                        const newFiles = Array.from(e.target.files);

                        const validFiles = newFiles.filter((f) => {
                          if (f.size > 5 * 1024 * 1024) {
                            toast.error(`${f.name} hajmi 5MB dan katta`);
                            return false;
                          }
                          if (
                            ![
                              "image/jpeg",
                              "image/png",
                              "image/webp",
                              "image/jpg",
                            ].includes(f.type)
                          ) {
                            toast.error(
                              `${f.name} noto'g'ri formatda. Faqat JPG, PNG, WEBP`,
                            );
                            return false;
                          }
                          return true;
                        });

                        setImages([...images, ...validFiles]);

                        // Create preview URLs
                        const newUrls = validFiles.map((f) =>
                          URL.createObjectURL(f),
                        );
                        setImageUrls([...imageUrls, ...newUrls]);
                      }
                    }}
                  />
                </label>
              </div>

              {imageUrls.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                  {imageUrls.map((url, i) => (
                    <div
                      key={i}
                      className="relative aspect-square rounded-xl overflow-hidden group"
                    >
                      <img
                        src={url}
                        alt={`Preview ${i}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newImages = [...images];
                          const newUrls = [...imageUrls];
                          newImages.splice(i, 1);
                          newUrls.splice(i, 1);
                          setImages(newImages);
                          setImageUrls(newUrls);
                        }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                          Asosiy
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center"
            >
              <Save className="w-4 h-4" />
              {loading
                ? "..."
                : t("seller.products.save" as any) || "Mahsulot qo'shish"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
