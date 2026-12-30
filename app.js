import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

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


// NAYVEX customer authentication
const authOverlay = document.getElementById("authOverlay");
const authForm = document.getElementById("authForm");
const authMessage = document.getElementById("authMessage");
const authNameField = document.getElementById("nameField");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authSubmit = document.getElementById("authSubmit");
const accountState = document.getElementById("accountState");
let authMode = "login";

function setAuthMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.classList.toggle("error", isError);
}
function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  authNameField.classList.toggle("hidden", !signup);
  authName.required = signup;
  document.getElementById("loginTab").classList.toggle("active", !signup);
  document.getElementById("signupTab").classList.toggle("active", signup);
  document.getElementById("authTitle").innerHTML = signup ? "Create your <em>account.</em>" : "Welcome <em>back.</em>";
  document.getElementById("authSubtitle").textContent = signup ? "Join NAYVEX and create your customer account." : "Sign in to continue to your account.";
  authSubmit.textContent = signup ? "Create account ↗" : "Login ↗";
  authPassword.autocomplete = signup ? "new-password" : "current-password";
  setAuthMessage("");
}
function openAuth() {
  authOverlay.classList.add("visible");
  authOverlay.setAttribute("aria-hidden", "false");
  refreshAccount();
}
function closeAuth() {
  authOverlay.classList.remove("visible");
  authOverlay.setAttribute("aria-hidden", "true");
}
async function refreshAccount() {
  const { data: { user } } = await supabase.auth.getUser();
  const signedIn = Boolean(user);
  authForm.classList.toggle("hidden", signedIn);
  document.querySelector(".auth-tabs").classList.toggle("hidden", signedIn);
  accountState.classList.toggle("hidden", !signedIn);
  document.getElementById("accountEmail").textContent = signedIn ? `Signed in as ${user.email}` : "";
  if (signedIn) {
    document.getElementById("authTitle").innerHTML = "Your <em>account.</em>";
    document.getElementById("authSubtitle").textContent = "You are signed in to NAYVEX.";
    setAuthMessage("");
  } else {
    setAuthMode("login");
  }
  const accountButton = document.getElementById("accountOpen");
  accountButton.textContent = signedIn ? "My account" : "Account";
}

document.getElementById("accountOpen").addEventListener("click", openAuth);
document.getElementById("authClose").addEventListener("click", closeAuth);
authOverlay.addEventListener("click", e => { if (e.target === authOverlay) closeAuth(); });
document.getElementById("loginTab").addEventListener("click", () => setAuthMode("login"));
document.getElementById("signupTab").addEventListener("click", () => setAuthMode("signup"));

authForm.addEventListener("submit", async e => {
  e.preventDefault();
  authSubmit.disabled = true;
  setAuthMessage(authMode === "signup" ? "Creating your account…" : "Signing in…");
  try {
    if (authMode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail.value.trim(),
        password: authPassword.value,
        options: {
          data: { full_name: authName.value.trim() },
          emailRedirectTo: window.location.origin + window.location.pathname
        }
      });
      if (error) throw error;
      if (data.session) {
        setAuthMessage("Account created successfully. You are now signed in.");
        await refreshAccount();
      } else {
        setAuthMessage("Registration submitted. Check your email and confirm your account before logging in.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: authEmail.value.trim(), password: authPassword.value });
      if (error) throw error;
      setAuthMessage("Login successful.");
      await refreshAccount();
    }
  } catch (error) {
    setAuthMessage(error.message || "Something went wrong. Please try again.", true);
  } finally {
    authSubmit.disabled = false;
  }
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) setAuthMessage(error.message, true);
  else {
    await refreshAccount();
    setAuthMessage("You have logged out successfully.");
  }
});

supabase.auth.onAuthStateChange(() => { refreshAccount(); });
refreshAccount();
