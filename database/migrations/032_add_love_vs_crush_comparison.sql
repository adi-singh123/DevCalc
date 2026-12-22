INSERT OR IGNORE INTO comparison_pages (
  slug, name, description, comparison_type, left_label, right_label,
  seo_title, seo_description, seo_keywords_json, comparison_rows_json,
  steps_json, content_html, faqs_json, related_calculator_slugs_json, status, sort_order
) VALUES (
  'love-vs-crush',
  'Love vs Crush Calculator',
  'Compare two just-for-fun name games side by side. Enter the same name on both cards, try two different names, and understand what each playful score does—and does not—mean.',
  'love-vs-crush', 'Love Calculator', 'Crush Calculator',
  'Love vs Crush Calculator: Compare Name Game Scores | DevCalc',
  'Compare Love Calculator and Crush Calculator name-game scores. See how each entertainment tool works, try both with your names and understand their limitations.',
  json('["love vs crush calculator","love calculator vs crush calculator","crush percentage calculator","name compatibility game"]'),
  json('[
    {"criterion":"What you enter","left":"Your name and another name","right":"Your name and your crush name"},
    {"criterion":"What it returns","left":"A playful name-pattern score","right":"A separate playful name-pattern score"},
    {"criterion":"Best use","left":"A casual game with a friend or partner","right":"A lighthearted way to talk about a crush"},
    {"criterion":"What it cannot do","left":"Measure trust, consent or real compatibility","right":"Tell you how another person feels or predict a relationship"},
    {"criterion":"How to use it well","left":"Share it as entertainment only","right":"Keep it respectful and do not use it to pressure anyone"}
  ]'),
  json('[
    {"step":1,"title":"Enter your name","description":"Type the same name in both cards. The shared field stays in sync so you do not need to repeat it."},
    {"step":2,"title":"Add the two names you want to try","description":"Enter one name for the Love Calculator and one name for the Crush Calculator."},
    {"step":3,"title":"Compare the two playful results","description":"Select Compare Love and Crush to see both deterministic name-game scores side by side."},
    {"step":4,"title":"Keep the result in perspective","description":"The score is for entertainment only. Respectful communication—not a calculator—matters in real relationships."}
  ]'),
  '<h2>Love calculator vs crush calculator</h2><p>Both tools are light name games. They create a repeatable score from the letters entered, so the same pair of names will produce the same score in that tool. The score is not based on a person&apos;s feelings, private information, astrology or a real compatibility test.</p><h2>Why the scores can be different</h2><p>The two games use different name patterns. That means one pair can receive a higher score on one side than the other. It is a feature of the game, not a signal that one relationship is better or more likely.</p><h2>A healthier way to use these games</h2><p>Use the result as a joke, an icebreaker or something to share with friends. Never treat a percentage as permission, proof of interest or a reason to ignore someone&apos;s boundaries. Honest, respectful conversation is the only useful way to understand a real connection.</p><h2>What a name score cannot include</h2><p>Real relationships depend on values, communication, timing, safety, consent, trust and shared choices. A pair of names contains none of that information. This comparison is designed to make the limitation clear while still keeping the game fun.</p>',
  json('[
    {"question":"Is Love vs Crush Calculator accurate?","answer":"It is accurate only as a repeatable entertainment game: the same names create the same result in each tool. It cannot measure compatibility or predict feelings."},
    {"question":"Why are the Love and Crush scores different?","answer":"Each side uses a different name-game pattern, so it can produce a different score from the same names. The difference has no real-world meaning."},
    {"question":"Does a high score mean someone likes me?","answer":"No. A score is not evidence of another person&apos;s interest. Ask respectfully and accept their answer and boundaries."},
    {"question":"Are my names stored?","answer":"The comparison is calculated in your browser from the names you type. Do not enter sensitive personal information."},
    {"question":"Can I share the result?","answer":"You can share it as a lighthearted game, but avoid sharing someone else&apos;s name or result without their comfort and permission."}
  ]'),
  json('["love-calculator","crush-calculator","friendship-calculator","flames-calculator"]'),
  'published', 2
);
