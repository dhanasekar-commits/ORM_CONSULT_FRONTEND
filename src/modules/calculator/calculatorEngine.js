/**
 * Shared Calculator Engine — pure JS, no eval/Function.
 * Mirrors the Python engine in app/services/calculator_service.py exactly.
 * Used for live editor preview (no network call per keystroke).
 * Public embed script also embeds this logic inline.
 */

// ── Utilities ──────────────────────────────────────────────────────────────

function toFloat(val, field, errors) {
  if (val === null || val === undefined || String(val).trim() === "") {
    errors.push(`${field} is required`);
    return null;
  }
  const n = parseFloat(val);
  if (isNaN(n)) {
    errors.push(`${field} must be a number`);
    return null;
  }
  return n;
}

function fmtCurrency(val, decimals = 2, symbol = "₹") {
  return `${symbol}${val.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function fmtNumber(val, decimals = 2) {
  return val.toFixed(decimals);
}

function fmtPercent(val) {
  return `${val.toFixed(2)}%`;
}

// ── EMI ────────────────────────────────────────────────────────────────────

function calculateEmi(inputs, settings = {}) {
  const errors = [];
  let results = {}, formatted = {};

  const P = toFloat(inputs.principal, "Loan Amount", errors);
  const rate = toFloat(inputs.annual_rate, "Annual Interest Rate", errors);
  const tenureRaw = toFloat(inputs.tenure, "Tenure", errors);
  const tenureUnit = String(inputs.tenure_unit || settings?.default_tenure_unit || "months").toLowerCase();

  if (errors.length) return { results, formatted, errors };

  if (P <= 0) errors.push("Loan Amount must be greater than 0");
  if (rate < 0) errors.push("Interest Rate cannot be negative");
  if (tenureRaw <= 0) errors.push("Tenure must be greater than 0");

  if (errors.length) return { results, formatted, errors };

  const n = Math.round(tenureUnit === "years" ? tenureRaw * 12 : tenureRaw);
  if (n <= 0) {
    errors.push("Tenure must result in at least 1 month");
    return { results, formatted, errors };
  }

  const r = (rate / 12) / 100;
  const symbol = inputs.currency_symbol || "₹";

  let emi;
  if (r === 0) {
    emi = P / n;
  } else {
    const power = Math.pow(1 + r, n);
    const denom = power - 1;
    if (denom === 0) {
      errors.push("Calculation error: tenure or rate too extreme");
      return { results, formatted, errors };
    }
    emi = (P * r * power) / denom;
  }

  const totalPayment = emi * n;
  const totalInterest = totalPayment - P;

  results = {
    emi: +emi.toFixed(2),
    total_interest: +totalInterest.toFixed(2),
    total_payment: +totalPayment.toFixed(2),
    principal: +P.toFixed(2),
    months: n,
    monthly_rate: +((r * 100).toFixed(4)),
  };

  formatted = {
    emi: fmtCurrency(emi, 2, symbol),
    total_interest: fmtCurrency(totalInterest, 2, symbol),
    total_payment: fmtCurrency(totalPayment, 2, symbol),
    principal: fmtCurrency(P, 2, symbol),
    interest_percentage: fmtPercent(
      totalPayment ? (totalInterest / totalPayment) * 100 : 0
    ),
  };

  return { results, formatted, errors };
}

// ── BMI ────────────────────────────────────────────────────────────────────

function bmiCategory(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25.0) return "Normal weight";
  if (bmi < 30.0) return "Overweight";
  return "Obese";
}

function calculateBmi(inputs) {
  const errors = [];
  let results = {}, formatted = {};

  const unitSystem = String(inputs.unit_system || "metric").toLowerCase();
  const weight = toFloat(inputs.weight, "Weight", errors);
  const height = toFloat(inputs.height, "Height", errors);

  if (errors.length) return { results, formatted, errors };

  if (weight <= 0) errors.push("Weight must be greater than 0");
  if (height <= 0) errors.push("Height must be greater than 0");

  if (errors.length) return { results, formatted, errors };

  let bmi, healthyMin, healthyMax, heightDisplay, weightDisplay;

  if (unitSystem === "imperial") {
    bmi = (703 * weight) / (height * height);
    healthyMin = +((18.5 * height * height) / 703).toFixed(1);
    healthyMax = +((24.9 * height * height) / 703).toFixed(1);
    heightDisplay = `${height.toFixed(1)} in`;
    weightDisplay = `${weight.toFixed(1)} lb`;
  } else {
    const heightM = height / 100;
    if (heightM <= 0) {
      errors.push("Height must be greater than 0");
      return { results, formatted, errors };
    }
    bmi = weight / (heightM * heightM);
    healthyMin = +(18.5 * heightM * heightM).toFixed(1);
    healthyMax = +(24.9 * heightM * heightM).toFixed(1);
    heightDisplay = `${height.toFixed(1)} cm`;
    weightDisplay = `${weight.toFixed(1)} kg`;
  }

  const category = bmiCategory(bmi);
  const weightUnit = unitSystem === "imperial" ? "lb" : "kg";

  results = {
    bmi: +bmi.toFixed(2),
    category,
    healthy_weight_min: healthyMin,
    healthy_weight_max: healthyMax,
  };

  formatted = {
    bmi: bmi.toFixed(2),
    category,
    healthy_range: `${healthyMin}–${healthyMax} ${weightUnit}`,
    height: heightDisplay,
    weight: weightDisplay,
  };

  return { results, formatted, errors };
}

// ── Shipping ───────────────────────────────────────────────────────────────

const DEFAULT_SERVICE_TYPES = {
  standard: { multiplier: 1.0, delivery: "5–7 business days" },
  express: { multiplier: 1.5, delivery: "2–3 business days" },
  overnight: { multiplier: 2.2, delivery: "Next business day" },
};

function calculateShipping(inputs, settings = {}) {
  const errors = [];
  let results = {}, formatted = {};

  const baseCost = parseFloat(settings.base_cost ?? 50);
  const weightRate = parseFloat(settings.weight_rate ?? 10);
  const distanceRate = parseFloat(settings.distance_rate ?? 0.5);
  const symbol = settings.currency_symbol || "₹";
  const serviceConfigs = settings.service_types || DEFAULT_SERVICE_TYPES;

  const weight = toFloat(inputs.weight, "Package Weight", errors);
  const distance = toFloat(inputs.distance, "Distance", errors);
  const serviceType = String(inputs.service_type || "").toLowerCase().trim();

  if (!serviceType) errors.push("Service Type is required");

  if (errors.length) return { results, formatted, errors };

  if (weight <= 0) errors.push("Package Weight must be greater than 0");
  if (distance <= 0) errors.push("Distance must be greater than 0");
  if (!serviceConfigs[serviceType]) {
    errors.push(
      `Invalid service type '${serviceType}'. Valid: ${Object.keys(serviceConfigs).join(", ")}`
    );
  }

  if (errors.length) return { results, formatted, errors };

  const svc = serviceConfigs[serviceType];
  const multiplier = parseFloat(svc.multiplier ?? 1.0);
  const delivery = svc.delivery || "Unknown";

  const cost =
    (baseCost + weight * weightRate + distance * distanceRate) * multiplier;

  results = {
    shipping_cost: +cost.toFixed(2),
    base_cost: baseCost,
    weight_charge: +(weight * weightRate).toFixed(2),
    distance_charge: +(distance * distanceRate).toFixed(2),
    service_multiplier: multiplier,
    delivery_time: delivery,
  };

  formatted = {
    shipping_cost: fmtCurrency(cost, 2, symbol),
    base_cost: fmtCurrency(baseCost, 2, symbol),
    weight_charge: fmtCurrency(weight * weightRate, 2, symbol),
    distance_charge: fmtCurrency(distance * distanceRate, 2, symbol),
    delivery_time: delivery,
  };

  return { results, formatted, errors };
}

// ── GST ────────────────────────────────────────────────────────────────────

function calculateGst(inputs) {
  const errors = [];
  let results = {}, formatted = {};

  const amount = toFloat(inputs.amount, "Amount", errors);
  const rate = toFloat(inputs.gst_rate, "GST Rate", errors);

  if (errors.length) return { results, formatted, errors };

  if (amount <= 0) errors.push("Amount must be greater than 0");
  if (rate < 0) errors.push("GST Rate cannot be negative");

  if (errors.length) return { results, formatted, errors };

  const mode = String(inputs.mode || "exclusive").toLowerCase();
  const intraState = Boolean(inputs.intra_state);
  const symbol = inputs.currency_symbol || "₹";

  let gstAmount, basePrice, finalPrice;

  if (mode === "inclusive") {
    gstAmount = amount - (amount * 100) / (100 + rate);
    basePrice = amount - gstAmount;
    finalPrice = amount;
  } else {
    gstAmount = amount * (rate / 100);
    basePrice = amount;
    finalPrice = amount + gstAmount;
  }

  let cgst = 0, sgst = 0, igst = 0;
  if (intraState) {
    cgst = gstAmount / 2;
    sgst = gstAmount / 2;
  } else {
    igst = gstAmount;
  }

  results = {
    base_price: +basePrice.toFixed(2),
    gst_amount: +gstAmount.toFixed(2),
    final_price: +finalPrice.toFixed(2),
    gst_rate: rate,
    mode,
    intra_state: intraState,
    cgst: +cgst.toFixed(2),
    sgst: +sgst.toFixed(2),
    igst: +igst.toFixed(2),
  };

  formatted = {
    base_price: fmtCurrency(basePrice, 2, symbol),
    gst_amount: fmtCurrency(gstAmount, 2, symbol),
    final_price: fmtCurrency(finalPrice, 2, symbol),
    gst_rate: `${rate}%`,
    mode: mode.charAt(0).toUpperCase() + mode.slice(1),
    cgst: fmtCurrency(cgst, 2, symbol),
    sgst: fmtCurrency(sgst, 2, symbol),
    igst: fmtCurrency(igst, 2, symbol),
  };

  return { results, formatted, errors };
}

// ── Dispatcher ─────────────────────────────────────────────────────────────

/**
 * Main entry point. Same signature as the Python engine.
 * @param {string} calculatorType - "emi" | "bmi" | "shipping" | "gst"
 * @param {object} inputs - User input values
 * @param {object} [settings] - Widget operator settings (used by shipping)
 * @returns {{ results: object, formatted: object, errors: string[] }}
 */
export function calculate(calculatorType, inputs, settings = {}) {
  switch (calculatorType) {
    case "emi":
      return calculateEmi(inputs, settings);
    case "bmi":
      return calculateBmi(inputs);
    case "shipping":
      return calculateShipping(inputs, settings);
    case "gst":
      return calculateGst(inputs);
    default:
      return {
        results: {},
        formatted: {},
        errors: [`Unknown calculator type: ${calculatorType}`],
      };
  }
}

export { DEFAULT_SERVICE_TYPES, bmiCategory };
