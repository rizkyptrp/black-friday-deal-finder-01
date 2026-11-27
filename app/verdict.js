// Verdicts: the honest "is it really a deal?" signal. Every verdict is computed from
// the two prices on the deal itself, never typed in by hand, so the discount shown
// always matches the prices shown. An all-time-low flag comes only from the source
// that named it (see deals.js `low`).

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, Math.round((deal.was - deal.price) * 100) / 100);
}

// A single number for "best deal first" sorting: the cut matters most, an all-time
// low is worth extra, and a big dollar saving breaks ties between equal percentages.
export function dealScore(deal) {
  return discountPct(deal) * 10 + (deal.low ? 150 : 0) + Math.min(savings(deal), 500) / 50;
}

export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (deal.low) {
    return {
      label: "All-time low",
      tone: "hot",
      why: "The source that checked this price calls it the lowest it has ever been.",
    };
  }
  if (pct >= 50) {
    return {
      label: "Deep cut",
      tone: "hot",
      why: "Half price or better. Cuts this deep are what Black Friday is for.",
    };
  }
  if (pct >= 30) {
    return {
      label: "Strong price",
      tone: "good",
      why: "A cut of a third or more off the usual price — genuinely cheap, not just on sale.",
    };
  }
  if (pct >= 15) {
    return {
      label: "Solid saving",
      tone: "ok",
      why: "A real saving, worth it if you already wanted the item.",
    };
  }
  return {
    label: "Routine sale",
    tone: "mild",
    why: "A small cut. Only buy it if you were buying it anyway — do not rush for this one.",
  };
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC",
  }) + " UTC";
}
