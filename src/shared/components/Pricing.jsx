import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";

const PLANS = [
  {
    name: "Starter",
    monthly: 0,
    yearly: 0,
    tagline: "Try it out, no card required",
    features: ["1 active widget", "Community support", "ORM Consult branding", "Basic analytics"],
  },
  {
    name: "Growth",
    monthly: 2499,
    yearly: 1999,
    tagline: "For growing teams",
    popular: true,
    features: ["Unlimited widgets", "Remove branding", "Priority support", "Advanced analytics", "Custom domains"],
  },
  {
    name: "Scale",
    monthly: 6499,
    yearly: 5499,
    tagline: "For agencies & larger sites",
    features: ["Everything in Growth", "Team seats", "White-label embeds", "Dedicated support", "SLA & onboarding"],
  },
];

const formatINR = (amount) => amount.toLocaleString("en-IN");

/**
 * Pricing.jsx (Child of HomePage) -- NEW section, no equivalent existed
 * before. Self-contained: owns its own plan data since HomePage.jsx's
 * "content lives in the parent" convention doesn't have a pricing shape
 * defined yet. Wired into HomePage.jsx alongside the other sections.
 */
function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <section id="pricing" className="relative py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-600">Pricing</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
            Simple pricing that scales with you
          </h2>
          <p className="mt-4 text-gray-600">No hidden fees. Cancel anytime.</p>

          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50 p-1.5">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${!yearly ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${yearly ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
            >
              Yearly
            </button>
          </div>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className={`relative rounded-2xl border p-8 ${
                plan.popular
                  ? "border-primary-300 bg-gradient-to-b from-primary-50 to-white shadow-xl"
                  : "border-gray-100 bg-white shadow-sm"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold text-white shadow-md">
                  <Zap size={12} fill="currentColor" /> Most popular
                </span>
              )}

              <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
              <p className="mt-1 text-sm text-gray-500">{plan.tagline}</p>

              <div className="mt-6 flex items-end gap-1">
                <span className="text-4xl font-bold text-gray-900">
                  &#8377;{formatINR(yearly ? plan.yearly : plan.monthly)}
                </span>
                <span className="pb-1 text-sm text-gray-500">/mo</span>
              </div>

              <ul className="mt-6 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                    <Check size={16} className="mt-0.5 shrink-0 text-primary-600" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                className={`mt-8 w-full rounded-xl py-3 text-sm font-semibold transition-all ${
                  plan.popular
                    ? "gradient-btn"
                    : "border border-gray-200 text-gray-700 hover:border-primary-300 hover:text-primary-700"
                }`}
              >
                Get started
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Pricing;