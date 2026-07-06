import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const COOK_PROFILE = {
  name: "Daksh Gupta", avatar: "DG", city: "New Delhi",
  joined: "March 2025", rating: 4.9, reviews: 312,
  specialty: "North Indian", status: "active",
  earnings: { today: 840, week: 5420, month: 18750, growth: 23 },
  orders: { today: 9, week: 58, month: 201, pending: 3 },
  topItems: [
    { name: "Rajma Chawal", sold: 89, revenue: 8010, trend: "+12%" },
    { name: "Dal Tadka + Roti", sold: 74, revenue: 5920, trend: "+8%" },
    { name: "Paneer Butter Masala", sold: 52, revenue: 6240, trend: "+21%" },
    { name: "Aloo Gobi + Rice", sold: 31, revenue: 2170, trend: "-3%" },
  ],
  weeklyRevenue: [620, 740, 890, 760, 1020, 850, 540],
  recentOrders: [
    { id: "#2841", customer: "Rahul M.", item: "Dal Tadka + Roti", time: "12:42 PM", status: "delivered", amount: 80 },
    { id: "#2840", customer: "Priya S.", item: "Paneer Butter Masala", time: "12:18 PM", status: "delivered", amount: 120 },
    { id: "#2839", customer: "Aditya K.", item: "Rajma Chawal", time: "11:55 AM", status: "preparing", amount: 90 },
    { id: "#2838", customer: "Meera R.", item: "Dal Tadka + Roti", time: "11:30 AM", status: "preparing", amount: 80 },
    { id: "#2837", customer: "Siddharth V.", item: "Aloo Gobi + Rice", time: "11:10 AM", status: "pending", amount: 70 },
  ],
};

const INITIAL_MENU = [
  { id: 1, name: "Dal Tadka + 2 Roti", category: "Lunch", price: 80, cost: 32, veg: true, available: true, allergens: [], desc: "Slow-cooked yellow dal tempered with ghee and cumin, served with fresh rotis", prepTime: 20, calories: 380 },
  { id: 2, name: "Paneer Butter Masala + Rice", category: "Lunch", price: 120, cost: 52, veg: true, available: true, allergens: ["dairy"], desc: "Rich tomato-cashew gravy with cottage cheese, paired with steamed basmati", prepTime: 25, calories: 520 },
  { id: 3, name: "Rajma Chawal", category: "Lunch", price: 90, cost: 35, veg: true, available: true, allergens: [], desc: "Slow-cooked kidney beans in North Indian spices, served with jeera rice", prepTime: 30, calories: 450 },
  { id: 4, name: "Aloo Gobi + Rice", category: "Lunch", price: 70, cost: 28, veg: true, available: false, allergens: [], desc: "Dry-roasted potato and cauliflower with turmeric and coriander", prepTime: 25, calories: 320 },
  { id: 5, name: "Chicken Curry + Rice", category: "Dinner", price: 160, cost: 78, veg: false, available: true, allergens: [], desc: "Home-style chicken curry simmered in whole spices and onion gravy", prepTime: 35, calories: 580 },
  { id: 6, name: "Masala Chai + Snack", category: "Breakfast", price: 50, cost: 18, veg: true, available: true, allergens: ["dairy"], desc: "Ginger-cardamom tea served with seasonal namkeen", prepTime: 10, calories: 180 },
];

const CITIES = [
  { id: 1, name: "Gurugram", state: "Haryana", cooks: 480, customers: 12400, revenue: 8.4, status: "active", growth: 34, lat: 28.46, lng: 77.02, color: "#1D9E75" },
  { id: 2, name: "Delhi", state: "Delhi", cooks: 320, customers: 9800, revenue: 6.1, status: "active", growth: 28, lat: 28.61, lng: 77.21, color: "#1D9E75" },
  { id: 3, name: "Noida", state: "UP", cooks: 190, customers: 5200, revenue: 3.2, status: "active", growth: 41, lat: 28.54, lng: 77.39, color: "#1D9E75" },
  { id: 4, name: "Bengaluru", state: "Karnataka", cooks: 85, customers: 2100, revenue: 1.4, status: "launching", growth: 0, lat: 12.97, lng: 77.59, color: "#EF9F27" },
  { id: 5, name: "Pune", state: "Maharashtra", cooks: 40, customers: 880, revenue: 0.6, status: "launching", growth: 0, lat: 18.52, lng: 73.86, color: "#EF9F27" },
  { id: 6, name: "Hyderabad", state: "Telangana", cooks: 0, customers: 0, revenue: 0, status: "planned", growth: 0, lat: 17.39, lng: 78.49, color: "#D3D1C7" },
  { id: 7, name: "Chennai", state: "Tamil Nadu", cooks: 0, customers: 0, revenue: 0, status: "planned", growth: 0, lat: 13.08, lng: 80.27, color: "#D3D1C7" },
  { id: 8, name: "Mumbai", state: "Maharashtra", cooks: 0, customers: 0, revenue: 0, status: "planned", growth: 0, lat: 19.08, lng: 72.88, color: "#D3D1C7" },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CATEGORIES = ["All", "Breakfast", "Lunch", "Dinner"];
const ALLERGEN_LIST = ["dairy", "gluten", "nuts", "eggs", "soy"];

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────

const SF = { fontFamily: "'DM Sans', sans-serif" };
const DISP = { fontFamily: "'Fraunces', serif" };

function Chip({ children, color = "#E1F5EE", text = "#085041", size = 11 }) {
  return (
    <span style={{ background: color, color: text, fontSize: size, padding: "2px 9px", borderRadius: 20, fontWeight: 500, whiteSpace: "nowrap", ...SF }}>
      {children}
    </span>
  );
}

function StatusDot({ status }) {
  const map = { active: "#1D9E75", launching: "#EF9F27", planned: "#B4B2A9", delivered: "#1D9E75", preparing: "#EF9F27", pending: "#378ADD" };
  const labels = { active: "Active", launching: "Launching", planned: "Planned", delivered: "Delivered", preparing: "Preparing", pending: "Pending" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: map[status] || "#B4B2A9", display: "inline-block" }} />
      <span style={{ fontSize: 11, color: "#5F5E5A", ...SF }}>{labels[status] || status}</span>
    </span>
  );
}

function MiniBar({ value, max, color = "#1D9E75" }) {
  return (
    <div style={{ height: 4, background: "#F1EFE8", borderRadius: 4, overflow: "hidden", width: "100%" }}>
      <div style={{ height: "100%", width: `${Math.round((value / max) * 100)}%`, background: color, borderRadius: 4, transition: "width 0.4s" }} />
    </div>
  );
}

function SparkBar({ data, color = "#1D9E75" }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 40 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, background: color, borderRadius: "2px 2px 0 0", opacity: 0.7 + 0.3 * (i / data.length), height: `${Math.round((v / max) * 100)}%`, minHeight: 2 }} />
      ))}
    </div>
  );
}

// ─── MODULE 1: COOK DASHBOARD ─────────────────────────────────────────────────

function CookDashboard() {
  const p = COOK_PROFILE;
  const [activeFilter, setActiveFilter] = useState("today");

  const earningsVal = activeFilter === "today" ? p.earnings.today : activeFilter === "week" ? p.earnings.week : p.earnings.month;
  const ordersVal = activeFilter === "today" ? p.orders.today : activeFilter === "week" ? p.orders.week : p.orders.month;

  return (
    <div style={{ ...SF }}>
      {/* Profile header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "#E1F5EE", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 700, color: "#0F6E56", ...DISP }}>
            {p.avatar}
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, ...DISP, color: "#2C2C2A" }}>{p.name}</h2>
            <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
              <Chip color="#E1F5EE" text="#085041">⭐ {p.rating} · {p.reviews} reviews</Chip>
              <Chip color="#F1EFE8" text="#444441">📍 {p.city}</Chip>
              <Chip color="#F1EFE8" text="#444441">{p.specialty}</Chip>
              <StatusDot status="active" />
            </div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ margin: 0, fontSize: 11, color: "#888780" }}>Member since {p.joined}</p>
          <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", marginTop: 6 }}>
            {["today", "week", "month"].map(f => (
              <button key={f} onClick={() => setActiveFilter(f)} style={{
                padding: "5px 12px", borderRadius: 8, fontSize: 12, cursor: "pointer",
                background: activeFilter === f ? "#1D9E75" : "#F1EFE8",
                color: activeFilter === f ? "#fff" : "#5F5E5A",
                border: "none", fontWeight: 500, ...SF, textTransform: "capitalize",
              }}>{f}</button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Earnings", value: `₹${earningsVal.toLocaleString()}`, sub: `+${p.earnings.growth}% vs last month`, icon: "ti-cash", accent: "#1D9E75", bg: "#E1F5EE" },
          { label: "Orders", value: ordersVal, sub: `${p.orders.pending} pending`, icon: "ti-package", accent: "#185FA5", bg: "#E6F1FB" },
          { label: "Avg Order", value: `₹${Math.round(earningsVal / ordersVal)}`, sub: "per meal", icon: "ti-receipt", accent: "#854F0B", bg: "#FAEEDA" },
          { label: "Rating", value: p.rating, sub: `${p.reviews} verified`, icon: "ti-star", accent: "#712B13", bg: "#FAECE7" },
        ].map(k => (
          <div key={k.label} style={{ background: k.bg, borderRadius: 14, padding: "16px 14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: k.accent, fontWeight: 500 }}>{k.label}</span>
              <i className={`ti ${k.icon}`} style={{ fontSize: 16, color: k.accent }} aria-hidden="true" />
            </div>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: k.accent, ...DISP }}>{k.value}</p>
            <p style={{ margin: "4px 0 0", fontSize: 11, color: k.accent, opacity: 0.7 }}>{k.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Revenue chart */}
        <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 14, padding: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#2C2C2A" }}>Weekly revenue</p>
            <span style={{ fontSize: 11, color: "#1D9E75", fontWeight: 500 }}>↑ {p.earnings.growth}% this month</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80, marginBottom: 8 }}>
            {p.weeklyRevenue.map((v, i) => {
              const max = Math.max(...p.weeklyRevenue);
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ width: "100%", background: i === 4 ? "#1D9E75" : "#9FE1CB", borderRadius: "4px 4px 0 0", height: `${Math.round((v / max) * 72)}px`, minHeight: 4, transition: "height 0.3s" }} />
                  <span style={{ fontSize: 10, color: "#888780" }}>{DAYS[i]}</span>
                </div>
              );
            })}
          </div>
          <div style={{ borderTop: "0.5px solid #F1EFE8", paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: "#888780" }}>This week</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1D9E75", ...DISP }}>₹{p.earnings.week.toLocaleString()}</span>
          </div>
        </div>

        {/* Top items */}
        <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 14, padding: "16px" }}>
          <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 600, color: "#2C2C2A" }}>Top performing items</p>
          {p.topItems.map((item, i) => {
            const maxSold = Math.max(...p.topItems.map(x => x.sold));
            return (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: "#2C2C2A", fontWeight: 500 }}>{item.name}</span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: item.trend.startsWith("+") ? "#1D9E75" : "#D85A30", fontWeight: 600 }}>{item.trend}</span>
                    <span style={{ fontSize: 11, color: "#888780" }}>{item.sold} sold</span>
                  </div>
                </div>
                <MiniBar value={item.sold} max={maxSold} color={i === 0 ? "#1D9E75" : "#9FE1CB"} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent orders */}
      <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 14, padding: "16px" }}>
        <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 600, color: "#2C2C2A" }}>Today's orders</p>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "0.5px solid #F1EFE8" }}>
              {["Order", "Customer", "Item", "Time", "Amount", "Status"].map(h => (
                <th key={h} style={{ padding: "0 0 8px", textAlign: "left", fontSize: 11, color: "#888780", fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {p.recentOrders.map((o, i) => (
              <tr key={i} style={{ borderBottom: i < p.recentOrders.length - 1 ? "0.5px solid #F1EFE8" : "none" }}>
                <td style={{ padding: "10px 0", color: "#1D9E75", fontWeight: 600 }}>{o.id}</td>
                <td style={{ padding: "10px 0", color: "#2C2C2A" }}>{o.customer}</td>
                <td style={{ padding: "10px 0", color: "#5F5E5A" }}>{o.item}</td>
                <td style={{ padding: "10px 0", color: "#888780" }}>{o.time}</td>
                <td style={{ padding: "10px 0", fontWeight: 600, color: "#2C2C2A" }}>₹{o.amount}</td>
                <td style={{ padding: "10px 0" }}><StatusDot status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── MODULE 2: MENU BUILDER ───────────────────────────────────────────────────

function MenuBuilder() {
  const [menu, setMenu] = useState(INITIAL_MENU);
  const [catFilter, setCatFilter] = useState("All");
  const [editItem, setEditItem] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({ name: "", category: "Lunch", price: "", cost: "", veg: true, available: true, allergens: [], desc: "", prepTime: "", calories: "" });

  const filtered = catFilter === "All" ? menu : menu.filter(i => i.category === catFilter);
  const margin = (item) => Math.round(((item.price - item.cost) / item.price) * 100);

  const toggleAvail = (id) => setMenu(m => m.map(i => i.id === id ? { ...i, available: !i.available } : i));

  const saveItem = () => {
    if (!draft.name || !draft.price) return;
    if (editItem) {
      setMenu(m => m.map(i => i.id === editItem.id ? { ...i, ...draft, price: +draft.price, cost: +draft.cost, prepTime: +draft.prepTime, calories: +draft.calories } : i));
    } else {
      setMenu(m => [...m, { ...draft, id: Date.now(), price: +draft.price, cost: +draft.cost, prepTime: +draft.prepTime, calories: +draft.calories }]);
    }
    setEditItem(null); setShowAdd(false);
    setDraft({ name: "", category: "Lunch", price: "", cost: "", veg: true, available: true, allergens: [], desc: "", prepTime: "", calories: "" });
  };

  const openEdit = (item) => {
    setDraft({ ...item, price: String(item.price), cost: String(item.cost), prepTime: String(item.prepTime), calories: String(item.calories) });
    setEditItem(item); setShowAdd(true);
  };

  return (
    <div style={{ ...SF }}>
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, ...DISP, color: "#2C2C2A" }}>Menu builder</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#888780" }}>{menu.filter(i => i.available).length} items live · {menu.filter(i => !i.available).length} hidden</p>
        </div>
        <button onClick={() => { setEditItem(null); setDraft({ name: "", category: "Lunch", price: "", cost: "", veg: true, available: true, allergens: [], desc: "", prepTime: "", calories: "" }); setShowAdd(true); }} style={{
          background: "#1D9E75", color: "#fff", border: "none", borderRadius: 10,
          padding: "9px 18px", fontSize: 13, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 6, ...SF,
        }}>
          <i className="ti ti-plus" style={{ fontSize: 15 }} aria-hidden="true" /> Add item
        </button>
      </div>

      {/* Transparency summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Avg margin", value: `${Math.round(menu.reduce((s, i) => s + margin(i), 0) / menu.length)}%`, color: "#E1F5EE", text: "#085041" },
          { label: "Avg prep time", value: `${Math.round(menu.reduce((s, i) => s + i.prepTime, 0) / menu.length)} min`, color: "#E6F1FB", text: "#0C447C" },
          { label: "Veg items", value: `${menu.filter(i => i.veg).length}/${menu.length}`, color: "#EAF3DE", text: "#27500A" },
          { label: "With allergen info", value: `${menu.filter(i => i.allergens.length > 0).length}/${menu.length}`, color: "#FAEEDA", text: "#633806" },
        ].map(s => (
          <div key={s.label} style={{ background: s.color, borderRadius: 12, padding: "12px 14px" }}>
            <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: s.text, ...DISP }}>{s.value}</p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: s.text, opacity: 0.75 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Category filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCatFilter(c)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, border: catFilter === c ? "1.5px solid #1D9E75" : "0.5px solid #D3D1C7",
            background: catFilter === c ? "#E1F5EE" : "#fff", color: catFilter === c ? "#0F6E56" : "#5F5E5A",
            cursor: "pointer", fontWeight: catFilter === c ? 600 : 400, ...SF,
          }}>{c}</button>
        ))}
      </div>

      {/* Menu items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(item => (
          <div key={item.id} style={{
            background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 14, padding: "14px 16px",
            opacity: item.available ? 1 : 0.55,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 10 }}>{item.veg ? "🟢" : "🔴"}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#2C2C2A" }}>{item.name}</span>
                  <Chip color="#F1EFE8" text="#5F5E5A" size={10}>{item.category}</Chip>
                  {item.allergens.map(a => <Chip key={a} color="#FAEEDA" text="#633806" size={10}>{a}</Chip>)}
                </div>
                {item.desc && <p style={{ margin: "0 0 8px", fontSize: 12, color: "#888780", lineHeight: 1.5, maxWidth: 480 }}>{item.desc}</p>}
                <div style={{ display: "flex", gap: 14, fontSize: 12, color: "#5F5E5A" }}>
                  <span>🕐 {item.prepTime} min</span>
                  <span>🔥 {item.calories} kcal</span>
                  <span style={{ color: margin(item) > 45 ? "#1D9E75" : margin(item) > 30 ? "#854F0B" : "#A32D2D", fontWeight: 600 }}>
                    {margin(item)}% margin
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#2C2C2A", ...DISP }}>₹{item.price}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#888780" }}>cost ₹{item.cost}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button onClick={() => toggleAvail(item.id)} style={{
                    padding: "5px 10px", fontSize: 11, borderRadius: 8, cursor: "pointer",
                    background: item.available ? "#E1F5EE" : "#F1EFE8",
                    color: item.available ? "#0F6E56" : "#888780", border: "none", fontWeight: 500, ...SF,
                  }}>{item.available ? "Live" : "Hidden"}</button>
                  <button onClick={() => openEdit(item)} style={{
                    padding: "5px 10px", fontSize: 11, borderRadius: 8, cursor: "pointer",
                    background: "#F1EFE8", color: "#5F5E5A", border: "none", ...SF,
                  }}>Edit</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit modal */}
      {showAdd && (
        <div style={{ marginTop: 24, background: "#FAFAF8", border: "1.5px solid #1D9E75", borderRadius: 16, padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 15, ...DISP, color: "#2C2C2A" }}>{editItem ? "Edit item" : "Add new item"}</h3>
            <button onClick={() => { setShowAdd(false); setEditItem(null); }} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#888780" }}>×</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              { label: "Item name", key: "name", type: "text", span: 2 },
              { label: "Selling price (₹)", key: "price", type: "number" },
              { label: "Cost price (₹)", key: "cost", type: "number" },
              { label: "Prep time (min)", key: "prepTime", type: "number" },
              { label: "Calories", key: "calories", type: "number" },
            ].map(f => (
              <div key={f.key} style={{ gridColumn: f.span === 2 ? "1 / -1" : "auto" }}>
                <label style={{ display: "block", fontSize: 11, color: "#888780", marginBottom: 4 }}>{f.label}</label>
                <input type={f.type} value={draft[f.key]} onChange={e => setDraft(d => ({ ...d, [f.key]: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "0.5px solid #D3D1C7", fontSize: 13, boxSizing: "border-box", ...SF }} />
              </div>
            ))}
            <div>
              <label style={{ display: "block", fontSize: 11, color: "#888780", marginBottom: 4 }}>Category</label>
              <select value={draft.category} onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "0.5px solid #D3D1C7", fontSize: 13, ...SF }}>
                {["Breakfast", "Lunch", "Dinner"].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 11, color: "#888780", marginBottom: 4 }}>Type</label>
              <div style={{ display: "flex", gap: 8 }}>
                {[{ label: "🟢 Veg", val: true }, { label: "🔴 Non-veg", val: false }].map(opt => (
                  <button key={String(opt.val)} onClick={() => setDraft(d => ({ ...d, veg: opt.val }))} style={{
                    flex: 1, padding: "8px", borderRadius: 8, fontSize: 12, cursor: "pointer",
                    background: draft.veg === opt.val ? "#E1F5EE" : "#F1EFE8",
                    border: draft.veg === opt.val ? "1.5px solid #1D9E75" : "0.5px solid #D3D1C7",
                    color: draft.veg === opt.val ? "#0F6E56" : "#5F5E5A", ...SF,
                  }}>{opt.label}</button>
                ))}
              </div>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: 11, color: "#888780", marginBottom: 4 }}>Description (shown to customers)</label>
              <textarea value={draft.desc} onChange={e => setDraft(d => ({ ...d, desc: e.target.value }))} rows={2}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "0.5px solid #D3D1C7", fontSize: 13, boxSizing: "border-box", resize: "none", ...SF }} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: 11, color: "#888780", marginBottom: 6 }}>Allergens</label>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {ALLERGEN_LIST.map(a => (
                  <button key={a} onClick={() => setDraft(d => ({ ...d, allergens: d.allergens.includes(a) ? d.allergens.filter(x => x !== a) : [...d.allergens, a] }))} style={{
                    padding: "5px 12px", fontSize: 12, borderRadius: 20, cursor: "pointer",
                    background: draft.allergens.includes(a) ? "#FAEEDA" : "#F1EFE8",
                    border: draft.allergens.includes(a) ? "1.5px solid #854F0B" : "0.5px solid #D3D1C7",
                    color: draft.allergens.includes(a) ? "#633806" : "#5F5E5A", ...SF,
                  }}>{a}</button>
                ))}
              </div>
            </div>
          </div>
          {draft.price && draft.cost && +draft.price > 0 && (
            <div style={{ marginTop: 12, padding: "10px 14px", background: "#E1F5EE", borderRadius: 10 }}>
              <span style={{ fontSize: 12, color: "#085041" }}>
                Estimated margin: <strong>{Math.round(((+draft.price - +draft.cost) / +draft.price) * 100)}%</strong> · You earn ₹{+draft.price - +draft.cost} per order
              </span>
            </div>
          )}
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button onClick={() => { setShowAdd(false); setEditItem(null); }} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "0.5px solid #D3D1C7", background: "#fff", cursor: "pointer", fontSize: 13, color: "#5F5E5A", ...SF }}>Cancel</button>
            <button onClick={saveItem} style={{ flex: 2, padding: "10px", borderRadius: 10, background: "#1D9E75", border: "none", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, ...SF }}>
              {editItem ? "Save changes" : "Add to menu"} ✓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MODULE 3: CITY EXPANSION ─────────────────────────────────────────────────

function CityExpansion() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  const shown = filter === "all" ? CITIES : CITIES.filter(c => c.status === filter);
  const city = selected ? CITIES.find(c => c.id === selected) : null;

  const totalCooks = CITIES.reduce((s, c) => s + c.cooks, 0);
  const totalCustomers = CITIES.reduce((s, c) => s + c.customers, 0);
  const totalRevenue = CITIES.reduce((s, c) => s + c.revenue, 0);
  const activeCities = CITIES.filter(c => c.status === "active").length;

  const statusColor = { active: "#1D9E75", launching: "#EF9F27", planned: "#B4B2A9" };
  const statusBg = { active: "#E1F5EE", launching: "#FAEEDA", planned: "#F1EFE8" };
  const statusText = { active: "#085041", launching: "#633806", planned: "#444441" };

  return (
    <div style={{ ...SF }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, ...DISP, color: "#2C2C2A" }}>City expansion</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#888780" }}>Platform presence across India</p>
        </div>
        <Chip color="#E1F5EE" text="#085041" size={12}>🇮🇳 {CITIES.length} cities mapped</Chip>
      </div>

      {/* Summary KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Active cities", value: activeCities, color: "#E1F5EE", text: "#085041" },
          { label: "Total home cooks", value: totalCooks.toLocaleString(), color: "#FAECE7", text: "#712B13" },
          { label: "Customers served", value: `${(totalCustomers / 1000).toFixed(1)}k`, color: "#E6F1FB", text: "#0C447C" },
          { label: "Platform revenue", value: `₹${totalRevenue.toFixed(1)}Cr`, color: "#FAEEDA", text: "#633806" },
        ].map(s => (
          <div key={s.label} style={{ background: s.color, borderRadius: 12, padding: "12px 14px" }}>
            <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: s.text, ...DISP }}>{s.value}</p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: s.text, opacity: 0.75 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* India map placeholder — visual dot map */}
      <div style={{ background: "#F8F7F4", borderRadius: 16, padding: "20px", marginBottom: 20, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 10, right: 14, display: "flex", gap: 12, fontSize: 11, color: "#888780" }}>
          {Object.entries({ active: "Active", launching: "Launching", planned: "Planned" }).map(([k, v]) => (
            <span key={k} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor[k], display: "inline-block" }} />{v}
            </span>
          ))}
        </div>
        <p style={{ margin: "0 0 16px", fontSize: 12, fontWeight: 600, color: "#5F5E5A" }}>India city map</p>

        {/* Simplified dot map using lat/lng proportionally mapped */}
        <div style={{ position: "relative", height: 280, background: "#EDF1E8", borderRadius: 12, overflow: "hidden" }}>
          <svg viewBox="0 0 500 380" width="100%" height="100%">
            {/* India rough outline paths omitted — dot representation */}
            <rect width="500" height="380" fill="#EDF1E8" rx="8" />
            <text x="250" y="200" textAnchor="middle" fill="#C0DD97" fontSize="13" fontFamily="sans-serif">India</text>
            {CITIES.map(c => {
              // Map lat/lng to SVG (India bounding: lat 8-37, lng 68-97)
              const x = Math.round(((c.lng - 68) / 29) * 420 + 40);
              const y = Math.round(((37 - c.lat) / 29) * 320 + 30);
              const r = c.cooks > 200 ? 14 : c.cooks > 50 ? 10 : 7;
              return (
                <g key={c.id} onClick={() => setSelected(selected === c.id ? null : c.id)} style={{ cursor: "pointer" }}>
                  {selected === c.id && <circle cx={x} cy={y} r={r + 6} fill={statusColor[c.status]} opacity={0.2} />}
                  <circle cx={x} cy={y} r={r} fill={statusColor[c.status]} opacity={0.9} />
                  <text x={x} y={y - r - 4} textAnchor="middle" fill="#444441" fontSize="10" fontFamily="sans-serif">{c.name}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <p style={{ margin: "8px 0 0", fontSize: 11, color: "#888780", textAlign: "center" }}>Click a city to view details · Circle size = cook count</p>
      </div>

      {/* City detail panel */}
      {city && (
        <div style={{ background: "#fff", border: `1.5px solid ${statusColor[city.status]}`, borderRadius: 14, padding: "16px 18px", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <h3 style={{ margin: 0, fontSize: 16, ...DISP, color: "#2C2C2A" }}>{city.name}, {city.state}</h3>
                <Chip color={statusBg[city.status]} text={statusText[city.status]} size={11}>{city.status}</Chip>
              </div>
            </div>
            <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "#888780", cursor: "pointer", fontSize: 16 }}>×</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {[
              { label: "Home cooks", value: city.cooks || "—" },
              { label: "Customers", value: city.customers ? city.customers.toLocaleString() : "—" },
              { label: "Monthly revenue", value: city.revenue ? `₹${city.revenue}Cr` : "—" },
            ].map(s => (
              <div key={s.label} style={{ background: statusBg[city.status], borderRadius: 10, padding: "10px 12px" }}>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: statusText[city.status], ...DISP }}>{s.value}</p>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: statusText[city.status], opacity: 0.7 }}>{s.label}</p>
              </div>
            ))}
          </div>
          {city.growth > 0 && (
            <div style={{ marginTop: 12, padding: "8px 12px", background: "#E1F5EE", borderRadius: 8 }}>
              <span style={{ fontSize: 12, color: "#085041" }}>↑ {city.growth}% growth rate · Strong market signals</span>
            </div>
          )}
          {city.status === "planned" && (
            <div style={{ marginTop: 12, padding: "8px 12px", background: "#FAEEDA", borderRadius: 8 }}>
              <span style={{ fontSize: 12, color: "#633806" }}>🔎 Market research phase · Cook onboarding Q3 2026</span>
            </div>
          )}
        </div>
      )}

      {/* City table */}
      <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "0.5px solid #F1EFE8", display: "flex", gap: 6 }}>
          {["all", "active", "launching", "planned"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "5px 12px", borderRadius: 20, fontSize: 11, cursor: "pointer",
              background: filter === f ? "#1D9E75" : "#F1EFE8",
              color: filter === f ? "#fff" : "#5F5E5A", border: "none", fontWeight: filter === f ? 600 : 400,
              textTransform: "capitalize", ...SF,
            }}>{f}</button>
          ))}
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "0.5px solid #F1EFE8", background: "#FAFAF8" }}>
              {["City", "Cooks", "Customers", "Revenue", "Growth", "Status"].map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, color: "#888780", fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((c, i) => (
              <tr key={c.id} onClick={() => setSelected(selected === c.id ? null : c.id)}
                style={{ borderBottom: i < shown.length - 1 ? "0.5px solid #F1EFE8" : "none", cursor: "pointer", background: selected === c.id ? "#F0FBF7" : "transparent" }}>
                <td style={{ padding: "11px 14px", fontWeight: 500, color: "#2C2C2A" }}>{c.name}, {c.state}</td>
                <td style={{ padding: "11px 14px", color: "#5F5E5A" }}>{c.cooks || "—"}</td>
                <td style={{ padding: "11px 14px", color: "#5F5E5A" }}>{c.customers ? c.customers.toLocaleString() : "—"}</td>
                <td style={{ padding: "11px 14px", fontWeight: 600, color: "#2C2C2A" }}>{c.revenue ? `₹${c.revenue}Cr` : "—"}</td>
                <td style={{ padding: "11px 14px", color: c.growth > 0 ? "#1D9E75" : "#B4B2A9", fontWeight: c.growth > 0 ? 600 : 400 }}>
                  {c.growth > 0 ? `↑ ${c.growth}%` : "—"}
                </td>
                <td style={{ padding: "11px 14px" }}><StatusDot status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

const TABS = [
  { id: "dashboard", label: "Business dashboard", icon: "ti-chart-bar" },
  { id: "menu", label: "Menu builder", icon: "ti-tool-kitchen-2" },
  { id: "cities", label: "City expansion", icon: "ti-map-2" },
];

export default function App() {
  const [tab, setTab] = useState("dashboard");

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/dist/tabler-icons.min.css" />

      <div style={{ minHeight: "100vh", background: "#F7F6F2", fontFamily: "'DM Sans', sans-serif" }}>
        {/* Top nav */}
        <div style={{ background: "#fff", borderBottom: "0.5px solid #D3D1C7", padding: "0 28px", position: "sticky", top: 0, zIndex: 40 }}>
          <div style={{ maxWidth: 960, margin: "0 auto", display: "flex", alignItems: "center", height: 56, gap: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 32 }}>
              <div style={{ width: 30, height: 30, background: "#1D9E75", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🍱</div>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#1D9E75", fontFamily: "'Fraunces', serif" }}>HomeFast</span>
              <Chip color="#FAEEDA" text="#633806" size={10}>Business Suite</Chip>
            </div>
            <div style={{ display: "flex", gap: 2 }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)} style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
                  borderRadius: 8, border: "none", cursor: "pointer",
                  background: tab === t.id ? "#E1F5EE" : "transparent",
                  color: tab === t.id ? "#0F6E56" : "#888780",
                  fontSize: 13, fontWeight: tab === t.id ? 600 : 400,
                  fontFamily: "'DM Sans', sans-serif",
                }}>
                  <i className={`ti ${t.icon}`} style={{ fontSize: 15 }} aria-hidden="true" />
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 28px 64px" }}>
          {tab === "dashboard" && <CookDashboard />}
          {tab === "menu" && <MenuBuilder />}
          {tab === "cities" && <CityExpansion />}
        </div>
      </div>
    </>
  );
}
