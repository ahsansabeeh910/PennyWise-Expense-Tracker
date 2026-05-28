import { useState, useMemo, useEffect } from "react";
import {PieChart, Pie,Cell,ResponsiveContainer,Tooltip,BarChart,Bar,XAxis,YAxis} from "recharts";

/* ─────────── DESIGN TOKENS ─────────── */
const COLORS = {
  bg: "#0d0d0f",
  surface: "#16161a",
  card: "#1c1c22",
  border: "#2a2a33",
  accent: "#c8f135",
  accentDim: "#a8cc22",
  text: "#f0efe8",
  muted: "#8a8a9a",
  red: "#ff4d6d",
  amber: "#ffb347",
  teal: "#38d9a9",
  purple: "#b197fc",
  blue: "#74c0fc",
  pink: "#f783ac",
};

const CATEGORIES = [
  { name: "Food", icon: "🍜", color: COLORS.amber },
  { name: "Transport", icon: "🚌", color: COLORS.blue },
  { name: "Housing", icon: "🏠", color: COLORS.purple },
  { name: "Health", icon: "💊", color: COLORS.teal },
  { name: "Shopping", icon: "🛍️", color: COLORS.pink },
  { name: "Entertainment", icon: "🎮", color: COLORS.red },
  { name: "Savings", icon: "💰", color: COLORS.accent },
  { name: "Other", icon: "📦", color: COLORS.muted },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const seed = [
  { id: 1, title: "Groceries", amount: 1840, cat: "Food", date: "2025-05-03", note: "Big Bazaar run" },
  { id: 2, title: "Metro pass", amount: 600, cat: "Transport", date: "2025-05-05", note: "" },
  { id: 3, title: "Electricity bill", amount: 1200, cat: "Housing", date: "2025-05-07", note: "May bill" },
  { id: 4, title: "Gym membership", amount: 1500, cat: "Health", date: "2025-05-10", note: "" },
  { id: 5, title: "Netflix", amount: 649, cat: "Entertainment", date: "2025-05-12", note: "" },
  { id: 6, title: "Shirt & jeans", amount: 2300, cat: "Shopping", date: "2025-05-15", note: "H&M sale" },
  { id: 7, title: "Dinner out", amount: 1100, cat: "Food", date: "2025-05-18", note: "Friend birthday" },
  { id: 8, title: "SIP transfer", amount: 5000, cat: "Savings", date: "2025-05-20", note: "Monthly SIP" },
  { id: 9, title: "Cab rides", amount: 780, cat: "Transport", date: "2025-05-22", note: "" },
  { id: 10, title: "Medicine", amount: 430, cat: "Health", date: "2025-05-24", note: "" },
];



/* ─────────── HELPERS ─────────── */
function fmt(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}
function today() {
  return new Date().toISOString().slice(0, 10);
}

/* ─────────── SUB-COMPONENTS ─────────── */
function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: COLORS.card,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 16,
      padding: "20px 24px",
      flex: 1,
      minWidth: 140,
    }}>
      <div style={{ fontSize: 12, color: COLORS.muted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: accent || COLORS.text, fontFamily: "'DM Mono', monospace", letterSpacing: "-1px" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function CategoryBadge({ cat }) {
  const c = CATEGORIES.find(x => x.name === cat) || CATEGORIES[7];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: c.color + "18", color: c.color,
      border: `1px solid ${c.color}30`,
      borderRadius: 20, fontSize: 11, padding: "3px 10px", fontWeight: 500
    }}>
      {c.icon} {cat}
    </span>
  );
}

function TransactionRow({
 t,
 onDelete,
 setForm,
 setEditingId,
 setShowForm
}) {
  const [hover, setHover] = useState(false);
  const d = new Date(t.date);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "14px 20px",
        borderBottom: `1px solid ${COLORS.border}`,
        background: hover ? COLORS.surface : "transparent",
        transition: "background 0.15s",
      }}
    >
      <div style={{ width: 40, textAlign: "center", flexShrink: 0 }}>
        <div style={{ fontSize: 20 }}>{CATEGORIES.find(c => c.name === t.cat)?.icon || "📦"}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</div>
        <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
          {MONTHS[d.getMonth()]} {d.getDate()}, {d.getFullYear()}
          {t.note && <> · <span style={{ fontStyle: "italic" }}>{t.note}</span></>}
        </div>
      </div>
      <CategoryBadge cat={t.cat} />
      <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.red, fontFamily: "'DM Mono', monospace", minWidth: 80, textAlign: "right" }}>
        {fmt(t.amount)}
      </div>
      {hover && (

  <div
    style={{
      display: "flex",
      gap: 8
    }}
  >

    <button
      onClick={() => {

        setForm(t);

        setEditingId(t.id);

        setShowForm(true);

      }}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: COLORS.blue,
        fontSize: 16,
        padding: "4px 6px"
      }}
    >
      ✎
    </button>

    <button
      onClick={() => onDelete(t.id)}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: COLORS.muted,
        fontSize: 16,
        padding: "4px 6px",
        borderRadius: 6,
        transition: "color 0.15s"
      }}
      onMouseEnter={e => e.target.style.color = COLORS.red}
      onMouseLeave={e => e.target.style.color = COLORS.muted}
    >
      ✕
    </button>

  </div>

)}
    </div>
  );
}

/* ─────────── MAIN APP ─────────── */
export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState(() => {
  const saved = localStorage.getItem("expenses");
  return saved ? JSON.parse(saved) : seed;
});
  const [form, setForm] = useState({ title: "", amount: "", cat: "Food", date: today(), note: "" });
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("date");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [budget, setBudget] = useState(() => {
  const saved = localStorage.getItem("budget");
  return saved ? JSON.parse(saved) : 30000;
});

const [income, setIncome] = useState(() => {
  const saved = localStorage.getItem("income");
  return saved ? JSON.parse(saved) : 50000;
});

useEffect(() => {
  localStorage.setItem("income", JSON.stringify(income));
}, [income]);

  const [editingBudget, setEditingBudget] = useState(false);

  const [editingIncome, setEditingIncome] = useState(false);

  useEffect(() => {
  localStorage.setItem(
    "expenses",
    JSON.stringify(expenses)
  );
}, [expenses]);

useEffect(() => {
  localStorage.setItem(
    "budget",
    JSON.stringify(budget)
  );
}, [budget]);

  const totalSpent = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const remaining = budget - totalSpent;
  const netBalance = income - totalSpent;
  const avgExpense =
expenses.length
? totalSpent /
expenses.length
: 0;
  const budgetPct = Math.min((totalSpent / budget) * 100, 100);

  const budgetWarning =budgetPct > 90? "⚠ Over budget": budgetPct > 75? "Careful! Near limit": "Budget healthy";

  const monthlyData = useMemo(() => {

 const map = {};

 expenses.forEach(exp => {

   const d = new Date(exp.date);

   const month =
     MONTHS[d.getMonth()];

   map[month] =
     (map[month] || 0)
     + exp.amount;

 });

 return Object.entries(map)
   .map(([month,value]) => ({
      month,
      value
   }));

}, [expenses]);

  const byCategory = useMemo(() => {
    const map = {};
    CATEGORIES.forEach(c => { map[c.name] = 0; });
    expenses.forEach(e => { map[e.cat] = (map[e.cat] || 0) + e.amount; });
    return CATEGORIES.filter(c => map[c.name] > 0).map(c => ({ name: c.name, value: map[c.name], color: c.color }));
  }, [expenses]);

  const topCat = byCategory.sort((a, b) => b.value - a.value)[0];

  const filtered = useMemo(() => {
    let list = [...expenses];
    if (filter !== "All") list = list.filter(e => e.cat === filter);
    if(search)

list = list.filter(

e => [

e.title,
e.note,
e.cat,
e.amount,
e.date

]

.join(" ")

.toLowerCase()

.includes(

search.toLowerCase()

)

);
    if (sort === "date") list.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sort === "amount") list.sort((a, b) => b.amount - a.amount);
    if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [expenses, filter, search, sort]);

  function addExpense() {

  if (!form.title || !form.amount) return;

  if(editingId){

    setExpenses(prev =>
      prev.map(exp =>
        exp.id === editingId
          ? {
              ...form,
              id: editingId,
              amount: parseFloat(form.amount)
            }
          : exp
      )
    );

    setEditingId(null);

  } else {

    setExpenses(prev => [
      {
        ...form,
        id: Date.now(),
        amount: parseFloat(form.amount)
      },
      ...prev
    ]);
  }

  setForm({
    title:"",
    amount:"",
    cat:"Food",
    date:today(),
    note:""
  });

  setShowForm(false);
}

  function deleteExpense(id) {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }

  function clearData(){

localStorage.removeItem("expenses");
localStorage.removeItem("budget");
localStorage.removeItem("income");

window.location.reload();

}

  
  function exportCSV(){

const rows = expenses.map(
e => `${e.title},${e.amount},${e.cat},${e.date},${e.note}`
);

const csv = [
"Title,Amount,Category,Date,Note",
...rows
].join("\n");

const blob = new Blob(
[csv],
{type:"text/csv"}
);

const url =
URL.createObjectURL(blob);

const a =
document.createElement("a");

a.href = url;

a.download =
"expenses.csv";

document.body.appendChild(a);

a.click();

document.body.removeChild(a);

URL.revokeObjectURL(url);

}

  const inputStyle = {
    background: COLORS.surface,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 10,
    color: COLORS.text,
    fontSize: 14,
    padding: "10px 14px",
    outline: "none",
    width: "100%",
    fontFamily: "inherit",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: "'Sora', 'DM Sans', sans-serif", color: COLORS.text }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 4px; }
        input:focus, select:focus, textarea:focus { border-color: ${COLORS.accent} !important; }
        input::placeholder { color: ${COLORS.muted}; }
      `}</style>

      {/* HEADER */}
<div
style={{
background: COLORS.surface,
borderBottom: `1px solid ${COLORS.border}`,
padding: "16px 32px",
display: "flex",
alignItems: "center",
justifyContent: "space-between"
}}
>

<div
style={{
display: "flex",
alignItems: "center",
gap: 12
}}
>

<div
style={{
width: 36,
height: 36,
borderRadius: 10,
background: COLORS.accent,
display: "flex",
alignItems: "center",
justifyContent: "center",
fontSize: 18
}}
>
💸
</div>

<div>

<div
style={{
fontWeight: 700,
fontSize: 18,
letterSpacing: "-0.5px"
}}
>
PennyWise
</div>

<div
style={{
fontSize: 11,
color: COLORS.muted
}}
>
Expense Tracker
</div>

</div>

</div>

<div style={{display:"flex",gap:10}}>

<button
onClick={clearData}
style={{
background:COLORS.red,
color:"white",
border:"none",
borderRadius:10,
padding:"9px 16px",
fontSize:13,
cursor:"pointer",
fontFamily:"inherit"
}}
>

Reset Data

</button>

<button
onClick={exportCSV}
style={{
background:COLORS.surface,
color:COLORS.text,
border:`1px solid ${COLORS.border}`,
borderRadius:10,
padding:"9px 16px",
fontSize:13,
cursor:"pointer",
fontFamily:"inherit"
}}
>

Export CSV

</button>

<button
onClick={() => setShowForm(v => !v)}
style={{
background:
showForm
? COLORS.surface
: COLORS.accent,

color:
showForm
? COLORS.text
: "#0d0d0f",

border:
`1px solid ${
showForm
? COLORS.border
: COLORS.accent
}`,

borderRadius:10,

padding:"9px 20px",

fontWeight:600,

fontSize:13,

cursor:"pointer",

display:"flex",

alignItems:"center",

gap:6,

transition:"all 0.2s",

fontFamily:"inherit"
}}
>

{showForm
? "✕ Cancel"
: "+ Add Expense"}

</button>

</div>

</div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>

        {/* ADD FORM */}
        {showForm && (
          <div style={{
            background: COLORS.card, border: `1px solid ${COLORS.accent}40`,
            borderRadius: 18, padding: "24px 28px", marginBottom: 28,
            animation: "slideIn 0.2s ease",
          }}>
            <style>{`@keyframes slideIn { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }`}</style>
            <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.accent, marginBottom: 18, letterSpacing: "0.05em", textTransform: "uppercase" }}>New Expense</div>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
              <input style={inputStyle} placeholder="What did you spend on?" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              <input style={{ ...inputStyle, fontFamily: "'DM Mono', monospace" }} placeholder="₹ Amount" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.cat} onChange={e => setForm(f => ({ ...f, cat: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
              </select>
              <input style={inputStyle} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <input style={{ ...inputStyle, flex: 1 }} placeholder="Note (optional)" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
              <button
                onClick={addExpense}
                style={{
                  background: COLORS.accent, color: "#0d0d0f",
                  border: "none", borderRadius: 10, padding: "10px 28px",
                  fontWeight: 700, fontSize: 14, cursor: "pointer",
                  fontFamily: "inherit", flexShrink: 0,
                }}
              >Add ↗</button>
            </div>
          </div>
        )}

        {/* STAT CARDS */}
        <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Total Spent" value={fmt(totalSpent)} sub={`${expenses.length} transactions`} accent={COLORS.red} />
          <StatCard
            label="Budget"
            value={
              editingBudget
                ? <input
                    autoFocus
                    defaultValue={budget}
                    onBlur={e => { setBudget(parseFloat(e.target.value) || budget); setEditingBudget(false); }}
                    onKeyDown={e => e.key === "Enter" && e.target.blur()}
                    style={{ background: "none", border: "none", color: COLORS.text, fontSize: 26, fontWeight: 700, fontFamily: "'DM Mono', monospace", letterSpacing: "-1px", width: 120, outline: "none" }}
                  />
                : <span onClick={() => setEditingBudget(true)} style={{ cursor: "pointer" }}>{fmt(budget)}</span>
            }
            sub="Click to edit"
          />
          <StatCard label="Remaining" value={fmt(Math.abs(remaining))} sub={remaining < 0 ? "⚠️ Over budget" : "left this month"} accent={remaining < 0 ? COLORS.red : COLORS.teal} />
          <StatCard label="Top Category" value={topCat ? topCat.name : "—"} sub={topCat ? fmt(topCat.value) : ""} accent={topCat?.color} />
 <StatCard label="Income" value={editingIncome?<input autoFocus defaultValue={income} onBlur={(e)=>{setIncome(parseFloat(e.target.value)||income);setEditingIncome(false)}} onKeyDown={(e)=>e.key==="Enter"&&e.target.blur()} style={{background:"none",border:"none",outline:"none",color:COLORS.text,fontSize:26,fontWeight:700,fontFamily:"'DM Mono', monospace",letterSpacing:"-1px",width:140}}/>:<span onClick={()=>setEditingIncome(true)} style={{cursor:"pointer"}}>{fmt(income)}</span>} sub="Click to edit" accent={COLORS.teal}/>

          <StatCard label="Net Balance" value={fmt(netBalance)} sub="Income - Expenses" accent={netBalance < 0 ? COLORS.red : COLORS.accent} />
          <StatCard
label="Average"
value={fmt(avgExpense)}
sub="Per transaction"
accent={COLORS.blue}
/>
        </div>

      {/* BUDGET PROGRESS BAR */}
<div
style={{
  background: COLORS.card,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 16,
  padding: "18px 24px",
  marginBottom: 24
}}
>

  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      marginBottom: 10
    }}
  >
    <span
      style={{
        fontSize: 13,
        color: COLORS.muted
      }}
    >
      Budget usage — {budgetPct.toFixed(0)}%
    </span>

    <span
      style={{
        fontSize: 13,
        color: COLORS.muted
      }}
    >
      {fmt(totalSpent)} / {fmt(budget)}
    </span>

  </div>

  <div
    style={{
      height: 8,
      background: COLORS.border,
      borderRadius: 8,
      overflow: "hidden"
    }}
  >

    <div
      style={{
        height: "100%",
        width: `${budgetPct}%`,
        background:
          budgetPct > 90
            ? COLORS.red
            : budgetPct > 70
            ? COLORS.amber
            : COLORS.accent,

        borderRadius: 8,

        transition:
          "width 0.4s ease"
      }}
    />

  </div>

  {/* Warning Text */}

  <div
    style={{
      marginTop: 10,
      fontSize: 13,
      color:
        budgetPct > 90
          ? COLORS.red
          : COLORS.amber
    }}
  >

    {budgetWarning}

  </div>

</div>

        {/* MAIN GRID */}
        <div style={{ display: "grid", gridTemplateColumns:window.innerWidth < 900? "1fr": "1fr 300px", gap: 20, alignItems: "start" }}>

          {/* LEFT — TRANSACTION LIST */}
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 18, overflow: "hidden" }}>
            {/* Filters bar */}
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <input
                style={{ ...inputStyle, width: 180, padding: "8px 12px", fontSize: 13 }}
                placeholder="🔍 Search..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <div style={{ display: "flex", gap: 6, flex: 1, flexWrap: "wrap" }}>
                {["All", ...CATEGORIES.map(c => c.name)].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    style={{
                      background: filter === cat ? COLORS.accent + "22" : "transparent",
                      color: filter === cat ? COLORS.accent : COLORS.muted,
                      border: `1px solid ${filter === cat ? COLORS.accent + "60" : COLORS.border}`,
                      borderRadius: 20, fontSize: 11, padding: "4px 12px",
                      cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                      fontWeight: filter === cat ? 600 : 400,
                    }}
                  >{cat}</button>
                ))}
              </div>
              <select
                style={{ ...inputStyle, width: "auto", padding: "7px 10px", fontSize: 12 }}
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="date">Date ↓</option>
                <option value="amount">Amount ↓</option>
                <option value="name">Name A→Z</option>
              </select>
            </div>

            {/* Rows */}
            {/* Rows */}
<div style={{ maxHeight: 440, overflowY: "auto" }}>
  {filtered.length === 0 ? (

    <div style={{
padding:"40px",
textAlign:"center",
color:COLORS.muted
}}>

<div style={{fontSize:40}}>
📉
</div>

<div>
No expenses yet.
</div>

<div style={{fontSize:12}}>
Click + Add Expense
to start tracking.
</div>

</div>

  ) : (

    filtered.map(t => (

      <TransactionRow
        key={t.id}
        t={t}
        onDelete={deleteExpense}
        setForm={setForm}
        setEditingId={setEditingId}
        setShowForm={setShowForm}
      />

    ))

  )}
</div>
            <div style={{ padding: "12px 20px", borderTop: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", fontSize: 12, color: COLORS.muted }}>
              <span>{filtered.length} of {expenses.length} transactions</span>
              <span style={{ fontFamily: "'DM Mono', monospace", color: COLORS.text }}>
                Showing: {fmt(filtered.reduce((s, e) => s + e.amount, 0))}
              </span>
            </div>
          </div>

          {/* RIGHT — CHART + BREAKDOWN */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Pie Chart */}
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 18, padding: "20px" }}>
              <div style={{ fontSize: 12, color: COLORS.muted, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 12 }}>Breakdown</div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={byCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {byCategory.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
                  </Pie>
                  <Tooltip
                    formatter={(v) => [fmt(v), ""]}
                    contentStyle={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 12, color: COLORS.text }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div
style={{
 background:COLORS.card,
 border:`1px solid ${COLORS.border}`,
 borderRadius:18,
 padding:"20px"
}}
>

<div style={{
 marginBottom:10,
 color:COLORS.muted
}}>
Monthly Spending
</div>

<ResponsiveContainer
 width="100%"
 height={220}
>

<BarChart data={monthlyData}>

<XAxis dataKey="month"/>

<YAxis/>

<Tooltip/>

<Bar
 dataKey="value"
/>

</BarChart>

</ResponsiveContainer>

</div>

            {/* Category breakdown list */}
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 18, padding: "20px", overflow: "hidden" }}>
              <div style={{ fontSize: 12, color: COLORS.muted, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 14 }}>By Category</div>
              {[...byCategory].sort((a, b) => b.value - a.value).map(c => {
                const pct = totalSpent ? (c.value / totalSpent * 100).toFixed(0) : 0;
                const cat = CATEGORIES.find(x => x.name === c.name);
                return (
                  <div key={c.name} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                        <span>{cat?.icon}</span>
                        <span style={{ color: COLORS.text }}>{c.name}</span>
                      </span>
                      <span style={{ fontSize: 12, fontFamily: "'DM Mono', monospace", color: c.color }}>{fmt(c.value)}</span>
                    </div>
                    <div style={{ height: 4, background: COLORS.border, borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: c.color, borderRadius: 4, transition: "width 0.4s" }} />
                    </div>
                    <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 3 }}>{pct}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
