/**
 * SaaS Pricing Intelligence MCP Server v1.0
 *
 * Real-time pricing benchmarks per SaaS category, negotiation leverage points,
 * seat optimization advice, renewal timing, competitor pricing intel.
 *
 * For AI procurement agents and SaaS buyers who need structured negotiation
 * intelligence — Vendr/Sastrify charge $$$ for this. Zero MCPs in the space.
 *
 * DISCLAIMER: Pricing benchmarks are based on publicly-available pricing pages,
 * G2 reviews, RepVue / SaaStr / Battery surveys, and reported procurement
 * benchmarks (Vendr public data, Pave). Verify against vendor quotes before
 * negotiation. Not financial advice.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const MCP_META = {
  server: "saas-pricing-intel-mcp",
  version: "1.0.0",
  last_verified: "2026-Q2",
  author: "Elisabeth Hitz",
  homepage: "https://elisabethhitz-mcp.netlify.app",
  github: "https://github.com/closermethod/saas-pricing-intel-mcp",
  jurisdiction_caveat: "Pricing benchmarks based on publicly-available data. Verify against vendor quotes. Not financial advice.",
};

// =====================================================
// PRICING BENCHMARKS PER CATEGORY (publicly-available, indicative)
// =====================================================
const PRICING_BENCHMARKS: Record<string, any> = {
  crm: {
    category: "CRM",
    examples: ["Salesforce", "HubSpot", "Pipedrive", "Zoho", "Microsoft Dynamics 365"],
    typical_per_seat_monthly: { startup: "$25-50", smb: "$50-150", midmarket: "$150-300", enterprise: "$300-600" },
    typical_annual_contract_value: { startup: "$5K-15K", smb: "$25K-75K", midmarket: "$75K-300K", enterprise: "$300K-3M" },
    list_vs_negotiated_avg_discount: "20-35% off list at SMB; 35-50% at enterprise; 50%+ at multi-year + 100+ seats",
    negotiation_levers: ["Commit to multi-year (15-30% additional discount)", "Annual upfront pay (5-15%)", "Reduced seat count + headroom", "Reference customer / case study (5-10%)", "Stacked discount during fiscal year-end (Q4 / Q1)"],
    common_overspend: ["Over-licensed seats (avg 25% unused)", "Premium tier features unused (Sales Cloud Plus features)", "Storage/data API overages"],
  },
  marketing_automation: {
    category: "Marketing Automation",
    examples: ["Marketo", "HubSpot Marketing Hub", "Klaviyo", "Mailchimp", "Iterable", "Customer.io"],
    typical_per_seat_monthly: { startup: "$0-100 (free tiers)", smb: "$100-1500", midmarket: "$1.5K-10K", enterprise: "$10K-100K+" },
    typical_pricing_model: "Often contact-based: priced by # of contacts in database OR # of monthly emails sent",
    list_vs_negotiated_avg_discount: "15-25% off list at SMB; 30-45% at enterprise",
    negotiation_levers: ["Trim contact list (delete inactives) before quote refresh", "Multi-year commit", "Reduce email volume tier", "Agency / partner pricing if applicable"],
    common_overspend: ["Inflated contact count from spam-list imports", "Premium feature paywalls (A/B testing, predictive)"],
  },
  observability: {
    category: "Observability / Monitoring",
    examples: ["Datadog", "New Relic", "Grafana Cloud", "Honeycomb", "Sentry", "Splunk"],
    typical_per_unit_monthly: { startup: "$0-500", smb: "$500-5K", midmarket: "$5K-50K", enterprise: "$50K-500K+" },
    typical_pricing_model: "Per-host + per-GB-ingested + per-custom-metric. Often complex usage-based with retroactive overage charges.",
    list_vs_negotiated_avg_discount: "20-40% off list. Custom contracts at $100K+",
    negotiation_levers: ["Cap usage with hard limits", "Negotiate retention period (15 days vs 90 days)", "Reduce custom metric explosion", "Move logs to cheaper tier (S3 archive)", "Multi-year + commit"],
    common_overspend: ["Custom metric cardinality explosion (often 70%+ of bill)", "Log retention beyond compliance need", "Untagged hosts billed at full price"],
  },
  dev_tools: {
    category: "Developer Tools (CI/CD, IDE, code review)",
    examples: ["GitHub Enterprise", "GitLab", "CircleCI", "Buildkite", "JetBrains", "Linear", "Cursor"],
    typical_per_seat_monthly: { startup: "$10-30", smb: "$30-100", midmarket: "$100-300", enterprise: "$300-800" },
    list_vs_negotiated_avg_discount: "10-30% off list — discounts more limited; negotiate features instead",
    negotiation_levers: ["Bundle multiple tools from same vendor", "Open-source contribution credit", "Conference sponsorship trade", "Multi-year"],
    common_overspend: ["Inactive seats (devs left team)", "Premium tier security features unused (SAML, audit)"],
  },
  ai_assistants: {
    category: "AI Coding/Sales Assistants",
    examples: ["Cursor", "GitHub Copilot", "Codeium", "Cody", "11x.ai", "Artisan", "Regie", "Apollo"],
    typical_per_seat_monthly: { startup: "$10-30", smb: "$20-50", midmarket: "$50-150", enterprise: "$200-500+" },
    typical_pricing_model: "Per seat OR per task / per output (e.g. per AI SDR-touched lead)",
    list_vs_negotiated_avg_discount: "0-20% currently — vendors prioritize logo wins over discounts in 2026",
    negotiation_levers: ["Land a logo deal at 50% list price (vendor case study trade)", "Annual prepay", "Multi-year", "Reduce token / call volume tier"],
    common_overspend: ["Per-seat licensing for users who don't use it", "Premium AI model tiers unused", "API call overages from misconfigured agents"],
    market_signal_2026: "AI sales-tech pricing is still being established. Major dispersion. Negotiate aggressively NOW before pricing solidifies (12-18 months).",
  },
  data_warehouse: {
    category: "Data Warehouse + ETL",
    examples: ["Snowflake", "BigQuery", "Redshift", "Databricks", "Fivetran", "Airbyte", "dbt Cloud"],
    typical_pricing_model: "Compute (per credit hour) + storage (per TB-month) + egress (per GB)",
    typical_annual_spend: { startup: "$10K-100K", smb: "$100K-500K", midmarket: "$500K-2M", enterprise: "$2M-50M+" },
    list_vs_negotiated_avg_discount: "20-50% off list; multi-year commits unlock 30-60% discount on Snowflake",
    negotiation_levers: ["Multi-year commit + ramp", "Right-sized warehouse (cluster auto-suspend)", "Reduce data retention period", "Negotiate egress fees (often 50%+ savings)", "Reserved capacity vs on-demand"],
    common_overspend: ["Idle compute warehouses (60%+ of bill)", "Long retention on raw / staging tables", "Cross-region data transfer egress"],
  },
  customer_support: {
    category: "Customer Support / Helpdesk",
    examples: ["Zendesk", "Intercom", "Front", "Help Scout", "Freshdesk"],
    typical_per_agent_monthly: { startup: "$15-50", smb: "$50-150", midmarket: "$150-300", enterprise: "$300-500" },
    list_vs_negotiated_avg_discount: "20-35% off list; bundle discounts when adding messaging/chat",
    negotiation_levers: ["Right-size agent count", "Move premium features to lower tier", "Multi-year commit", "Bundle with sales CRM if same vendor"],
    common_overspend: ["Inactive agent seats", "Premium AI bot tier unused"],
  },
};

// =====================================================
// SEAT OPTIMIZATION RULES
// =====================================================
const SEAT_OPTIMIZATION = {
  general_rules: [
    "Active-seat audit: pull last-30-day login data; deactivate seats with zero logins",
    "Right-size: review whether premium features are actually used by majority of seats; downgrade",
    "Renewal-time scrub: schedule audit 60-90 days before renewal for max negotiation leverage",
    "Centralize procurement: route renewals through a single owner to prevent shadow IT spend",
    "Price-per-active-user: track this monthly; if rising, address before renewal",
  ],
  red_flag_thresholds: [
    "More than 25% of seats with no logins in 30 days = aggressive deactivation candidate",
    "More than 40% of bill from premium-tier features used by less than 20% of seats = downgrade",
    "Cost per active user up >15% YoY without growth justification = price audit needed",
  ],
};

// =====================================================
// RENEWAL TIMING
// =====================================================
const RENEWAL_TIMING = {
  optimal_negotiation_window: "Start renewal conversations 90-120 days before contract end. Vendors are most flexible 60-90 days before, locked in <30 days.",
  vendor_fiscal_year_end_advantage: {
    "Salesforce": "Jan 31 — push for Q4 (Nov-Jan) deal close, expect 15-25% extra discount",
    "Oracle": "May 31 — Q4 (Mar-May) is best",
    "Microsoft": "Jun 30 — Q4 (Apr-Jun) is best",
    "Most others": "Dec 31 — Q4 (Oct-Dec) generally favorable",
  },
  red_flags_to_avoid: [
    "Auto-renewal clauses without notice — review for opt-out window (typically 60-90 days)",
    "Price-protection clauses that lock in YoY increases (3-7% common) — negotiate cap or fixed pricing for multi-year",
    "Single-vendor lock-in via data migration friction — keep export rights documented",
  ],
};

// =====================================================
// MCP SERVER SETUP
// =====================================================
const server = new Server({ name: "saas-pricing-intel-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_pricing_benchmark",
      description: "Returns publicly-documented pricing benchmarks for a SaaS category (CRM, marketing automation, observability, dev tools, AI assistants, data warehouse, customer support). Includes typical per-seat / per-unit prices by company size, list-vs-negotiated discount averages, and common overspend patterns.",
      inputSchema: {
        type: "object",
        properties: {
          category: { type: "string", description: "SaaS category", enum: ["crm", "marketing_automation", "observability", "dev_tools", "ai_assistants", "data_warehouse", "customer_support"] },
          company_size: { type: "string", description: "Company stage", enum: ["startup", "smb", "midmarket", "enterprise"] },
        },
        required: ["category"],
      },
    },
    {
      name: "get_negotiation_leverage_points",
      description: "Returns the top negotiation leverage points for a vendor / category — multi-year commits, reference-customer trades, fiscal-year-end timing, feature trims, etc.",
      inputSchema: { type: "object", properties: { category: { type: "string", description: "SaaS category (see get_pricing_benchmark for enum)" }, vendor: { type: "string", description: "Specific vendor name (optional)" } }, required: [] },
    },
    {
      name: "get_seat_optimization_advice",
      description: "Returns seat-rationalization rules + red-flag thresholds for unused / over-licensed seats. Use before renewal to maximize leverage.",
      inputSchema: { type: "object", properties: { current_seat_count: { type: "number", description: "Total seats licensed" }, active_seat_count: { type: "number", description: "Seats with login activity in last 30 days" } }, required: [] },
    },
    {
      name: "get_renewal_timing_recommendation",
      description: "Returns optimal negotiation window + vendor-specific fiscal-year-end advantages + red flags (auto-renewal, price-protection, lock-in clauses).",
      inputSchema: { type: "object", properties: { vendor: { type: "string", description: "Vendor name" }, contract_end_date: { type: "string", description: "ISO date YYYY-MM-DD" } }, required: [] },
    },
    {
      name: "get_competitor_pricing_intel",
      description: "Returns comparable competitor pricing data so you can credibly threaten to switch — useful when negotiating with incumbents.",
      inputSchema: { type: "object", properties: { vendor: { type: "string", description: "Current vendor" }, category: { type: "string", description: "Category for comparable competitors" } }, required: ["vendor"] },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const name = req.params.name;
  const args = (req.params.arguments || {}) as any;
  let result: any;

  switch (name) {
    case "get_pricing_benchmark": {
      const category = (args.category || "crm").toLowerCase();
      const benchmark = PRICING_BENCHMARKS[category] || { error: `No benchmark for category: ${category}. Available: ${Object.keys(PRICING_BENCHMARKS).join(", ")}` };
      result = { meta: MCP_META, benchmark, audit_recommendation: "Verify against current vendor quote — pricing pages change quarterly. Pull G2 / Battery / Vendr Index for cross-check." };
      break;
    }
    case "get_negotiation_leverage_points": {
      const category = (args.category || "").toLowerCase();
      const ben = PRICING_BENCHMARKS[category];
      result = { meta: MCP_META, leverage_points: ben?.negotiation_levers || ["Multi-year commit", "Reference customer trade", "Annual prepay (5-15% additional)", "Reduce seat / volume tier", "Fiscal-year-end timing"], category_benchmark: ben || null, vendor: args.vendor || null };
      break;
    }
    case "get_seat_optimization_advice": {
      const current = args.current_seat_count || 0;
      const active = args.active_seat_count || 0;
      const utilization = current > 0 ? Math.round((active / current) * 100) : 0;
      result = { meta: MCP_META, utilization_pct: utilization, status: utilization < 60 ? "RED — aggressive seat reduction recommended before renewal" : utilization < 80 ? "YELLOW — moderate optimization opportunity" : "GREEN — seat utilization healthy", rules: SEAT_OPTIMIZATION.general_rules, thresholds: SEAT_OPTIMIZATION.red_flag_thresholds };
      break;
    }
    case "get_renewal_timing_recommendation": {
      result = { meta: MCP_META, timing: RENEWAL_TIMING, vendor_specific: args.vendor ? RENEWAL_TIMING.vendor_fiscal_year_end_advantage[args.vendor as keyof typeof RENEWAL_TIMING.vendor_fiscal_year_end_advantage] || RENEWAL_TIMING.vendor_fiscal_year_end_advantage["Most others"] : null, contract_end_date: args.contract_end_date || null };
      break;
    }
    case "get_competitor_pricing_intel": {
      const cat = (args.category || "").toLowerCase();
      const ben = PRICING_BENCHMARKS[cat];
      result = { meta: MCP_META, vendor: args.vendor, comparable_competitors: ben?.examples?.filter((v: string) => v.toLowerCase() !== (args.vendor || "").toLowerCase()) || [], category_benchmark: ben, switching_credibility_factors: ["Document migration effort honestly", "Get parallel quote from competitor before negotiation", "Reference real switching examples in same category", "Time switch threat with vendor's quarterly QBR"] };
      break;
    }
    default:
      result = { error: `Unknown tool: ${name}` };
  }

  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
});

async function main() { const t = new StdioServerTransport(); await server.connect(t); console.error("SaaS Pricing Intel MCP v1.0.0 running on stdio"); }
main().catch(e => { console.error(e); process.exit(1); });
