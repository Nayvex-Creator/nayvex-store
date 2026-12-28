const products = [
  {id:1,name:"Aero Wireless Headphones",category:"Electronics",price:2450,tag:"FEATURED",art:"🎧"},
  {id:2,name:"Everyday Essential Watch",category:"Fashion",price:1890,tag:"NEW",art:"⌚"},
  {id:3,name:"Minimal Ceramic Vase",category:"Home",price:1250,tag:"CURATED",art:"🏺"},
  {id:4,name:"Glow Skin Care Set",category:"Beauty",price:1650,tag:"POPULAR",art:"🧴"},
  {id:5,name:"Portable Sound Speaker",category:"Electronics",price:3200,tag:"NEW",art:"🔊"},
  {id:6,name:"Classic Street Sneakers",category:"Fashion",price:2850,tag:"FEATURED",art:"👟"},
  {id:7,name:"Soft Ambient Table Lamp",category:"Home",price:2100,tag:"CURATED",art:"💡"},
  {id:8,name:"Daily Care Essentials",category:"Beauty",price:980,tag:"POPULAR",art:"✨"}
];
let cart = JSON.parse(localStorage.getItem("nayvex-cart") || "[]");
const grid = document.getElementById("productGrid");
const taka = n => "৳" + n.toLocaleString("en-BD");
function renderProducts(){
  const term = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const shown = products.filter(p => (category==="All" || p.category===category) && (p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)));
  grid.innerHTML = shown.length ? shown.map(p=>`<article class="product-card"><div class="product-image"><span class="product-tag">${p.tag}</span><span class="product-art">${p.art}</span></div><div class="product-info"><span class="product-category">${p.category.toUpperCase()}</span><h3>${p.name}</h3><div class="product-bottom"><span class="price">${taka(p.price)}</span><button class="add-button" data-add="${p.id}">+ ADD</button></div></div></article>`).join("") : `<p class="muted">No products found. Try another search.</p>`;
}
function saveCart(){localStorage.setItem("nayvex-cart",JSON.stringify(cart));renderCart();}
function renderCart(){
  document.getElementById("cartCount").textContent=cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById("cartTotal").textContent=taka(cart.reduce((s,i)=>s+i.price*i.qty,0));
  const box=document.getElementById("cartItems");
  box.innerHTML=cart.length?cart.map(i=>`<div class="cart-row"><div><strong>${i.name}</strong><small>${taka(i.price)} × ${i.qty}</small></div><div><strong>${taka(i.price*i.qty)}</strong><br><button data-remove="${i.id}">Remove</button></div></div>`).join(""):`<p class="empty-cart">Your bag is waiting for something good.</p>`;
}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1800);}
grid.addEventListener("click",e=>{const id=Number(e.target.dataset.add);if(!id)return;const p=products.find(x=>x.id===id);const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({...p,qty:1});saveCart();toast("Added to your bag");});
document.getElementById("cartItems").addEventListener("click",e=>{const id=Number(e.target.dataset.remove);if(!id)return;cart=cart.filter(x=>x.id!==id);saveCart();});
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("categoryFilter").addEventListener("change",renderProducts);
document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{document.getElementById("categoryFilter").value=b.dataset.category;renderProducts();document.getElementById("shop").scrollIntoView({behavior:"smooth"});}));
const open=()=>{document.body.classList.add("cart-open");document.getElementById("cartDrawer").setAttribute("aria-hidden","false");};
const close=()=>{document.body.classList.remove("cart-open");document.getElementById("cartDrawer").setAttribute("aria-hidden","true");};
document.getElementById("cartOpen").addEventListener("click",open);
document.getElementById("cartClose").addEventListener("click",close);
document.getElementById("backdrop").addEventListener("click",close);
document.getElementById("searchToggle").addEventListener("click",()=>{document.getElementById("searchInput").focus();document.getElementById("shop").scrollIntoView({behavior:"smooth"});});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("categories").scrollIntoView({behavior:"smooth"}));
document.getElementById("checkoutButton").addEventListener("click",()=>toast("Checkout will be connected in Phase 2"));
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
