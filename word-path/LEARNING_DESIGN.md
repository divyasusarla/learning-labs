# Learning design

How Word Path teaches, why, and where it falls short. Every learning decision in the backlog should trace back to this document. It's a working draft: revise it as research is reviewed and children are observed.

## Who it's for

- **Children aged roughly 5–8 (kindergarten to grade 2)** learning to read words, at their own pace.
- **Used individually** (the main design case), and **teacher-led with a small group** (a second case: big screen, the teacher picks the level, children answer together).
- Children who can't read instructions yet, so **everything is spoken**.

## What the game does, and doesn't, cover

The **Simple View of Reading** (Gough & Tunmer, 1986) describes reading comprehension as the product of two abilities: **word recognition** (decoding) and **language comprehension**. **Scarborough's Reading Rope** (2001) breaks word recognition into **phonological awareness, decoding and sight recognition**, which become increasingly automatic.

**Word Path works on word recognition only.** Vocabulary, background knowledge and comprehension matter just as much, but they belong to books, talk and teaching. The game should say so plainly to teachers and families.

## Principles

Each principle has a source, what the game does today, and the related backlog items.

| # | Principle | Source | Today | Backlog |
|---|---|---|---|---|
| 1 | **Systematic, explicit phonics**: teach letter–sound relationships in a planned order, from simple to complex, with each new sound building on the last | National Reading Panel (2000); Foorman et al. (2016), rec. 3; Castles, Rastle & Nation (2018) | ✅ 7 stages in a fixed sequence; coverage check enforces order | #14 bands |
| 2 | **Phonemic awareness, linked to letters**: hearing and manipulating the sounds in words, practised alongside letters rather than only in isolation | Ehri et al. (2001); Foorman et al. (2016), rec. 2 | ⚠️ First-sound sorting, rhyme, blending. No segmenting, syllables or sound manipulation | #23 segmenting, #26 early PA |
| 3 | **Decoding means blending every sound**: children must use all the letters in a word, not guess from the first letter or a picture | Ehri (2005): partial vs full alphabetic phase | ⚠️ Fixed: wrong options now sound like the answer, and a letter's usual mix-up (b/d, p/q, m/n, short e/i) and words one such letter apart (map/nap) share a round only once the child knows both (decided 2026-11-29); a spelling of the same sound (c / ck) never is offered, and pictures likely to be misnamed are never wrong answers (`CONFUSIONS` in content.js; the pairs come from classroom guidance, with no research source yet). Picture names still need review | #2 (done), #3 pictures |
| 4 | **Decodable practice**: early reading uses only words made of sounds already taught | Foorman et al. (2016), rec. 3–4 | ✅ Coverage check rejects any blending/reading word using an untaught sound. Wrong *pictures* can be any picture word: the child reads or blends only the answer | — |
| 5 | **Spelling (encoding) supports reading**: building words from sounds strengthens word reading | Graham & Santangelo (2014); Foorman et al. (2016), rec. 3 | ❌ Not yet | #24 spelling |
| 6 | **Sight words through orthographic mapping**: words become instantly recognisable when children connect their letters to their sounds, not by memorising shapes. Most high-frequency words are largely decodable: in Word Path's own marking of Fry's first 300, 249 (83%) have at most one tricky part, and 69% of their letters follow regular patterns (`tools/hearts.html`) | Ehri (2014) | ✅ Heart words (#25): each sight word's tricky letters are marked and it's taught once its regular sounds are; Word pop follows the sounds taught. After each right answer in the phonics levels, the word is shown with its letters lit as the sounds play (#34) | #25 heart words |
| 7 | **Connected text**: apply decoding in sentences and short texts, not only single words | Foorman et al. (2016), rec. 4 | ❌ Words only | #32 decodable sentences |
| 8 | **Retrieval and spaced, cumulative practice**: recalling earlier material at spaced intervals improves retention more than massed practice | Cepeda et al. (2006); Roediger & Karpicke (2006); Seabrook et al. (2005) | ✅ Plays work through unseen items first; later levels review earlier items (still-learning first); mastery requires success on 2 different days | — |
| 9 | **Accuracy before moving on**: progress should reflect what a child can do on the first try, not what they reach by elimination | Item-by-item mastery: Wong & Fienup (2022); Kim et al. (2023) | ✅ First-try mastery tracked per word and sound; guessing can't win a round (the answer is shown after misses); "Practise again" offered under 50% | — |
| 10 | **Immediate, specific feedback**: tell the child what their answer was and model the correct one, rather than a bare "wrong" | Hattie & Timperley (2007) | ✅ Says what the wrong choice was; after two misses shows and says the answer; praise names what was right. Graded help before the answer: one wrong answer taken away and a game-specific hint after the first miss; easier rounds after a run of misses (#35). | — |
| 11 | **Pure sounds**: letter sounds are said without an added "uh" (/m/, not "muh"), so blending works | Common practice in structured literacy; NRP (2000) on phonemic awareness | ✅ Human recordings of all 43 sounds | #9 re-records |
| 12 | **Motivation without distraction**: rewards should mark effort and progress, not compete with the learning | Deci, Koestner & Ryan (1999); Meyer et al. (2021) on distracting extras | ✅ Stickers per level; little on-screen clutter | #22 group mode |

## Developmental bands (decided 2026-11-29)

Three bands, one per grade from kindergarten to grade 2. The labels are a guide, not a rule: children move through them at different ages, and a grown-up chooses where a child starts. The bands follow **Ehri's phases of word reading** (2005) and the **US reading foundations standards for K–2** (Common Core, RF.K–2), and they keep Word Path's teaching order inside each band.

### How bands work

- **A grown-up picks the band** (K, 1 or 2) in Settings, behind the grown-up gate. No placement test for now. The map shows that band's stages; earlier bands stay open for review. *(Built 2026-12-03: Kindergarten shows stages 1–4; Grade 1 starts at stage 5 with stages 1–4 open to replay; Grade 2 plays Grade 1 until it has levels. The band is the same choice for every game.)*
- **Moving up:** when a band's levels are finished and most of its items are known, the level complete screen suggests the next band for a grown-up to switch on. The game never moves a child up by itself. *(Built so far: Settings shows "Every Kindergarten level is finished and most of it is known. You might try the next band." The level complete version isn't built; its wording is still to review.)*
- **The same design for the number game**, so a family or teacher uses both the same way.

### The bands

| Band | Ehri phase | What children learn | From today's game | To add |
|---|---|---|---|---|
| **K: Letters and sounds** | Pre-alphabetic → partial alphabetic | Hearing sounds (rhyme, first and last sounds, syllables); every letter's sound and name; blending and reading three-letter words (cat, sun); K heart words | Stages 1–4 (levels 1–23). Word pop limited to the K heart words (built 2026-12-03) | Early sound awareness games (#26); simple segmenting (#23) |
| **Grade 1: Reading words** | Full alphabetic | sh, ch, th, ng, ck, wh; consonant blends (st, fr, -nd); magic e; common vowel teams; -s endings; grade 1 heart words; first decodable sentences | Stages 5–7 (levels 24–38) | **Consonant blends** (#14b, today's biggest gap); spelling (#24); sentences (#32) |
| **Grade 2: Longer words** | Consolidated alphabetic | More vowel patterns (igh, ou, oy, ew, aw, ir, ur); endings -ed and -ing with doubling and dropping e; two-syllable and compound words; common prefixes and suffixes (un-, re-, -ful, -ly); grade 2 heart words | None | All of it: content, pictures and recordings |

### Heart words by band

- **K:** the standards' examples (the, of, to, you, she, my, is, are, do, does) and Fry's 50 most common words: 52 in all. Kindergarten's Word pops (stages 1–4) use only these, each in the first stage that teaches its regular sounds: 18, 12, 7 and 4 new words. The other 11 (that, with, this, or, were, there, use, each, which, how, their) need sounds taught in Grade 1, so they come then. From Word pop 3, each level also reviews every Kindergarten heart word met so far, so it has enough to practise. Later, a grown-up can add a school's own list. *(Decided 2026-12-03.)*
- **Grade 1:** the rest of Fry's first 200, by frequency and by the sounds taught: 50, 50 and 59 new words in Word pop 5, Word pop 6 and Word boss.
- **Grade 2:** Fry's last 100, once Grade 2 has levels. They're recorded already, and `tools/hearts.html` lists them as waiting.

### Why this split

- Today's game runs straight from kindergarten letters into grade 1 patterns. In the standards, kindergarten covers each letter's main sound and hearing the sounds in three-letter words (RF.K.2–3); consonant digraphs (sh, ch, th), final -e and vowel teams are grade 1 (RF.1.3), where Ehri's full alphabetic phase begins. So the K band ends with the letters and three-letter words, and its Word pop stays with K heart words.
- Consonant blends sit at the start of grade 1, where the standards and Ehri's full alphabetic phase put them.

## Where content comes from

- **Our own work:** word lists, pictures and sentences are chosen for Word Path. No material from commercial programmes (for example UFLI Foundations, Fundations, Jolly Phonics): their word lists, passages, slides, lesson structures and names aren't used.
- **The teaching order** is a sequence of ideas, modelled on the UK Department for Education and Skills' *Letters and Sounds* (2007) phases, and consistent with the principles above. Alignment with programmes schools use (such as UFLI) is a research item (R3).
- **Sight words:** Fry's first 300 (Fry, 1980). For a product, review against the Dolch list or public word-frequency data (see FUTURE.md).
- **Pictures:** Noto Emoji (Apache 2.0). **Fonts and icons:** Fredoka (SIL OFL), Lucide (ISC).
- **Speech sounds:** recorded by the project author.
- **Example words** ("s, like in sun") start with their sound where a picturable word does. Where none does, the
  game says where the sound is: "ck, like at the end of duck", "ai, like in the middle of rain" (`EXAMPLE_AT` in
  content.js; the content check enforces it). In Letter sounds and Letter names, the sound or name and its example
  come after every right answer, not only the first few (2026-12-03).
- **Heart words** are explained to the child in the first heart-word level ("The heart shows the tricky part. We
  learn that part by heart."), and to grown-ups on the About page.

## Literature review (R1, first pass)

A first pass over the evidence most relevant to a phonics game for ages 5–8, focused on meta-analyses, large trials and practice guides. Checked against the sources on 2026-11-29 (`../CITATION_AUDIT.md`, part 2); items marked *(to check …)* need the full paper before citing publicly. This is a starting point, not a systematic review.

### 1. Do educational apps and digital phonics practice work?

- **Modest positive effects, mostly on "constrained" skills.** A meta-analysis of 36 rigorous studies of apps for preschool to grade 3 found an average effect of **+0.31 SD**, similar for literacy and maths. Effects were **larger for preschoolers than for K–3**, **larger on researcher-made tests than standardised tests**, and **larger for constrained skills** (letter knowledge, phonics) than unconstrained ones like comprehension (Kim, Gilbert, Yu & Gale, 2021).
- **K–5 technology interventions** (119 studies, 2010–2023) improved **decoding by 0.33 SD**, falling to **0.23 SD on standardised measures**. Language comprehension (0.30) and reading comprehension (0.23) effects were smaller (Silverman, Keane, Darling-Hammond & Khanna, 2025).
- **Touchscreen learning for 0–5-year-olds** showed an average effect of **d = 0.46** across 36 studies (79 effect sizes, 4,206 children), varying with age, subject, comparison group and setting (Xie et al., 2018).
- **GraphoGame**, the most-studied phonics game, is mixed. Smaller trials found gains in the skills it trains: for example, letter knowledge and word decoding in kindergartners at risk of dyslexia, with no transfer to untrained skills (Vanden Bempt et al., 2021). But a large, high-security UK trial (398 Year 2 pupils with low phonics scores, 15 schools) found **no added benefit over the small-group and one-to-one support the comparison group received**, even though teachers and pupils found it highly engaging (Worth et al., 2018, for the Education Endowment Foundation). A later analysis by the game's developers, of the 95 children who played furthest and of phonics knowledge rather than the trial's reading and spelling tests, reported gains over business as usual (Ahmed et al., 2020).

**What this means for Word Path**
- Expect real but **modest** gains, concentrated on exactly what the game teaches (letter–sound knowledge, decoding). Don't promise reading comprehension.
- A game is a **supplement to teaching, not a replacement**. The EEF result shows that well-delivered small-group support can do as well.
- **Engagement isn't evidence of learning.** Children enjoying it (as they did GraphoGame Rime) doesn't mean they're learning more. We need to measure learning separately (new item R8).

### 2. Spacing and review

- Spreading practice out beats massing it, across ages and materials (Cepeda et al., 2006, already in principle 8).
- **In real classrooms, for reading:** spreading reading lessons out produced better learning than clustering the same teaching together (Seabrook, Brown & Solity, 2005, Experiment 3) *(to check in the full paper: that it was phonics, and the exact schedule)*.

**What this means:** cumulative review (#16) and mastery that requires success **on more than one day** (#12) are well supported. Short, frequent sessions beat long, rare ones.

### 3. When is a word "mastered"? (R4)

- Judging mastery **item by item** (each word on its own) is more efficient than waiting for a whole set to reach criterion: with three learners of sight words, applying the criterion word by word and replacing each word once it was learned led to faster learning, with similar retention (Wong & Fienup, 2022). A replication with other skills found the same, with maintenance similar either way (Cordeiro et al., 2022).
- With four second graders learning sight words, applying the criterion word by word with **3 practice opportunities per word in a session** (rather than 5) gave the fastest learning and needed far fewer trials to keep words known (Kim, Fienup, Draus & Wong, 2023) *(to check in the full paper: the exact mastery criterion and how long words were followed up)*. These are very small studies.

**What this means:** our placeholder (per word, 3 first-try correct of the last 4, across at least 2 days) fits this evidence. It's per item, uses a small number of correct responses, and the 2-day condition adds the spacing benefit from section 2. **Keep it**, as an easy-to-change setting, and revisit it once we have real data on how quickly children reach it and whether mastered words stay mastered.

### 4. How long should a session be? (R5)

- In a Flemish GraphoGame study, pre-readers aged about 5½ kept up a median of **15 minutes per session** over three months (project description for Vanden Bempt et al., 2021 *(secondary: the figure is from the study's OSF page; check against the paper)*). The trial itself ran for 12 weeks. We found no published source for a recommended schedule, so the earlier "15 minutes, 3 times a week" line is removed.

**What this means:** aim for **10–15 minute sessions**, roughly 2–3 of our levels. Possible features: a gentle "great work today" stopping point after about 15 minutes, and a grown-up setting for session length. Check against how long levels actually take once usage data exists.

### 5. Feedback and errors

- Feedback is among the most powerful influences on learning when it tells learners **where they are and what to do next**. Praise alone does little (Hattie & Timperley, 2007).
- For early readers, correcting an error by **modelling the right answer** is better than letting a child guess until something works. That's what #13 does.

### 6. Rewards and motivation

- A meta-analysis of 128 experiments found that **expected, tangible rewards given for doing or completing a task reduce intrinsic motivation**, more so for children than for adults. **Positive feedback increased** motivation on average, though less for children than for college students (Deci, Koestner & Ryan, 1999).

**What this means:** stickers are an expected reward for completing a level, which is the kind most likely to backfire if they become the point. Keep them light and collectable; make spoken praise **informational** ("You read five new words!", "You know the sound sh now") rather than generic ("Great job!"); and avoid escalating rewards (new item R9).

### 7. What makes an app "educational" for young children

- Children learn best from apps that are **active** (minds-on, not just tapping), **engaging** (focused on the learning, with few distractions), **meaningful** (connected to their lives) and **socially interactive** (with adults or peers), around a clear learning goal (Hirsh-Pasek et al., 2015).
- An analysis of 124 popular children's "educational" apps found low scores across all four pillars; free apps scored lower on engagement, because of distracting extras (Meyer et al., 2021).
- The touchscreen meta-analysis didn't test adult involvement, but its authors recommend that parents or teachers support children's touchscreen learning (Xie et al., 2018).

**What this means:** Word Path does well on "active" and "engaged" (clear goal, every tap is a decision, little clutter). It's weak on **social** and **meaningful**. Teacher-led group mode (#22), simple prompts for grown-ups ("Ask your child to find something at home that starts with s"), and connecting to real reading through decodable sentences (#32) would address both.

### Changes this suggests

- **Keep** the mastery placeholder (R4 answered for now; revisit with data).
- **New R8: evaluation plan.** How we'll know Word Path helps: a short pre/post check of letter sounds and decoding, ideally with a comparison group, before claiming impact.
- **New R9: reward design.** Informational praise, light-touch stickers, no escalation.
- **New: session length.** A gentle stopping point after about 15 minutes, and a grown-up setting.
- **New: grown-up prompts.** Short, optional off-screen activities after a level, for families and teachers (the social and meaningful pillars).

## Open research questions

Tracked as R1–R9 in BACKLOG.md; R1, R4 and R5 have a first answer in the literature review above. Summary:

1. **Programme alignment (R3):** how much would matching a school's sequence (e.g. UFLI) help children, and what's allowed without using its materials?
2. **Picture naming (R2):** which pictures do children actually name as intended? Answer by watching children, not only by review.
3. **Mastery threshold:** is "3 first-try correct of the last 4, over 2 days" right for this age? Compare with published practice.
4. **Session length:** how many rounds hold attention for a 5-year-old vs an 8-year-old?
5. **Group mode:** what does teacher-led use need that individual play doesn't (choral responses, pacing, a pause button)?

## References

Checked 2026-11-29 (`../CITATION_AUDIT.md`, part 2).

- Ahmed, H., Wilson, A., Mead, N., Noble, H., Richardson, U., Wolpert, M. A., & Goswami, U. (2020). An evaluation of the efficacy of GraphoGame Rime for promoting English phonics knowledge in poor readers. *Frontiers in Education, 5*, 132. https://doi.org/10.3389/feduc.2020.00132
- Castles, A., Rastle, K., & Nation, K. (2018). Ending the reading wars: Reading acquisition from novice to expert. *Psychological Science in the Public Interest, 19*(1), 5–51. https://doi.org/10.1177/1529100618772271
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354
- Cordeiro, M. C., Kodak, T., Reidy, J., Stoppleworth, A., Zelinski, K., & Jainga, A. (2022). Comparison of mastery criteria applied to individual targets and stimulus sets on acquisition of tacts, intraverbals, and listener responses. *Journal of Applied Behavior Analysis, 55*(4), 1258–1279. https://doi.org/10.1002/jaba.946
- Deci, E. L., Koestner, R., & Ryan, R. M. (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. *Psychological Bulletin, 125*(6), 627–668. https://doi.org/10.1037/0033-2909.125.6.627
- Department for Education and Skills (2007). *Letters and Sounds: Principles and practice of high quality phonics.* London: DfES.
- Ehri, L. C. (2005). Learning to read words: Theory, findings, and issues. *Scientific Studies of Reading, 9*(2), 167–188. https://doi.org/10.1207/s1532799xssr0902_4
- Ehri, L. C. (2014). Orthographic mapping in the acquisition of sight word reading, spelling memory, and vocabulary learning. *Scientific Studies of Reading, 18*(1), 5–21. https://doi.org/10.1080/10888438.2013.819356
- Ehri, L. C., Nunes, S. R., Willows, D. M., Schuster, B. V., Yaghoub-Zadeh, Z., & Shanahan, T. (2001). Phonemic awareness instruction helps children learn to read: Evidence from the National Reading Panel's meta-analysis. *Reading Research Quarterly, 36*(3), 250–287. https://doi.org/10.1598/RRQ.36.3.2
- Foorman, B., et al. (2016). *Foundational skills to support reading for understanding in kindergarten through 3rd grade* (NCEE 2016-4008). Four recommendations: 1 academic language, 2 sounds linked to letters, 3 decoding and writing words, 4 connected text daily. What Works Clearinghouse, Institute of Education Sciences, U.S. Department of Education.
- Fry, E. (1980). The new instant word list. *The Reading Teacher, 34*(3), 284–289.
- Gough, P. B., & Tunmer, W. E. (1986). Decoding, reading, and reading disability. *Remedial and Special Education, 7*(1), 6–10. https://doi.org/10.1177/074193258600700104
- Graham, S., & Santangelo, T. (2014). Does spelling instruction make students better spellers, readers, and writers? A meta-analytic review. *Reading and Writing, 27*(9), 1703–1743. https://doi.org/10.1007/s11145-014-9517-0
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research, 77*(1), 81–112. https://doi.org/10.3102/003465430298487
- Hirsh-Pasek, K., Zosh, J. M., Golinkoff, R. M., Gray, J. H., Robb, M. B., & Kaufman, J. (2015). Putting education in "educational" apps: Lessons from the science of learning. *Psychological Science in the Public Interest, 16*(1), 3–34. https://doi.org/10.1177/1529100615569721
- Kim, J. Y., Fienup, D. M., Draus, C., & Wong, K. K. (2023). Differential mastery criteria impact sight word acquisition and maintenance: Application to individual operants. *Journal of Applied Behavior Analysis, 56*(2), 388–399. https://doi.org/10.1002/jaba.970
- Kim, J., Gilbert, J., Yu, Q., & Gale, C. (2021). Measures matter: A meta-analysis of the effects of educational apps on preschool to grade 3 children's literacy and math skills. *AERA Open, 7.* https://doi.org/10.1177/23328584211004183
- Meyer, M., Zosh, J. M., McLaren, C., Robb, M., McCaffery, H., Golinkoff, R. M., Hirsh-Pasek, K., & Radesky, J. (2021). How educational are "educational" apps for young children? App store content analysis using the Four Pillars of Learning framework. *Journal of Children and Media, 15*(4), 526–548. https://doi.org/10.1080/17482798.2021.1882516
- National Reading Panel (2000). *Teaching children to read: An evidence-based assessment of the scientific research literature on reading and its implications for reading instruction.* National Institute of Child Health and Human Development.
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x
- Scarborough, H. S. (2001). Connecting early language and literacy to later reading (dis)abilities: Evidence, theory, and practice. In S. B. Neuman & D. K. Dickinson (Eds.), *Handbook of early literacy research* (pp. 97–110). Guilford Press.
- Seabrook, R., Brown, G. D. A., & Solity, J. E. (2005). Distributed and massed practice: From laboratory to classroom. *Applied Cognitive Psychology, 19*(1), 107–122. https://doi.org/10.1002/acp.1066
- Silverman, R. D., Keane, K., Darling-Hammond, E., & Khanna, S. (2025). The effects of educational technology interventions on literacy in elementary school: A meta-analysis. *Review of Educational Research, 95*(5), 972–1012. https://doi.org/10.3102/00346543241261073
- Vanden Bempt, F., Economou, M., Van Herck, S., Vanderauwera, J., Glatz, T., Vandermosten, M., Wouters, J., & Ghesquière, P. (2021). Digital game-based phonics instruction promotes print knowledge in pre-readers at cognitive risk for dyslexia. *Frontiers in Psychology, 12*, 720548. https://doi.org/10.3389/fpsyg.2021.720548
- Wong, K. K., & Fienup, D. M. (2022). Units of analysis in acquisition-performance criteria for "mastery": A systematic replication. *Journal of Applied Behavior Analysis, 55*(3), 971–985. https://doi.org/10.1002/jaba.915
- Worth, J., Nelson, J., Harland, J., Bernardinelli, D., & Styles, B. (2018). *GraphoGame Rime: Evaluation report and executive summary.* Education Endowment Foundation and NFER.
- Xie, H., Peng, J., Qin, M., Huang, X., Tian, F., & Zhou, Z. (2018). Can touchscreen devices be used to facilitate young children's learning? A meta-analysis of touchscreen learning effect. *Frontiers in Psychology, 9*, 2580. https://doi.org/10.3389/fpsyg.2018.02580
