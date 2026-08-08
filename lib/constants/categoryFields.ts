export type FieldDefinition = {
  id: string;
  field_name: string;
  field_key: string;
  field_type: "select" | "text" | "multiselect";
  is_required: boolean;
  options?: string[];
};

export const CATEGORY_FIELDS_BY_SLUG: Record<string, FieldDefinition[]> = {
  "arts-crafts": [
    { id: "ac1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam (komplekt)", "gramm", "metr"] },
    { id: "ac2", field_name: "Material / Turi", field_key: "material_turi", field_type: "select", is_required: true, options: ["Bo'yoq", "Molbert", "Ip/Yarn", "Biser", "Kanva", "Boshqa"] },
    { id: "ac3", field_name: "Rang", field_key: "rang", field_type: "select", is_required: true, options: ["Qizil", "Ko'k", "Oq", "Qora", "ko'p rangli", "Boshqa"] }
  ],
  "auto-moto": [
    { id: "am1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "litr", "to'plam", "metr"] },
    { id: "am2", field_name: "Mos keluvchi marka/modellari", field_key: "models", field_type: "select", is_required: true, options: ["Chevrolet", "BYD", "Toyota", "Kia", "Lada", "Hyundai", "Boshqa"] },
    { id: "am3", field_name: "Ehtiyot qism holati", field_key: "holati", field_type: "select", is_required: true, options: ["Yangi", "Ishlatilgan (B/U)"] },
    { id: "am4", field_name: "Ishlab chiqaruvchi brend", field_key: "brand", field_type: "text", is_required: true }
  ],
  "beauty-health": [
    { id: "bh1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "ml", "gramm", "to'plam"] },
    { id: "bh2", field_name: "Jins", field_key: "jins", field_type: "select", is_required: true, options: ["Ayollar uchun", "Erkaklar uchun", "Unisex"] },
    { id: "bh3", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Parfumeriya", "Makiyaj", "Teri parvarishi", "Soch parvarishi"] },
    { id: "bh4", field_name: "Hajmi / Og'irligi", field_key: "hajmi", field_type: "select", is_required: true, options: ["30 ml", "50 ml", "100 ml", "200 ml", "500 ml", "Boshqa"] }
  ],
  "books-education": [
    { id: "be1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam (to'plam kitoblar)"] },
    { id: "be2", field_name: "Muqova turi", field_key: "muqova", field_type: "select", is_required: true, options: ["Qattiq muqova", "Yumshoq muqova"] },
    { id: "be3", field_name: "Tili", field_key: "tili", field_type: "select", is_required: true, options: ["O'zbekcha (Lotin)", "O'zbekcha (Kirill)", "Ruscha", "Inglizcha", "Boshqa"] },
    { id: "be4", field_name: "Janri", field_key: "janri", field_type: "select", is_required: true, options: ["Badiiy", "Biznes/Rivojlanish", "Darslik", "Bolalar kitobi", "Diniy", "Boshqa"] }
  ],
  "children": [
    { id: "ch1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam", "juft"] },
    { id: "ch2", field_name: "Yosh toifasi", field_key: "yosh", field_type: "select", is_required: true, options: ["0-6 oy", "6-12 oy", "1-3 yosh", "3-7 yosh", "7+ yosh"] },
    { id: "ch3", field_name: "Jins", field_key: "jins", field_type: "select", is_required: true, options: ["O'g'il bola", "Qiz bola", "Unisex"] },
    { id: "ch4", field_name: "Material", field_key: "material", field_type: "select", is_required: true, options: ["Paxta", "Plastik", "Yog'och", "Yog'och-plastik", "Boshqa"] }
  ],
  "clothing": [
    { id: "cl1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam", "juft"] },
    { id: "cl2", field_name: "Razmer / O'lcham", field_key: "razmer", field_type: "select", is_required: true, options: ["XS", "S", "M", "L", "XL", "XXL", "3XL", "36", "38", "40", "42", "44", "Boshqa"] },
    { id: "cl3", field_name: "Jins", field_key: "jins", field_type: "select", is_required: true, options: ["Erkaklar", "Ayollar", "Bolalar", "Unisex"] },
    { id: "cl4", field_name: "Mavsum", field_key: "mavsum", field_type: "select", is_required: true, options: ["Yozgi", "Qishki", "Bahor/Kuz", "Mavsumsiz (Har mavsumiy)"] },
    { id: "cl5", field_name: "Rangi", field_key: "rang", field_type: "select", is_required: true, options: ["Oq", "Qora", "Ko'k", "Qizil", "Yashil", "Sariq", "Boshqa"] }
  ],
  "computers-laptops": [
    { id: "cp1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam"] },
    { id: "cp2", field_name: "Protsessor (CPU)", field_key: "cpu", field_type: "select", is_required: true, options: ["Intel Core i3", "Intel Core i5", "Intel Core i7", "Intel Core i9", "AMD Ryzen 3", "AMD Ryzen 5", "AMD Ryzen 7", "AMD Ryzen 9", "Apple M1", "Apple M2", "Apple M3", "Boshqa"] },
    { id: "cp3", field_name: "Tezkor xotira (RAM)", field_key: "ram", field_type: "select", is_required: true, options: ["4 GB", "8 GB", "16 GB", "32 GB", "64 GB", "Boshqa"] },
    { id: "cp4", field_name: "Doimiy xotira (SSD/HDD)", field_key: "storage", field_type: "select", is_required: true, options: ["128 GB", "256 GB", "512 GB", "1 TB", "2 TB", "Boshqa"] },
    { id: "cp5", field_name: "Videokarta (GPU)", field_key: "gpu", field_type: "select", is_required: true, options: ["Integrated (O'rnatilgan)", "Nvidia RTX", "Nvidia GTX", "AMD Radeon", "Boshqa"] },
    { id: "cp6", field_name: "Holati", field_key: "holati", field_type: "select", is_required: true, options: ["Yangi", "Ishlatilgan (B/U)"] }
  ],
  "construction-repair": [
    { id: "cr1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["kg", "tonna", "metr", "metr kvadrat (m^2)", "metr kub (m^3)", "dona", "qop", "litr"] },
    { id: "cr2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Quruq aralashmalar", "Bo'yoqlar", "Santexnika", "Elektr jihozlari", "Yog'och/Metal", "Boshqa"] },
    { id: "cr3", field_name: "Qadoq vazni/o'lchami", field_key: "vazni", field_type: "select", is_required: true, options: ["5 kg", "25 kg", "50 kg", "1 metr", "10 metr", "Boshqa"] }
  ],
  "electronics": [
    { id: "el1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam"] },
    { id: "el2", field_name: "Kategoriya turi", field_key: "turi", field_type: "select", is_required: true, options: ["Televizor", "Audio/Kalonka", "Kamera", "Projektor", "Boshqa"] },
    { id: "el3", field_name: "Ekran diagonali (TV uchun)", field_key: "ekran", field_type: "select", is_required: true, options: ["Yo'q", "32\"", "43\"", "50\"", "55\"", "65\"", "75\"+", "Boshqa"] },
    { id: "el4", field_name: "Brend", field_key: "brend", field_type: "text", is_required: true }
  ],
  "food-groceries": [
    { id: "fg1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["kg", "gramm", "litr", "ml", "dona", "quti", "qop"] },
    { id: "fg2", field_name: "Mahsulot shakli", field_key: "shakli", field_type: "select", is_required: true, options: ["Donalab", "Qadoqlangan", "Tortib sotiladigan (Vesovoy)"] },
    { id: "fg3", field_name: "Yaroqlilik muddati / Saqlash rejimi", field_key: "muddat", field_type: "select", is_required: true, options: ["Muzlatilgan", "Salqin joyda", "Tez buziluvchi", "Uzoq muddatli"] },
    { id: "fg4", field_name: "Kategoriya", field_key: "kategoriya", field_type: "select", is_required: true, options: ["Mevalar/Sabzavotlar", "Go'sht/Sut", "Ichimliklar", "Qandolat", "Don mahsulotlari", "Boshqa"] }
  ],
  "furniture": [
    { id: "fn1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam (komplekt)"] },
    { id: "fn2", field_name: "O'lchamlari (Uzunlik x Eni x Balandlik)", field_key: "olcham", field_type: "text", is_required: true },
    { id: "fn3", field_name: "Material", field_key: "material", field_type: "select", is_required: true, options: ["Yog'och (Massiv)", "MDF", "DVP", "Metal", "Plastik", "Boshqa"] },
    { id: "fn4", field_name: "Xona turi", field_key: "xona", field_type: "select", is_required: true, options: ["Mehmonxona", "Yotoqxona", "Oshxona", "Ofis", "Bolalar xonasi", "Boshqa"] }
  ],
  "health-care": [
    { id: "hc1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "quti", "pack (pachka)", "ml"] },
    { id: "hc2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Antiseptik", "Shaxsiy gigiyena", "Tibbiy anjomlar", "Vitaminlar/BFQ", "Boshqa"] },
    { id: "hc3", field_name: "Qadoqdagi miqdori", field_key: "miqdori", field_type: "select", is_required: true, options: ["1 dona", "10 dona", "50 dona", "100 ml", "500 ml", "Boshqa"] }
  ],
  "home-garden": [
    { id: "hg1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "metr", "litr", "kg", "to'plam"] },
    { id: "hg2", field_name: "Yo'nalishi", field_key: "yonalish", field_type: "select", is_required: true, options: ["Bog'dorchilik", "Uy bezaklari", "Yoritish moslamalari", "Tozalash vositalari", "Boshqa"] },
    { id: "hg3", field_name: "Material", field_key: "material", field_type: "select", is_required: true, options: ["Keramika", "Plastik", "Metal", "Shisha", "Tekstil", "Boshqa"] }
  ],
  "home-appliances": [
    { id: "ha1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona"] },
    { id: "ha2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Kir yuvish mashinasi", "Muzlatgich", "Changyutgich", "Konditsioner", "Boshqa"] },
    { id: "ha3", field_name: "Energiya samaradorligi", field_key: "energiya", field_type: "select", is_required: true, options: ["A+++", "A++", "A+", "A", "B", "Boshqa"] },
    { id: "ha4", field_name: "Kafolat muddati", field_key: "kafolat", field_type: "select", is_required: true, options: ["Kafolatsiz", "6 oy", "1 yil", "2 yil", "3 yil"] }
  ],
  "jewelry-watches": [
    { id: "jw1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "gramm", "juft"] },
    { id: "jw2", field_name: "Material", field_key: "material", field_type: "select", is_required: true, options: ["Oltin", "Kumush", "Bijuteriya", "Platina", "Po'lat", "Boshqa"] },
    { id: "jw3", field_name: "Proba (Metall uchun)", field_key: "proba", field_type: "select", is_required: true, options: ["585", "750", "925", "Probasiz"] },
    { id: "jw4", field_name: "Soat mexanizmi", field_key: "mexanizm", field_type: "select", is_required: true, options: ["Kvars (Batareya)", "Mexanik", "Smart (Aqlli)", "Yo'q"] },
    { id: "jw5", field_name: "Uzuk/Bilezik o'lchami", field_key: "olcham", field_type: "select", is_required: true, options: ["15", "16", "17", "18", "19", "20", "Boshqa", "Yo'q"] }
  ],
  "kitchen-appliances": [
    { id: "ka1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam"] },
    { id: "ka2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Mikroto'lqinli pech", "Blender", "Kofe mashinasi", "Gaz plita", "Elektr choynak", "Boshqa"] },
    { id: "ka3", field_name: "Quvvati (Watt)", field_key: "quvvat", field_type: "select", is_required: true, options: ["500 W", "1000 W", "1500 W", "2000 W+", "Boshqa"] },
    { id: "ka4", field_name: "Hajmi (Litr)", field_key: "hajm", field_type: "select", is_required: true, options: ["1L", "1.5L", "2L", "5L", "20L+", "Boshqa"] }
  ],
  "musical-instruments": [
    { id: "mi1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam"] },
    { id: "mi2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Torli (Gitar, Dutor)", "Klavishli (Pianino, Sintezator)", "Zarbli (Baraban)", "Puflama", "Boshqa"] },
    { id: "mi3", field_name: "Holati", field_key: "holati", field_type: "select", is_required: true, options: ["Yangi", "Ishlatilgan (B/U)"] }
  ],
  "pet-supplies": [
    { id: "ps1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["kg", "gramm", "dona", "litr", "pachka"] },
    { id: "ps2", field_name: "Qaysi hayvon uchun", field_key: "hayvon", field_type: "select", is_required: true, options: ["Kuchuklar", "Mushuklar", "Qushlar", "Baliqlar", "Kemiruvchilar", "Boshqa"] },
    { id: "ps3", field_name: "Tovar turi", field_key: "turi", field_type: "select", is_required: true, options: ["Ozuqa (Korm)", "O'yinchoq", "Parvarish/Gigiyena", "Aksessuar", "Boshqa"] }
  ],
  "phones-tablets": [
    { id: "pt1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona"] },
    { id: "pt2", field_name: "Brend", field_key: "brend", field_type: "select", is_required: true, options: ["Apple", "Samsung", "Xiaomi", "Honor", "Vivo", "Realme", "Boshqa"] },
    { id: "pt3", field_name: "Doimiy xotira (ROM)", field_key: "rom", field_type: "select", is_required: true, options: ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB", "Boshqa"] },
    { id: "pt4", field_name: "Tezkor xotira (RAM)", field_key: "ram", field_type: "select", is_required: true, options: ["4 GB", "6 GB", "8 GB", "12 GB", "16 GB", "Boshqa"] },
    { id: "pt5", field_name: "Holati", field_key: "holati", field_type: "select", is_required: true, options: ["Yangi", "Ishlatilgan (B/U)"] }
  ],
  "shoes": [
    { id: "sh1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["juft"] },
    { id: "sh2", field_name: "Poyabzal o'lchami (Razmer)", field_key: "razmer", field_type: "select", is_required: true, options: ["35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "Boshqa"] },
    { id: "sh3", field_name: "Jins", field_key: "jins", field_type: "select", is_required: true, options: ["Erkaklar", "Ayollar", "Bolalar"] },
    { id: "sh4", field_name: "Mavsum", field_key: "mavsum", field_type: "select", is_required: true, options: ["Yozgi", "Qishki", "Mavsumsiz (Krossovka/Tufli)", "Bahor/Kuz"] },
    { id: "sh5", field_name: "Material", field_key: "material", field_type: "select", is_required: true, options: ["Tabiiy charm (Koja)", "Zamsh", "Tekstil", "Kesh/Sintetika", "Boshqa"] }
  ],
  "sports-outdoors": [
    { id: "so1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam", "juft"] },
    { id: "so2", field_name: "Yo'nalishi", field_key: "yonalish", field_type: "select", is_required: true, options: ["Velosport", "Fitnes/Trenajer", "Futbol/Jamoaviy", "Kamping/Turizm", "Boshqa"] },
    { id: "so3", field_name: "O'lcham / Rama / Diametr", field_key: "olcham", field_type: "select", is_required: true, options: ["S", "M", "L", "26 g'ildirak", "27.5 g'ildirak", "29 g'ildirak", "Boshqa"] }
  ],
  "stationery-office": [
    { id: "st1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "quti", "pack (reka)", "to'plam"] },
    { id: "st2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Qog'oz mahsulotlari", "Yozuv qurollari", "Papka/Fayllar", "Ofis mebeli/Jihozlari", "Boshqa"] },
    { id: "st3", field_name: "Qog'oz formati", field_key: "format", field_type: "select", is_required: true, options: ["Yo'q", "A4", "A3", "A5", "Boshqa"] }
  ],
  "toys-games": [
    { id: "tg1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "to'plam"] },
    { id: "tg2", field_name: "Turi", field_key: "turi", field_type: "select", is_required: true, options: ["Nastolny o'yinlar", "Konstruktor (Lego)", "Pultli o'yinchoqlar", "Yumshoq o'yinchoqlar", "Boshqa"] },
    { id: "tg3", field_name: "Yoshi", field_key: "yoshi", field_type: "select", is_required: true, options: ["0-3 yosh", "3-6 yosh", "6-12 yosh", "12+ yosh"] }
  ]
};

export const DEFAULT_CATEGORY_FIELDS: FieldDefinition[] = [
  { id: "def1", field_name: "O'lchov birligi", field_key: "unit", field_type: "select", is_required: true, options: ["dona", "kg", "metr", "litr", "to'plam"] },
  { id: "def2", field_name: "Turi", field_key: "turi", field_type: "text", is_required: true }
];
