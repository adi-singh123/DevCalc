import { config as loadEnv } from "dotenv";
import { createClient } from "@libsql/client";
import { createHash, randomBytes } from "node:crypto";
import path from "node:path";

loadEnv({ path: path.join(process.cwd(), ".env.local"), quiet: true });

const NVIDIA_CHAT_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const CLOUDFLARE_FLUX_MODEL = "@cf/black-forest-labs/flux-1-schnell";
const MIN_WORDS = 1_500;
const MAX_WORDS = 3_500;
const MIN_SECTIONS = 6;
const MAX_SECTIONS = 12;
const dryRun = process.argv.includes("--dry-run");
// Automated drafts must stay away from topics where a reader could rely on
// unverified health, financial, vehicle or construction guidance. Those need
// editorial research and primary sources before publication.
const RESEARCH_REQUIRED_CATEGORIES = new Set(["finance", "health", "vehicle", "construction"]);

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required.`);
  return value;
}

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function toWords(value) {
  return String(value).trim().split(/\s+/).filter(Boolean);
}

function wordCount(article) {
  return article.content
    .flatMap((section) => [section.heading, ...(section.paragraphs ?? []), ...(section.points ?? []), String(section.bodyHtml ?? "").replace(/<[^>]+>/g, " ")])
    .flatMap(toWords)
    .length;
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/g, "");
}

function parseJson(value, fallback) {
  try {
    return JSON.parse(String(value ?? ""));
  } catch {
    return fallback;
  }
}

function asArray(value, fallback = []) {
  const parsed = parseJson(value, fallback);
  return Array.isArray(parsed) ? parsed : fallback;
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normaliseForComparison(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(the|a|an|and|or|for|to|of|in|with|your|calculator)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wordSet(value) {
  return new Set(normaliseForComparison(value).split(" ").filter((word) => word.length > 2));
}

function textSimilarity(left, right) {
  const leftWords = wordSet(left);
  const rightWords = wordSet(right);
  if (!leftWords.size || !rightWords.size) return 0;
  const shared = [...leftWords].filter((word) => rightWords.has(word)).length;
  return shared / Math.min(leftWords.size, rightWords.size);
}

function safeText(value, label, min = 1, max = 3_000) {
  const text = cleanText(value);
  if (text.length < min || text.length > max) throw new Error(`${label} is not a usable length.`);
  return text;
}

function fitSeoTitle(value, fallback) {
  let title = cleanText(value);
  if (title.length < 20) title = cleanText(fallback);
  if (title.length > 65) title = title.slice(0, 65).replace(/\s+\S*$/, "").replace(/[,:;\-]+$/, "").trim();
  return safeText(title, "SEO title", 20, 65);
}

function fitSeoDescription(value, fallback, topicTitle) {
  let description = cleanText(value);
  if (description.length < 120) description = cleanText(fallback);
  if (description.length < 120) {
    description = `${cleanText(topicTitle)}. Review the inputs, a worked example, result checks and practical limits before relying on an estimate.`;
  }
  // A model can provide a short answer, while trimming a long answer at a
  // word boundary can also remove enough text to fall just below the minimum.
  // Repair the final value after trimming so one imperfect model response
  // cannot fail the entire scheduled draft.
  if (description.length > 164) description = description.slice(0, 164).replace(/\s+\S*$/, "").replace(/[,:;\-]+$/, "").trim();
  const helpfulEnding = " Review the formula, an example and the practical limits before using the result.";
  if (description.length < 120) description = `${description}${helpfulEnding}`.trim();
  if (description.length > 164) description = description.slice(0, 164).replace(/\s+\S*$/, "").replace(/[,:;\-]+$/, "").trim();
  // Extremely short titles can still leave a rare sub-120 result after the
  // previous word-boundary trim. Use a deterministic final fallback.
  if (description.length < 120) description = "Use this practical calculator guide to understand the inputs, follow an example, check the result and recognise important limitations.";
  if (!/[.!?]$/.test(description)) description = `${description}.`;
  return safeText(description, "SEO description", 120, 165);
}

function fitArticleDescription(value, topicTitle) {
  let description = cleanText(value);
  if (description.length < 80) {
    description = `${cleanText(topicTitle)} is a practical guide to the information behind the result, an illustrative scenario and the limits a reader should keep in mind.`;
  }
  if (description.length > 280) description = description.slice(0, 279).replace(/\s+\S*$/, "").replace(/[,:;\-]+$/, "").trim();
  if (!/[.!?]$/.test(description)) description = `${description}.`;
  return safeText(description, "Article description", 80, 280);
}

function shortTitle(value, max = 60) {
  const text = cleanText(value);
  return text.length <= max ? text : text.slice(0, max).replace(/\s+\S*$/, "").replace(/[,:;\-]+$/, "").trim();
}

function articleSeoForCalculator(calculator) {
  const name = cleanText(calculator.name);
  const purpose = cleanText(calculator.description).replace(/[.]+$/, "");
  const formula = parseJson(calculator.formula_json, {});
  const formulaTitle = typeof formula?.title === "string" ? cleanText(formula.title) : "";
  const suffix = formulaTitle && formulaTitle.length < 44 ? formulaTitle : purpose;
  const seoTitle = shortTitle(`${name}: ${suffix}`) || name;
  const seoDescription = fitSeoDescription(
    purpose.length < 118
      ? `${purpose}. See the inputs, an illustrative check and the limits before using the result.`
      : purpose,
    purpose,
    name,
  );
  return { seoTitle, seoDescription };
}

function readerFirstArticleTitle(calculator) {
  const name = cleanText(calculator.name);
  const purpose = cleanText(calculator.description).split(/[.!?]/)[0] ?? "";
  const withoutRepeatedName = purpose.replace(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[:\\s-]*`, "i"), "");
  return shortTitle(`${name}: ${withoutRepeatedName || "A Practical Guide"}`, 92);
}

function deterministicOption(seed, options) {
  const index = createHash("sha256").update(seed).digest().readUInt32BE(0) % options.length;
  return options[index];
}

function guideMetadata(calculator) {
  const name = cleanText(calculator.name);
  const category = String(calculator.category ?? "").toLowerCase();
  const seo = articleSeoForCalculator(calculator);
  const byCategory = {
    math: [
      { title: `${name}: Reading the Numbers Behind the Answer`, description: `See how a ${name} turns its inputs into an answer, where an illustrative calculation helps, and which checks prevent common number-entry mistakes.` },
      { title: `${name}: A Clear Method for Checking Your Result`, description: `A reader-first walkthrough of the values used by a ${name}, how they affect the answer, and how to spot a result that needs another look.` },
    ],
    education: [
      { title: `${name}: From Your Inputs to a Useful Answer`, description: `Understand what information a ${name} needs, how the result is built, and how students can check an illustrative result before using it in practice.` },
      { title: `Making Sense of a ${name} Result`, description: `This guide focuses on the decisions behind a ${name}: choosing sensible values, following a worked scenario and recognising the result's boundaries.` },
    ],
    fun: [
      { title: `What a ${name} Result Means for a Fun Check`, description: `Learn how a ${name} treats the details entered, why the same inputs matter, and why the output is for entertainment rather than a real-world judgement.` },
      { title: `${name}: The Inputs, the Pattern, and the Playful Result`, description: `A light, transparent guide to what goes into a ${name}, how to read the output and where entertainment should stop and real decisions should begin.` },
    ],
    "developer tools": [
      { title: `${name}: What It Measures and What Changes the Result`, description: `A practical guide to the data a ${name} uses, the factors that can change its output and the checks developers should make before acting on a result.` },
      { title: `Using a ${name} for a More Reliable Check`, description: `Understand the purpose of a ${name}, the inputs that matter and the limits that keep a quick result from being mistaken for a complete technical review.` },
    ],
    utility: [
      { title: `${name}: A Practical Walkthrough for Everyday Decisions`, description: `See what a ${name} is designed to answer, how to choose realistic inputs and how to read an illustrative result without overinterpreting it.` },
      { title: `Getting a Useful Result from a ${name}`, description: `This guide explains the information a ${name} works with, a simple check of the result and practical limits to remember for everyday use.` },
    ],
  };
  return { ...deterministicOption(calculator.slug, byCategory[category] ?? [
    {
      title: `${name}: What Affects the Result and How to Check It`,
      description: `Understand what a ${name} is designed to estimate, which details influence the output and what a reader should check before using an illustrative result.`,
    },
    {
      title: `A Reader's Guide to the ${name}`,
      description: `Follow the role of each input in a ${name}, see a realistic example and learn where the result is useful and where it needs more context.`,
    },
  ]), title: readerFirstArticleTitle(calculator), ...seo };
}

function comparisonMetadata(calculator, partner) {
  const left = cleanText(calculator.name);
  const right = cleanText(partner.name);
  const metadata = deterministicOption(`${calculator.slug}:${partner.slug}`, [
    {
      title: `${left} or ${right}? Choosing the Right Calculation`,
      description: `Compare what ${left} and ${right} each answer, the information they need and the situations where one calculation is more useful than the other.`,
    },
    {
      title: `${left} and ${right}: Different Questions, Different Results`,
      description: `A side-by-side look at how ${left} and ${right} differ, with illustrative scenarios and the limits to consider before treating either output as final.`,
    },
  ]);
  return {
    ...metadata,
    seoTitle: shortTitle(`${left} vs ${right}: Which Calculator to Use`),
    seoDescription: fitSeoDescription(
      `Compare ${left} and ${right}. See what each calculator measures, the inputs they use, an illustrative example, and when each result is useful.`,
      metadata.description,
      `${left} vs ${right}`,
    ),
  };
}

function guideBlueprint(calculator) {
  const name = cleanText(calculator.name);
  const category = String(calculator.category ?? "").toLowerCase();
  const blueprints = {
    math: [
      [`The problem ${name} helps solve`, `The numbers that shape the answer`, `Build the calculation step by step`, `A sample calculation from start to finish`, `Sanity checks before you use the answer`, `Where this method can mislead`],
      [`Start with the question, not the formula`, `Choosing meaningful values for ${name}`, `What happens inside the calculation`, `An illustrative result`, `Reading the result in context`, `Common number-entry traps`],
    ],
    education: [
      [`What this result can help a learner understand`, `Gather the right academic values`, `How the result is assembled`, `A classroom-style example`, `Using the answer to plan the next step`, `Limits of a single score`],
      [`From raw marks or values to a useful check`, `Which details belong in the calculation`, `The method behind ${name}`, `Walk through an illustrative scenario`, `Questions to ask after seeing the result`, `Avoiding common study-planning errors`],
    ],
    utility: [
      [`The everyday decision behind ${name}`, `Set up realistic inputs`, `How the estimate is produced`, `A practical sample scenario`, `What can change your result`, `Use the estimate with care`],
      [`Before you start: define the situation`, `The details worth checking first`, `Following the calculation`, `Testing an illustrative case`, `Turning the output into an action`, `Where a quick estimate stops`],
    ],
    "developer tools": [
      [`What ${name} checks`, `The technical values that matter`, `How the tool derives its output`, `A controlled example`, `Verify the output before acting`, `Technical limits and edge cases`],
      [`Define the system or network question first`, `Input data and assumptions`, `Tracing the calculation or check`, `An illustrative technical scenario`, `How to validate the result`, `Cases this tool does not cover`],
    ],
    fun: [
      [`What this name game does`, `The details used for the playful result`, `The pattern behind the score`, `Try an illustrative pair`, `Keep the result in perspective`, `Respect, privacy and entertainment limits`],
      [`A lighthearted way to use ${name}`, `What you type into the game`, `Why the same input gives the same output`, `A sample result for illustration`, `Sharing a result responsibly`, `What a playful score cannot tell you`],
    ],
  };
  const options = blueprints[category] ?? [
    [`The practical question behind ${name}`, `Inputs that influence the result`, `How the calculation is built`, `A realistic illustrative scenario`, `Checking whether the result makes sense`, `Important limits before acting`],
    [`Understand the decision before using the tool`, `Choose inputs that match your situation`, `What the result is based on`, `Follow an example with sample values`, `How to use the output carefully`, `When to seek more information`],
  ];
  return deterministicOption(`${calculator.slug}:outline`, options);
}

function comparisonBlueprint(leftName, rightName) {
  return [
    `The different questions ${leftName} and ${rightName} answer`,
    `Compare the inputs side by side`,
    `Where the methods take different paths`,
    `Two illustrative scenarios`,
    `Choose the calculation that fits the situation`,
    `Limits shared by both results`,
  ];
}

function normaliseBodyHtml(value, { requireHeading = true } = {}) {
  const source = String(value ?? "").trim();
  if (!source || source.length > 200_000) throw new Error("Article body is not a usable length.");
  const allowed = new Set(["h2", "h3", "p", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td", "strong", "b", "em", "i", "br", "a"]);
  const html = source.replace(/<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (_whole, closing, tag, attributes) => {
    const name = String(tag).toLowerCase();
    if (!allowed.has(name)) return "";
    if (name !== "a" || closing) return `<${closing ? "/" : ""}${name}>`;
    // Keep only first-party calculator links generated below. All other
    // attributes and external URLs are discarded.
    const href = /\bhref\s*=\s*["'](\/[a-z0-9]+(?:-[a-z0-9]+)*)["']/i.exec(String(attributes))?.[1];
    return href ? `<a href="${href}">` : "<a>";
  });
  if ((requireHeading && !/<h2>/i.test(html)) || !html.replace(/<[^>]+>/g, "").trim()) {
    throw new Error("Article body needs readable sections.");
  }
  return html;
}

function validateDraft(draft, existing) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) throw new Error("Generated slug is invalid.");
  if (existing.slugs.has(draft.slug)) throw new Error(`A blog with slug ${draft.slug} already exists.`);
  const richBody = draft.content.length === 1 ? String(draft.content[0]?.bodyHtml ?? "") : "";
  const richSectionCount = (richBody.match(/<h2>/gi) ?? []).length;
  const sectionCount = richBody ? richSectionCount : draft.content.length;
  if (sectionCount < MIN_SECTIONS || sectionCount > MAX_SECTIONS) {
    throw new Error(`Article needs ${MIN_SECTIONS}-${MAX_SECTIONS} sections.`);
  }
  if (!richBody && draft.content.some((section) => section.paragraphs.length < 1 || section.paragraphs.length > 3)) {
    throw new Error("Every section needs one to three useful paragraphs.");
  }
  const words = wordCount(draft);
  if (words < MIN_WORDS || words > MAX_WORDS) {
    throw new Error(`Article has ${words} words; it needs ${MIN_WORDS}-${MAX_WORDS}.`);
  }
  const headings = richBody
    ? [...richBody.matchAll(/<h2>([\s\S]*?)<\/h2>/gi)].map((match) => cleanText(match[1]).toLowerCase())
    : draft.content.map((section) => section.heading.toLowerCase());
  if (new Set(headings).size !== headings.length) throw new Error("Article has repeated section headings.");
  if (draft.kind === "comparison" && !(richBody ? /<table>/i.test(richBody) : draft.content.some((section) => section.table?.rows?.length))) {
    throw new Error("A calculator comparison needs one clear side-by-side table.");
  }
  validateEditorialQuality(draft, richBody, headings, existing);
}

function hasHeading(headings, expression) {
  return headings.some((heading) => expression.test(heading));
}

/**
 * Some models occasionally repeat a full paragraph at the end of a section.
 * Remove that duplicate before editorial validation rather than publishing it
 * or failing an otherwise useful daily draft. The validator below still
 * rejects any remaining near-duplicate prose.
 */
function removeRepeatedParagraphs(html) {
  const acceptedParagraphs = [];
  let removed = 0;
  const cleaned = String(html ?? "").replace(/<p>([\s\S]*?)<\/p>/gi, (whole, innerHtml) => {
    const paragraph = cleanText(innerHtml);
    if (!paragraph) return whole;
    const isRepeat = acceptedParagraphs.some(
      (previous) => textSimilarity(paragraph, previous) >= 0.9,
    );
    if (isRepeat) {
      removed += 1;
      return "";
    }
    acceptedParagraphs.push(paragraph);
    return whole;
  });
  if (removed) console.warn(`Removed ${removed} repeated generated paragraph${removed === 1 ? "" : "s"}.`);
  return cleaned;
}

function validateEditorialQuality(draft, richBody, headings, existing) {
  const body = cleanText(richBody).toLowerCase();
  const genericPhrases = ["no sign-up", "instant calculation", "best calculator", "formula explained", "verified standard"];
  if (genericPhrases.some((phrase) => body.includes(phrase))) {
    throw new Error("Article contains generic calculator boilerplate instead of reader-first guidance.");
  }
  if (/formula, example and how to use it|which calculation should you use\?|how to use a|complete guide/i.test(draft.title)) {
    throw new Error("Article title repeats an old automation template.");
  }
  if (/explained with the inputs, calculation method, practical examples|learn the inputs, calculation method/i.test(draft.description)) {
    throw new Error("Article description repeats an old automation template.");
  }
  if (existing.metadata.some((item) => textSimilarity(draft.title, item.title) >= 0.82)) {
    throw new Error("Article title is too similar to an existing blog post.");
  }
  if (existing.metadata.some((item) => textSimilarity(draft.description, item.description) >= 0.8)) {
    throw new Error("Article description is too similar to an existing blog post.");
  }
  const headingSignature = headings.join(" | ");
  if (existing.headingSignatures.some((existingHeadings) => textSimilarity(headingSignature, existingHeadings) >= 0.78)) {
    throw new Error("Article repeats the heading structure of an existing blog post.");
  }
  if (draft.sources.some((source) => source.publisher === "DevCalc")) {
    throw new Error("Internal calculator links belong in related tools, not the Sources section.");
  }

  const paragraphCount = (richBody.match(/<p>/gi) ?? []).length;
  if (paragraphCount < 8) throw new Error("Article needs enough substantial explanatory paragraphs.");
  const paragraphs = [...richBody.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((match) => cleanText(match[1])).filter(Boolean);
  if (paragraphs.some((paragraph, index) => paragraphs.slice(0, index).some((previous) => textSimilarity(paragraph, previous) >= 0.9))) {
    throw new Error("Article repeats a paragraph instead of adding useful detail.");
  }
  if ((richBody.match(/<h3>/gi) ?? []).length < 1) {
    throw new Error("Article needs at least one supporting H3 subsection for readable detail.");
  }

  const oldTemplateHeadings = ["what this calculator explains", "inputs you need", "formula or calculation method", "worked example", "how to interpret the result", "common mistakes and practical limits"];
  if (headings.filter((heading) => oldTemplateHeadings.includes(heading)).length >= 3) {
    throw new Error("Article follows the retired generic calculator-heading template.");
  }

  if (draft.kind === "guide") {
    const guideChecks = [
      [/what|meaning|purpose|question|decision|problem|situation/, "the purpose of the calculation"],
      [/input|value|detail|data|number|variable|assumption/, "the inputs that shape the result"],
      [/formula|method|how .* work|calculation|pattern|build|behind|derive/, "the calculation method"],
      [/example|worked|sample|scenario|illustrative/, "a clearly labelled worked example"],
      [/result|interpret|understand|output|action|check|validate/, "how to use or verify the result"],
      [/mistake|limit|consider|tip|care|trap|edge|privacy|respect/, "limits, cautions, or practical tips"],
    ];
    for (const [expression, label] of guideChecks) {
      if (!hasHeading(headings, expression)) throw new Error(`Guide is missing a section about ${label}.`);
    }
    if (!/illustrative|example only|sample/.test(body)) {
      throw new Error("Guide needs to identify worked-example values as illustrative.");
    }
    return;
  }

  const comparisonChecks = [
    // The comparison blueprint deliberately uses topic-specific wording such
    // as “The different questions X and Y answer”, so accept that substantive
    // equivalent instead of forcing generic “meaning” or “overview” wording.
    [/what .* mean|meaning|overview|different questions|question.*answer|purpose|role/, "what both calculators mean"],
    [/comparison|side.by.side|difference/, "a side-by-side comparison"],
    // The required outline may use “Two illustrative scenarios” instead of
    // the generic words “example” or “worked example”.
    [/example|worked|illustrative|scenario|sample/, "examples for both calculators"],
    [/when to use|which .* use|choose/, "when to use each calculator"],
    [/limit|consider|mistake/, "limitations or cautions"],
  ];
  for (const [expression, label] of comparisonChecks) {
    if (!hasHeading(headings, expression)) throw new Error(`Comparison is missing a section about ${label}.`);
  }
  const tableRows = (richBody.match(/<tr>/gi) ?? []).length;
  if (tableRows < 5) throw new Error("Comparison table needs a header plus at least four useful comparison rows.");
  if (!/illustrative|example only|sample/.test(body)) {
    throw new Error("Comparison needs to identify worked-example values as illustrative.");
  }
}

function contentProvider() {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return {
      apiKey: groqKey,
      endpoint: GROQ_CHAT_URL,
      model: process.env.GROQ_CONTENT_MODEL?.trim() || "openai/gpt-oss-120b",
    };
  }
  return {
    apiKey: requiredEnv("NVIDIA_API_KEY"),
    endpoint: NVIDIA_CHAT_URL,
    model: process.env.NVIDIA_CONTENT_MODEL?.trim() || "nvidia/nemotron-3.5-super-vl-120b-a12b",
  };
}

async function chat(provider, messages, maxTokens = 10_000, asJson = true) {
  const response = await fetch(provider.endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${provider.apiKey}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: provider.model,
      messages,
      max_tokens: maxTokens,
      temperature: 0.15,
      top_p: 0.9,
      stream: false,
      ...(asJson ? { response_format: { type: "json_object" } } : {}),
      ...(provider.endpoint === NVIDIA_CHAT_URL ? { chat_template_kwargs: { enable_thinking: false } } : {}),
    }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(`Content model failed (${response.status}): ${JSON.stringify(result)}`);
  const content = result.choices?.[0]?.message?.content;
  if (!content) throw new Error("Content model returned no content.");
  if (!asJson) return String(content).trim().replace(/^```html\s*|\s*```$/g, "");
  const normalized = String(content).trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  const start = normalized.indexOf("{");
  const end = normalized.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("Content model did not return a JSON object.");
  return JSON.parse(normalized.slice(start, end + 1));
}

function imagePrompt(topic) {
  const names = topic.calculators.map((calculator) => calculator.name).join(" and ");
  const descriptions = topic.calculators.map((calculator) => cleanText(calculator.description)).join(" ");
  return `Create a clean, original editorial illustration for a calculator blog article titled "${topic.title}". The topic is ${names}. Use the calculator purpose as context: ${descriptions}. Modern minimal vector-inspired style, calm navy and blue palette with a subtle warm accent, clear subject, professional website illustration, spacious composition. Do not include any words, letters, numbers, formulas, logos, brand marks, screenshots, fake UI, watermark, or misleading claims. Do not depict real people or medical/financial results.`.slice(0, 2_000);
}

async function generateFeaturedImage(topic) {
  const accountId = requiredEnv("CLOUDFLARE_ACCOUNT_ID");
  const token = requiredEnv("CLOUDFLARE_AI_TOKEN");
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${CLOUDFLARE_FLUX_MODEL}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({ prompt: imagePrompt(topic), steps: 6 }),
  });
  const payload = await response.json().catch(() => null);
  const encoded = payload?.result?.image;
  if (!response.ok || typeof encoded !== "string" || !encoded.trim()) {
    throw new Error(`Cloudflare image generation failed (${response.status}).`);
  }
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error("Cloudflare returned an invalid image size.");
  return { id: randomBytes(16).toString("hex"), bytes };
}

function pairKey(slugs) {
  return [...slugs].sort().join("::");
}

function comparisonTerms(calculator) {
  const ignored = new Set([
    "calculator", "calculate", "calculation", "free", "online", "tool", "tools",
    "result", "results", "estimate", "estimates", "find", "using", "your", "with",
    "from", "into", "and", "the", "for", "that", "this", "more", "data",
  ]);
  return new Set(
    `${calculator.name} ${calculator.description}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !ignored.has(word)),
  );
}

function isMeaningfulComparison(left, right) {
  if (String(left.category).toLowerCase() !== String(right.category).toLowerCase()) return false;
  const leftTerms = comparisonTerms(left);
  const rightTerms = comparisonTerms(right);
  const sharedTerms = [...leftTerms].filter((term) => rightTerms.has(term));
  // An explicit compare_with relationship alone is too broad. Require shared
  // subject language so the generated comparison answers a real user choice.
  return sharedTerms.length >= 2;
}

function candidateFor(calculator, calculators, existing) {
  if (RESEARCH_REQUIRED_CATEGORIES.has(String(calculator.category).toLowerCase())) return [];
  const linkedSlugs = asArray(calculator.compare_with_json).filter((slug) => typeof slug === "string");
  const partner = linkedSlugs
    .map((slug) => calculators.find((item) => item.slug === slug))
    .find((item) => item && !RESEARCH_REQUIRED_CATEGORIES.has(String(item.category).toLowerCase()) && isMeaningfulComparison(calculator, item));
  const guideSlug = slugify(`${calculator.slug}-practical-guide`);
  const comparisonSlug = partner ? slugify(`${calculator.slug}-vs-${partner.slug}`) : "";
  const guide = guideMetadata(calculator);
  const comparison = partner ? comparisonMetadata(calculator, partner) : null;
  const alreadyHasGuide = existing.calculatorGuides.has(String(calculator.slug));
  const comparisonKey = partner ? pairKey([String(calculator.slug), String(partner.slug)]) : "";
  const alreadyHasComparison = comparisonKey && existing.comparisons.has(comparisonKey);
  const options = [
    !alreadyHasGuide && !existing.slugs.has(guideSlug) && {
      kind: "guide",
      slug: guideSlug,
      ...guide,
      calculators: [calculator],
    },
    partner && !alreadyHasComparison && !existing.slugs.has(comparisonSlug) && {
      kind: "comparison",
      slug: comparisonSlug,
      ...comparison,
      calculators: [calculator, partner],
    },
  ].filter(Boolean);
  return options;
}

function selectTopic(calculators, existing) {
  const candidates = calculators.flatMap((calculator) => candidateFor(calculator, calculators, existing));
  if (!candidates.length) throw new Error("No new calculator-only blog topic is available. Add new calculators or archive duplicate drafts.");
  // Deterministic rotation means the workflow does not choose unrelated "news" topics.
  const seed = createHash("sha256").update(todayInIndia()).digest().readUInt32BE(0);
  return candidates[seed % candidates.length];
}

function calculatorFacts(calculator) {
  const formula = parseJson(calculator.formula_json, {});
  const faqs = asArray(calculator.faqs_json)
    .map((faq) => ({ question: cleanText(faq?.question), answer: cleanText(faq?.answer) }))
    .filter((faq) => faq.question && faq.answer)
    .slice(0, 4);
  return {
    slug: calculator.slug,
    name: calculator.name,
    description: cleanText(calculator.description),
    category: calculator.category,
    formula: typeof formula === "object" && !Array.isArray(formula) ? formula : {},
    existingCalculatorFaqs: faqs,
    sourceUrl: `https://www.devcalc.in/${calculator.slug}`,
  };
}

function internalToolLinksHtml(topic) {
  const links = topic.calculators
    .map((calculator) => `<a href="/${calculator.slug}">${cleanText(calculator.name)}</a>`)
    .join(topic.calculators.length === 2 ? " and " : ", ");
  const label = topic.calculators.length === 1 ? "this related calculator" : "these related calculators";
  return `<p><strong>Try it with your own inputs:</strong> Open ${label}, ${links}, to check a scenario with your own numbers. The worked values in this guide are illustrative only.</p>`;
}

async function buildDraft(provider, topic) {
  const facts = topic.calculators.map(calculatorFacts);
  const brief = topic.kind === "comparison"
    ? "Teach the difference between both calculations. Explain what each one means, how their inputs and methods differ, when each should be used, and where neither should be treated as final advice. Do not declare a universal winner."
    : "Teach the calculation in plain English: what it answers, the inputs, the formula or method, a worked example, result interpretation, mistakes and limitations.";
  const outline = topic.kind === "comparison"
    ? comparisonBlueprint(cleanText(topic.calculators[0].name), cleanText(topic.calculators[1].name))
    : guideBlueprint(topic.calculators[0]);
  const requiredStructure = topic.kind === "comparison"
    ? `Use these H2 sections in this order, adapted naturally to the topic: ${outline.join("; ")}. The side-by-side comparison must contain exactly one HTML table with a header and at least these rows: purpose, primary inputs, calculation method, output, and best use case. Give a short illustrative example for both calculators, clearly labelled as illustrative.`
    : `Use these H2 sections in this order, adapted naturally to the topic: ${outline.join("; ")}. Include at least one useful H3 below the section about the method or the illustrative scenario. Explain every formula symbol or calculation step using only the supplied facts. Label all example values as illustrative; never present them as official rates, thresholds, rules, or personalised advice.`;
  const generatedBody = await chat(provider, [
    {
      role: "system",
      content: "You are DevCalc's cautious calculator editor. Return HTML only. Write original, clear, reader-first content. You must never invent figures, laws, rates, accuracy claims, citations, search demand, or company news. Use only the supplied calculator facts. Do not repeat the same idea in multiple sections. Do not use sales language, keyword stuffing, or claims of being best/official/verified. For health, finance, tax or legal tools, include a plain limitation that results are estimates or planning aids and official/professional guidance applies where needed.",
    },
    {
      role: "user",
      content: `Create a calculator-only ${topic.kind} article. Topic title: ${topic.title}. Editorial brief: ${brief}\n\nCalculator facts: ${JSON.stringify(facts)}\n\nQuality structure: ${requiredStructure}\n\nReturn only the article HTML, with no markdown fences, commentary or JSON. Use only h2, h3, p, ul, ol, li, table, thead, tbody, tr, th, td, strong, em, b, i and br tags. Write 6-12 H2 sections and ${MIN_WORDS}-${MAX_WORDS} useful words, but never pad with generic filler. Every paragraph must help a reader understand the calculator or decide how to use it. The final H2 must be a topic-specific limitations, cautions, edge-cases, privacy, or practical-checks section and must explain at least two concrete ways a result can be misunderstood. Do not include an FAQ section. Do not include links, images, attributes, markdown, sources, external rates, claims or invented facts. Do not reuse generic headings such as “What This Calculator Explains”, “Inputs You Need”, “Formula or Calculation Method”, “Worked Example”, or “How to Interpret the Result”. Use the supplied topic-specific outline and make every heading specific to this calculator. Never use generic sales phrases such as instant calculation, no sign-up, best calculator, formula explained, or verified standard.`,
    },
  ], 3_500, false);
  const bodyHtml = normaliseBodyHtml(
    removeRepeatedParagraphs(`${generatedBody}${internalToolLinksHtml(topic)}`),
  );

  return {
    slug: topic.slug,
    title: topic.title,
    seoTitle: fitSeoTitle(topic.seoTitle ?? topic.title, topic.title),
    seoDescription: fitSeoDescription(topic.seoDescription ?? topic.description, topic.description, topic.title),
    description: fitArticleDescription(topic.description, topic.title),
    category: topic.calculators[0].category,
    author: "DevCalc Editorial Desk",
    publishedDate: todayInIndia(),
    readingTime: "",
    image: "",
    imageAlt: "",
    keywords: [...new Set([...topic.calculators.map((calculator) => calculator.name), topic.calculators[0].category, `${topic.calculators[0].category} calculator`, "calculator guide", "calculation example"].map(cleanText).filter(Boolean))].slice(0, 8),
    lastVerified: todayInIndia(),
    effectiveDate: "",
    // Related calculators are rendered as internal tools. They are not
    // evidence sources, so leave this empty until an editor adds a verified
    // primary source in the CMS.
    sources: [],
    kind: topic.kind,
    relatedCalculatorSlugs: topic.calculators.map((calculator) => calculator.slug),
    content: [{ heading: "", paragraphs: [], bodyHtml }],
    faqs: [],
  };
}

async function completeArticleLength(provider, draft, topic) {
  let completedDraft = draft;

  // Models occasionally stop just short of the required length. Extend in
  // small, useful increments instead of discarding an otherwise good draft.
  for (let extensionAttempt = 0; extensionAttempt < 3; extensionAttempt += 1) {
    const currentWords = wordCount(completedDraft);
    if (currentWords >= MIN_WORDS) return completedDraft;

    const existingBody = completedDraft.content[0].bodyHtml;
    const headingCount = (existingBody.match(/<h2>/gi) ?? []).length;
    const canAddSection = headingCount < MAX_SECTIONS;
    const missingWords = MIN_WORDS - currentWords;
    const requestedWords = Math.min(750, Math.max(420, missingWords + 220));
    const extension = await chat(provider, [
      {
        role: "system",
        content: "You are DevCalc's cautious calculator editor. Add original, genuinely useful detail using only supplied calculator facts. Do not repeat content, introduce external rates, laws, statistics, health thresholds, sources or claims. Do not add an FAQ.",
      },
      {
        role: "user",
        content: `Topic: ${topic.title}. Calculator facts: ${JSON.stringify(topic.calculators.map(calculatorFacts))}. Existing article HTML: ${existingBody}. Add at least ${requestedWords} useful words. ${canAddSection ? "Start with one unique h2 heading followed by 2-3 substantial p paragraphs." : "Do not add another heading; add 2-3 substantial p paragraphs that deepen the final section."} Return only HTML, with no markdown fence, JSON or commentary. Use only h2, h3, p, ul, ol, li, table, thead, tbody, tr, th, td, strong, em, b, i and br tags.`,
      },
    ], 1_400, false);
    const bodyHtml = normaliseBodyHtml(extension, { requireHeading: canAddSection });
    completedDraft = {
      ...completedDraft,
      content: [{
        ...completedDraft.content[0],
        bodyHtml: removeRepeatedParagraphs(`${existingBody}${bodyHtml}`),
      }],
    };
  }

  return completedDraft;
}

async function main() {
  const databaseUrl = requiredEnv("TURSO_DATABASE_URL");
  const databaseAuthToken = requiredEnv("TURSO_AUTH_TOKEN");
  const database = createClient({ url: databaseUrl, authToken: databaseAuthToken });
  try {
    const [calculatorResult, blogResult] = await Promise.all([
      database.execute(`SELECT slug, name, description, category, compare_with_json, formula_json, faqs_json FROM calculators WHERE status = 'published' ORDER BY is_popular DESC, sort_order, name`),
      database.execute("SELECT slug, title, seo_description, description, content_json, related_calculator_slugs_json FROM blog_posts WHERE status IN ('draft', 'published')"),
    ]);
    const calculators = calculatorResult.rows.map((row) => ({ ...row }));
    const existing = {
      slugs: new Set(blogResult.rows.map((row) => String(row.slug))),
      calculatorGuides: new Set(),
      comparisons: new Set(),
      metadata: blogResult.rows.map((row) => ({
        title: cleanText(row.title),
        description: cleanText(row.seo_description || row.description),
      })),
      headingSignatures: blogResult.rows.map((row) => {
        const sections = asArray(row.content_json);
        const bodyHtml = String(sections[0]?.bodyHtml ?? "");
        const headings = bodyHtml
          ? [...bodyHtml.matchAll(/<h2>([\s\S]*?)<\/h2>/gi)].map((match) => cleanText(match[1]))
          : sections.map((section) => cleanText(section?.heading));
        return headings.join(" | ");
      }).filter(Boolean),
    };
    for (const row of blogResult.rows) {
      const related = asArray(row.related_calculator_slugs_json).filter((slug) => typeof slug === "string");
      if (related.length === 1) existing.calculatorGuides.add(related[0]);
      if (related.length > 1) existing.comparisons.add(pairKey(related));
    }
    const topic = selectTopic(calculators, existing);
    console.log(`Selected calculator-only ${topic.kind} topic: ${topic.title}`);
    console.log(`Related calculators: ${topic.calculators.map((calculator) => calculator.slug).join(", ")}`);
    if (dryRun) return;

    const provider = contentProvider();
    let lastError;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const draft = await completeArticleLength(provider, await buildDraft(provider, topic), topic);
        validateDraft(draft, existing);
        draft.readingTime = `${Math.max(1, Math.ceil(wordCount(draft) / 220))} min read`;
        const featuredImage = await generateFeaturedImage(topic);
        draft.image = `/cms-image/${featuredImage.id}`;
        draft.imageAlt = `Illustration for ${topic.title}`;
        await database.execute({
          sql: "INSERT INTO cms_images (id, mime_type, bytes) VALUES (?, 'image/jpeg', ?)",
          args: [featuredImage.id, featuredImage.bytes],
        });
        try {
          await database.execute({
          sql: `INSERT INTO blog_posts (slug, title, seo_title, seo_description, description, category, author, published_at, reading_time, image_url, image_alt, keywords_json, last_verified_at, effective_date, sources_json, related_calculator_slugs_json, content_json, faqs_json, status, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', 0)`,
          args: [draft.slug, draft.title, draft.seoTitle, draft.seoDescription, draft.description, draft.category, draft.author, draft.publishedDate, draft.readingTime, draft.image, draft.imageAlt, JSON.stringify(draft.keywords), draft.lastVerified, draft.effectiveDate, JSON.stringify(draft.sources), JSON.stringify(draft.relatedCalculatorSlugs), JSON.stringify(draft.content), JSON.stringify(draft.faqs)],
          });
        } catch (error) {
          await database.execute({ sql: "DELETE FROM cms_images WHERE id = ?", args: [featuredImage.id] });
          throw error;
        }
        console.log(`Created CMS review draft: ${draft.slug}`);
        return;
      } catch (error) {
        lastError = error;
        console.warn(`Draft attempt ${attempt} failed: ${error instanceof Error ? error.message : String(error)}`);
        if (attempt < 2) {
          // A full long-form answer consumes most of this account's minute
          // budget. Wait for its window to reset before a corrective retry.
          await new Promise((resolve) => setTimeout(resolve, 65_000));
        }
      }
    }
    throw lastError;
  } finally {
    database.close();
  }
}

await main();
