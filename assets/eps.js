export function basicEps({ earnings, sharesA, daysA, sharesB, daysB }) {
  if (!Number.isFinite(earnings) ||
      ![sharesA, daysA, sharesB, daysB].every(value => Number.isSafeInteger(value) && value > 0)) {
    return null;
  }
  const periodDays = daysA + daysB;
  if (!Number.isSafeInteger(periodDays)) return null;
  const fractionA = daysA / periodDays;
  const fractionB = daysB / periodDays;
  const weighted = sharesA * fractionA + sharesB * fractionB;
  return { weighted, eps: earnings / weighted, fractionA, fractionB };
}

const form = typeof document === "undefined" ? null : document.querySelector("#basic-eps");
if (form) {
  const locale = document.documentElement.lang === "ar" ? "ar-SA" : "en-GB";
  const shares = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const value = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const fields = [...form.querySelectorAll("input")];
  const set = (id, output) => { document.getElementById(id).textContent = output; };

  const calculate = () => {
    if (!form.reportValidity()) return;
    const result = basicEps(Object.fromEntries(fields.map(field => [field.name, field.valueAsNumber])));
    if (!result) return;
    const { weighted, eps, fractionA, fractionB } = result;
    const amount = eps !== 0 && Math.abs(eps) < 0.000001 ? eps.toExponential(2) : value.format(eps);
    set("eps", amount);
    set("weighted", shares.format(weighted));
    set("weight-a", percent.format(fractionA));
    set("weight-b", percent.format(fractionB));
    document.getElementById("piece-a").style.width = fractionA * 100 + "%";
    document.getElementById("piece-b").style.width = fractionB * 100 + "%";
  };
  form.addEventListener("submit", event => { event.preventDefault(); calculate(); });
  form.querySelector("#example").addEventListener("click", () => {
    const example = { earnings: 9000000, sharesA: 50000000, daysA: 60, sharesB: 60000000, daysB: 30 };
    fields.forEach(field => { field.value = example[field.name]; });
    calculate();
  });
  form.hidden = false;
}
