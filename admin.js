
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = id => document.getElementById(id);

let activeTab = "sellers";
let isAdmin = false;

const safe = v =>
  String(v ?? "—").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

function show(id) {
  ["loading", "denied", "login", "dashboard"].forEach(x => {
    $(x).classList.toggle("hidden", x !== id);
  });
}

async function checkAccess() {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    show("login");
    $("logout").classList.add("hidden");
    return;
  }

  $("logout").classList.remove("hidden");

  const { data, error: rpcError } =
    await supabase.rpc("is_nayvex_admin");

  if (rpcError || data !== true) {
    show("denied");
    return;
  }

  isAdmin = true;
  show("dashboard");
  await loadAll();
}

$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();

  $("loginMessage").textContent = "Signing in…";

  const { error } = await supabase.auth.signInWithPassword({
    email: $("email").value.trim(),
    password: $("password").value
  });

  if (error) {
    $("loginMessage").textContent = error.message;
    return;
  }

  await checkAccess();
});

$("logout").addEventListener("click", async () => {
  await supabase.auth.signOut();
  location.reload();
});

$("refresh").addEventListener("click", () => loadAll());

document.querySelectorAll(".tab").forEach(b => {
  b.addEventListener("click", () => {
    activeTab = b.dataset.tab;

    document.querySelectorAll(".tab").forEach(x => {
      x.classList.toggle("active", x === b);
    });

    renderCurrent();
  });
});

let rows = {
  sellers: [],
  products: [],
  orders: []
};

async function loadAll() {
  if (!isAdmin) return;

  $("status").textContent = "Loading…";

  const results = await Promise.all([
    supabase
      .from("sellers")
      .select("id,user_id,store_name,description,status,created_at")
      .order("created_at", { ascending: false }),

    supabase
      .from("products")
      .select("id,name,price,category,status,stock")
      .order("id", { ascending: false }),

    supabase
      .from("orders")
      .select("id,total_amount,status,created_at")
      .order("created_at", { ascending: false })
  ]);

  const names = ["sellers", "products", "orders"];

  for (let i = 0; i < 3; i++) {
    if (results[i].error) {
      $("status").textContent =
        "Could not load " + names[i] + ": " +
        results[i].error.message;
      return;
    }

    rows[names[i]] = results[i].data || [];
  }

  $("sellerCount").textContent = rows.sellers.length;
  $("productCount").textContent = rows.products.length;
  $("orderCount").textContent = rows.orders.length;

  $("status").textContent = "Data updated";

  renderCurrent();
}

function renderCurrent() {
  const configs = {
    sellers: {
      title: "Seller applications",
      head: ["STORE", "DESCRIPTION", "STATUS", "ACTIONS"],
      body: r => `
        <td>${safe(r.store_name)}</td>
        <td>${safe(r.description)}</td>
        <td>${safe(r.status)}</td>
        <td>
          ${
            r.status === "pending"
              ? `<button data-approve="${safe(r.id)}">Approve</button>
                 <button class="reject" data-reject="${safe(r.id)}">Reject</button>`
              : "—"
          }
        </td>
      `
    },

    products: {
      title: "Products",
      head: ["PRODUCT", "CATEGORY", "PRICE", "STOCK", "STATUS"],
      body: r => `
        <td>${safe(r.name)}</td>
        <td>${safe(r.category)}</td>
        <td>৳${safe(r.price)}</td>
        <td>${safe(r.stock)}</td>
        <td>${safe(r.status)}</td>
      `
    },

    orders: {
      title: "Orders",
      head: ["ORDER ID", "TOTAL", "STATUS", "DATE"],
      body: r => `
        <td>${safe(r.id)}</td>
        <td>৳${safe(r.total_amount)}</td>
        <td>${safe(r.status)}</td>
        <td>${safe(r.created_at)}</td>
      `
    }
  };

  const c = configs[activeTab];

  $("tableTitle").textContent = c.title;

  $("thead").innerHTML =
    "<tr>" + c.head.map(x => `<th>${x}</th>`).join("") + "</tr>";

  $("tbody").innerHTML = rows[activeTab].length
    ? rows[activeTab].map(r => `<tr>${c.body(r)}</tr>`).join("")
    : `<tr><td colspan="${c.head.length}">No records found.</td></tr>`;
}

$("tbody").addEventListener("click", async e => {
  const approve = e.target.dataset.approve;
  const reject = e.target.dataset.reject;
  const id = approve || reject;

  if (!id) return;

  const status = approve ? "approved" : "rejected";

  if (!confirm(`Are you sure you want to ${status} this seller?`)) {
    return;
  }

  $("status").textContent = "Updating…";

  const { error } = await supabase
    .from("sellers")
    .update({ status })
    .eq("id", id);

  if (error) {
    $("status").textContent = "Update failed: " + error.message;
    return;
  }

  await loadAll();
});

checkAccess();
