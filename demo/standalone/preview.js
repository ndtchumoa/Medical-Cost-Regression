const el = id => document.getElementById(id);
const fmt = (x, digits = 2) => x.toLocaleString('vi-VN', {
  minimumFractionDigits: digits, maximumFractionDigits: digits
});
const [base, ageCoef, bmiCoef, smokeCoef] = model.beta;
const estimate = (age, bmi, smoker) => base + ageCoef * age + bmiCoef * bmi + smokeCoef * smoker;
const colors = ['#146584', '#c55324'];
const bounds = [0, 1].map(i => {
  const values = model.rows.map(row => row[i]);
  return [Math.ceil(Math.min(...values)), Math.floor(Math.max(...values))];
});
for (const [i, id] of ['age', 'bmi'].entries()) {
  const start = el(id).defaultValue;
  [el(id).min, el(id).max] = bounds[i];
  el(id).value = start;
}
el('scope').textContent = `Hồi quy tuyến tính bội · ${fmt(model.rows.length,0)} hồ sơ mô phỏng · R² = ${fmt(model.r2,4)}`;
el('gap').textContent = '+' + fmt(smokeCoef) + ' USD';
el('eq').textContent = `Ŷ (USD) ≈ ${fmt(base)} + ${fmt(ageCoef)} × Tuổi + ${fmt(bmiCoef)} × BMI + ${fmt(smokeCoef)} × Hút thuốc`;

function draw() {
  const age = +el('age').value, bmi = +el('bmi').value;
  const axis = +el('axis').value;
  const cost = (x, s) => axis ? estimate(age, x, s) : estimate(x, bmi, s);
  const selected = axis ? bmi : age;
  const [min, max] = bounds[axis];
  const chart = el('chart');
  const w = chart.clientWidth, h = w < 460 ? 230 : 295;
  const X = x => 32 + (w-52)*(x-min)/(max-min);
  const Y = y => 24 + (h-74)*(65000-y)/70000;
  el('a').value = age;
  el('b').value = fmt(bmi,1);
  el('no').textContent = fmt(cost(selected,0)) + ' USD';
  el('yes').textContent = fmt(cost(selected,1)) + ' USD';
  el('warn').textContent = cost(selected,0)<0 ? 'Ước lượng âm cho nhóm không hút thuốc cho thấy giới hạn của mô hình tuyến tính.' : '';
  el('note').textContent = (axis ? `Hai đường giữ tuổi ở ${age}.` : `Hai đường giữ BMI ở ${fmt(bmi,1)} kg/m².`)
    + (el('points').checked ? ' Các chấm mờ thể hiện toàn mẫu, kể cả hồ sơ có giá trị khác mức cố định.' : '');
  const line = (x,y,u,v,c,width=1) => `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${width}"/>`;
  const text = (x,y,t,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
  let svg = text(0,14,'Nghìn USD','start');
  for (let y=0;y<=60;y+=10) {
    svg += line(32,Y(y*1000),w-20,Y(y*1000),y?'#e1e9ec':'#9bb1bc');
    svg += text(24,Y(y*1000)+4,y,'end');
  }
  for (const x of (axis ? [16,25,35,45,53] : [18,30,40,50,64])) svg += text(X(x),h-28,x);
  svg += text(w/2,h-5,axis?'BMI (kg/m²)':'Tuổi (năm)');
  if (el('points').checked) {
    for (const row of model.rows) {
      svg += `<circle cx="${X(row[axis])}" cy="${Y(row[3])}" r="2" fill="${colors[row[2]]}" opacity=".24"/>`;
    }
  }
  svg += line(X(selected),24,X(selected),h-50,'#7f919b');
  colors.forEach((color,s) => {
    svg += line(X(min),Y(cost(min,s)),X(max),Y(cost(max,s)),color,3);
    svg += `<circle cx="${X(selected)}" cy="${Y(cost(selected,s))}" r="6" stroke="white" stroke-width="2" fill="${color}"/>`;
  });
  chart.innerHTML = `<svg role="img" aria-label="Hai đường hồi quy song song theo ${axis?'BMI':'tuổi'}, xanh cho nhóm không hút thuốc và cam cho nhóm hút thuốc" viewBox="0 0 ${w} ${h}" fill="#486072" font-size="13">${svg}</svg>`;
}
document.addEventListener('input',draw);
document.addEventListener('reset',()=>requestAnimationFrame(draw));
window.addEventListener('resize',draw);
draw();
