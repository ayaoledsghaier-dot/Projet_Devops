layout("dashboard");
const avs = db.st.map(s => avgOf(s.id)).filter(x => x !== null);
$("s1").textContent = db.st.length;
$("s2").textContent = avs.length ? (avs.reduce((a, b) => a + b, 0) / avs.length).toFixed(2) : "—";
$("s3").textContent = db.pay.reduce((a, x) => a + x.v, 0) + " DT";
$("s4").textContent = db.ab.length;
