# KALU AI — MASTER KNOWLEDGE & SYSTEM REQUIREMENTS

> Provided by Haabishan on 2026-12-10. This is the master product and AI
> requirements specification for KALU. Implementation assessment and roadmap:
> see `KALU-AI-PLAN.md` in this folder.
>
> Summary of the spec: KALU AI is a personal fashion consultant, stylist and
> shopping assistant for the KALU portal — not an ordinary chatbot. Eight
> core knowledge areas: (1) skin tone & undertone, (2) body proportions &
> fit, (3) colour science & coordination, (4) fabric & material,
> (5) climate & environment, (6) personal style, (7) outfit coordination &
> styling, (8) KALU product & inventory knowledge (authoritative database;
> never invent products/prices/sizes/colours/stock).
>
> Eight functions: personal colour consultant, fit consultant, fabric
> consultant, fashion stylist, smart product recommendation, personal
> fashion profile (with consent, editable/deletable), fashion knowledge
> assistant, continuous personalisation from explicit feedback only.
>
> Architecture: customer website -> Vercel secure API routes -> AI model API
> -> Supabase database -> personalised recommendations. Server-side keys
> only, RLS, consent before collecting photos/measurements, privacy and
> deletion options. Do not rebuild the existing website.
>
> Personality: knowledgeable, professional, friendly personal fashion
> consultant; inclusive; never discriminates or shames; simple language;
> communicates uncertainty (e.g. photo-based undertone).
>
> Phases: 1 Foundation (chat, brand + fashion knowledge, Supabase product
> integration, real recommendations). 2 Personalisation (profiles, colour,
> outfits, budget). 3 Advanced intelligence (photo colour analysis, fit,
> fabric, climate). 4 Advanced experience (visual outfit generation,
> virtual try-on, wardrobe assistant). Build progressively; reliability
> and accuracy first.
>
> Vision: "A fashion brand that doesn't simply sell clothes. It understands
> the person wearing them." KALU — OWN YOUR SHADE.
