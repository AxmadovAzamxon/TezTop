const url = "https://yebvsglyyltlhfuvkmht.supabase.co/rest/v1/products?select=*";
const key = "sb_publishable_8Pw5LDbZ4BJELECeaRr1YA_sV63m-BM";

fetch(url, {
  headers: {
    'apikey': key,
    'Authorization': 'Bearer ' + key
  }
}).then(res => res.json()).then(data => console.log("PRODUCTS:", data));
