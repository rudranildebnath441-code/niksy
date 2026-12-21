# Niksy (quit-nicotine app): full spec and plan to $10k a month

*Version 2 · Dec 21, 2026 · joydeep*

This is the build-ready version of the idea in the earlier app plan doc. Part 1 says what to build, part 2 how to build and publish it, and part 3 how to get from zero to $10k a month. No plan can promise $10k: RevenueCat's March 2026 report says 4.6% of new subscription apps get there within two years. This plan is built to give you the best odds and to tell you early if it isn't working.

**What changed in version 2:** one definition of conversion with funnel numbers that agree; a smaller first release with the game layer moved into updates; iOS moved earlier; a free "craving SOS" mode behind the paywall's close button; a clear rule for slips and shields; analytics must never carry health data; a concrete library list; videos say "free trial", not "free". Decisions marked **[Decision]** are choices made in this version. Change them here before building if you disagree.

---

## The goal in numbers

- **Definition used everywhere:** *install-to-paid* means people who become paying subscribers within 35 days of installing, divided by installs. Every target and every "change course" rule uses this number.
- **Target:** $10k a month gross by month 12, about $8,500 after the store's 15% fee.
- **Paying users needed:** about 2,400, with roughly 70% on the $29.99 yearly plan and 30% on the $7.99 monthly plan. Check: 1,680 × $2.50 + 720 × $7.99 ≈ $4,200 + $5,750 ≈ $9,950 a month.
- **New payers needed:** about 300 to 400 a month, to grow and to replace people who cancel.
- **Funnel to aim for:**
  - at least 60% of people finish onboarding;
  - at least 8% of rich-country installs start a trial;
  - at least 30% of trials turn paid (RevenueCat, March 2026, puts the Android trial-to-paid median at 32.5%);
  - about 0.5% of installs buy the monthly plan directly.
  - Together: 8% × 30% + 0.5% ≈ **2.9% install-to-paid**.
- **Installs needed:** about **12,000 to 14,000 a month** from the US, UK, Canada, Australia and Western Europe at ~2.9%. If install-to-paid reaches 4%, that drops to about 9,000.
- **Benchmark to compare with:** RevenueCat (March 2026) reports a 10.7% median conversion by day 35 for hard-paywall apps. Before using it, check in the report what that rate is measured against (installs or trial starts). Don't mix it into the targets above until it's confirmed to be the same definition.

## Who it's for and what it promises

- **Audience:** adults 18 to 35 in rich countries who vape or use nicotine pouches (Zyn and similar), and smokers who want a modern app. The store listing and ads target 18+ only.
- **Promise:** "Quit vaping and pouches without shame. See the money you save, get through cravings, and stay quit."
- **Tone:** calm, warm, a little funny, never preachy. A slip is part of quitting, not a failure.
- **Name:** the app is **Niksy** and the buddy is **Nimbi**. Before launch, check that both are free on the Play Store and App Store, in trademark databases (USPTO and IP India, software and health classes), and as domains and social handles.

---

## Part 1: what to build

Nothing needs a server or an account. That keeps the build simple and the privacy story clean. Features are split into **v1.0 (launch)** and **later updates (v1.1–v1.3)**. Shipping regular updates also gives you something new to post about and a reason for people to come back.

### 1. Onboarding quiz (about 14 screens) — v1.0
1. Welcome, with one line on what the app does.
2. What do you use: vape, pouches, cigarettes, more than one.
3. How much: pods or disposables a week, cans of pouches a week, or cigarettes a day.
4. What it costs you each week, in your local currency.
5. How long you've used nicotine.
6. When cravings hit: waking up, after meals, driving, stress, drinking, boredom, work breaks.
7. Why you want to quit: money, health, fitness, a partner or family, feeling free, taste and smell.
8. How you want to quit: stop today, or cut down over 2 to 4 weeks.
9. Pick your quit date.
10. Ask for notification permission, with the reason shown first.
11. A short "building your plan" animation.
12. Your plan: the big number is money you'll save in a year, then your quit date, your top three triggers and your reasons.
13. Social proof screen once you have real reviews (leave it out at launch rather than inventing any).
14. Paywall.

### 2. Paywall — v1.0
- Hard paywall straight after onboarding.
- Yearly plan selected by default: $29.99 with a 3-day free trial, shown as "$2.50 a month".
- Monthly plan: $7.99, no trial.
- Use Google Play's (and later the App Store's) price templates so prices in poorer countries are lower.
- A clear close button, a restore purchases link, and the trial end date written out, so reviewers and users trust it.
- **[Decision] Free craving SOS mode:** closing the paywall opens a small free mode instead of a dead end. It has the quit timer, money saved, and the craving button with the 60-second breathing tool only. Everything else shows as locked with an "Unlock your full plan" button. No one who came for help is left with nothing, which also protects ratings.
- Later tests: a weekly plan at $4.99, a lifetime plan at about $49, an offer shown once to people who close the paywall, and a test of a free core app with paid extras.

### 3. Home screen — v1.0
- Live timer since the quit date (days, hours, minutes).
- Money saved, and pods, cans or cigarettes not used.
- Ring showing progress to the next milestone (1 day, 3 days, 1 week, 2 weeks, 1 month, 90 days, 6 months, 1 year).
- The big craving button, always in reach.
- Today's check-in card.

### 4. Cut-down mode (for people who chose to taper) — v1.0
- A daily allowance that shrinks over 2 to 4 weeks until it hits zero on the quit date.
- Quick log button for each use, with a gentle note when you're over.
- Switches to the normal home screen on quit day.

### 5. Craving button — v1.0
- Opens a full-screen calm space with four tools:
  - 60-second guided breathing with an animation.
  - Urge surfing: a 3-minute timer that tells you the craving will peak and pass.
  - A small distraction game, like popping bubbles.
  - Your own reasons and the money saved so far.
- Afterwards: how strong was it (1 to 5) and what set it off. This feeds the insights screen.

### 6. Daily check-in, slips and shields — v1.0
- Mood, cravings today, and "did you use today?"
- **[Decision] Slip rule, applied in this order:**
  1. The user logs a slip. The app answers kindly, with no red and no guilt.
  2. If they own a streak shield, the app asks "Use a shield to keep your streak?" (yes is selected). A shield keeps the current streak going. One shield covers one slip day.
  3. With no shield, or if they say no, the current streak restarts from the moment of the slip.
  4. Either way, **total nicotine-free days** and **money saved** keep counting and are never reset. The slip day itself isn't counted as nicotine-free, and money saved for that day is reduced by the user's usual daily cost.
  5. The buddy turns a little cloudy for a day. Nothing else changes.

### 7. Health timeline — v1.0
- What generally improves at 20 minutes, 1 day, 3 days, 2 weeks, 1 month, 1 year.
- Take the wording from public health bodies like the NHS or CDC and name the source in the app. Add a line that it is general information, not medical advice.

### 8. Insights — v1.0 (basic), v1.1 (full)
- v1.0: money saved over time, and badges for each milestone.
- v1.1: cravings by time of day and by trigger, so people see their pattern.

### 9. Share cards — v1.0
- At every milestone, a good-looking card ("30 days nicotine-free, $214 saved") that exports as an image for Instagram or WhatsApp stories, with the app name small at the bottom. This is the free growth loop.

### 10. Home-screen widgets — v1.0
- Small: days nicotine-free.
- Medium: days, money saved and the next milestone.
- Widgets are a strong selling point on Android, so show them in the store screenshots and in videos.

### 11. Notifications — v1.0
- Morning line with today's plan.
- A nudge 10 minutes before your usual craving times.
- Milestone celebrations.
- A gentle check-in if the app hasn't been opened for 3 days.
- No more than three a day, with quiet hours the user sets.

### 12. Settings — v1.0
- Edit quit plan and costs, currency, reminder times.
- Restore purchases, manage subscription.
- Export and delete my data.
- Privacy policy, disclaimer, contact email, rate the app.

### Left out on purpose
Accounts, cloud sync, a community feed, an AI chat coach and app blocking. Each adds servers, costs, moderation or store-policy risk. Add the AI coach and a quit-buddy feature only once people are paying.

---

## Part 1b: design theme and game layer

The app looks like soft clay characters and objects floating on frosted-glass panels over a calm, slowly moving sky. Every action gives a small reward, so opening the app becomes the new habit in place of reaching for nicotine.

### How glass and clay work together
- **Glass is the structure:** cards, the tab bar, bottom sheets, the paywall card and the timer header. It feels light and modern, in the spirit of Apple's Liquid Glass.
- **Clay is everything you touch and love:** the buddy character, buttons, badges, coins, the money jar and answer chips. It feels soft, friendly and a little toy-like.
- **The sky behind everything** is a slow animated gradient. It starts hazy and grey-violet on quit day and gets brighter and clearer as nicotine-free days add up, so the whole app shows that the air is clearing.
- **Inspiration, not copying:** Liquid Glass is Apple's design language. Take the idea of layered, light-bending glass, but don't use Apple's icons, fonts or images. Use free fonts and your own icons.

### Glass recipe
- Fill: white at 12 to 18% opacity in light mode, 8 to 12% in dark mode.
- Background blur: 20 to 30 px.
- Edge: 1 px border of white at about 20%, plus a brighter 1 px highlight along the top edge.
- Corners: 24 to 28 px radius.
- Shadow: very soft and wide, dark at about 10%.
- Liquid touch: a soft light streak across glass cards that shifts slightly as the phone tilts, using the motion sensor.

### Clay recipe
- Shapes: rounded, puffy, with corner radius 28 to 40 px.
- Light: a soft white highlight inside the top-left, and a soft inner shadow in the bottom-right.
- Outer shadow: down and to the right, 8 to 16 px, dark at about 25%, blurred wide.
- Press: squish to 94% size with a spring back and a light haptic tap.

### Art plan — [Decision]
Art, not code, is the slowest part of this app, and Claude Code can't model 3D assets. So:
- **v1.0:** the buddy, coins, jar and badges are **drawn in code** with Skia, using gradients and soft shadows for the clay look. The buddy has 4 moods (smoggy, okay, happy, nervous) and 3 growth looks (day 0, 1 week, 1 month). No outside art is needed to launch.
- **v1.2 or later:** replace them with clay models made in Spline or Blender, and a Rive buddy with smooth mood changes and all growth stages. Either learn this or pay an illustrator once the app earns.

### Colours and type

| Role | Colour | Hex |
|---|---|---|
| Main, fresh air | Mint | #7FE0C2 |
| Calm, breathing | Sky blue | #8EC9FF |
| Rewards, warmth | Peach | #FFB59A |
| Slips and night mode accents | Lavender | #C7B8FF |
| Coins and level-ups | Sunny yellow | #FFD66B |
| Text on light | Ink | #1C2340 |
| Text on dark | Cloud white | #F5F7FF |

- There is no red anywhere. A slip shows in lavender, so it never looks like an error.
- Type: Nunito from Google Fonts for text and a heavier weight for the big numbers. Numbers use fixed-width digits so the timer doesn't jump.
- Motion: springy animations of 200 to 350 ms, and haptics on every important tap.
- Light and dark mode both ship. Dark mode suits late-night cravings.

### Speed and accessibility
- Real blur costs battery and frames on Android. Use it on at most two or three layers at once, and only on Android 12 and newer. Older or slow phones get a tinted, see-through fill without blur, which looks almost the same.
- Text on glass must stay readable: a contrast ratio of at least 4.5 to 1, adding a darker tint behind text where needed.
- Respect the phone's reduce-motion setting by turning off the tilt light and big animations.

### The buddy: the heart of the app
- A small clay cloud creature lives on the home screen. On quit day it looks smoggy and tired. As nicotine-free days add up, it gets fluffier, brighter and happier.
- It reacts to everything: it cheers at check-ins, gets nervous when a craving starts, and calms down as you breathe together.
- After a slip it just gets a little cloudy for a day. It never dies, cries or blames you.
- Its default name is **Nimbi** (from *nimbus*, a cloud). Users can rename it.
- Later (v1.2+): it lives on a floating sky island that fills with plants, flowers and small creatures, and it grows through stages at 1 day, 3 days, 1 week, 2 weeks, 1 month, 3 months, 6 months and 1 year.

### Game features and when they ship

| # | Feature | Release |
|---|---|---|
| 1 | **Breath coins:** earned for every nicotine-free hour, craving beaten, check-in and quest. Can't be bought with real money. | v1.0 |
| 2 | **Craving boss fight:** each craving appears as a small smog monster; breathing and the urge timer shrink it until it pops into coins. Several in a row build a combo. | v1.0 |
| 3 | **Money jar:** a clay jar fills with coins in real time toward a real reward you pick, like sneakers or a trip. | v1.0 |
| 4 | **Widget buddy:** the widget shows the buddy's mood and days nicotine-free. | v1.0 |
| 5 | **Buddy-voiced reminders:** notifications come from the buddy, e.g. a heads-up 10 minutes before the usual 3 pm craving. | v1.0 |
| 6 | **Streaks with shields:** shields bought with coins protect the streak from one slip (rule in section 6). | v1.1 |
| 7 | **Daily quests:** three small tasks a day; finish all three to open a chest of coins and a surprise item. | v1.1 |
| 8 | **Levels:** coins and quests give XP; each level-up plays a clay confetti moment and offers a share card. | v1.1 |
| 9 | **Shop:** spend coins on buddy outfits and app themes. | v1.2 |
| 10 | **Sticker book:** every milestone, reason and badge becomes a collectible clay sticker; missing ones show as grey outlines. | v1.2 |
| 11 | **Sky island and small surprises:** island items, and now and then a free cosmetic bonus at check-in. | v1.3 |

For later, once people pay: friends who quit together, weekly leagues, and the AI coach speaking in the buddy's voice. These need a server, so they wait.

### Engaging without causing harm
- No paid loot boxes and no buying coins.
- No guilt messages and no punishment for slips.
- No more than three notifications a day, with quiet hours the user sets.
- Everything the buddy says about health uses the careful, sourced wording from the health timeline.

This also protects ratings, which matter for both the charts and conversion.

### Key screens in this style
- **Home:** glass header with the live timer, the buddy in the middle, the clay money jar beside it, and a big glowing mint clay craving button at the bottom.
- **Craving space:** full-screen dark glass over a blurred home screen, the smog monster in the middle, breathing rings in sky blue.
- **Onboarding:** each question on a glass card, answers as clay chips that squish when tapped, and the buddy reacting to each answer.
- **Paywall:** a glass card over the buddy celebrating, "your plan is ready" on top, the two plans as clay pills with the yearly plan glowing.
- **Store screenshots:** lead with the buddy, the money jar and the widget.

### Getting high on the store charts
Google doesn't publish how its top charts are ranked. A high spot in Health & Fitness in one country is a fair goal. What you can control:
- **Installs in a short window:** line up creators and your own videos to land in the same few days at launch.
- **Ratings:** ask for a rating right after a level-up or milestone, when people feel good.
- **People staying:** the buddy and (from v1.1) quests bring people back daily.
- **One country first:** aim for the top of Health & Fitness in one country, such as the UK or Canada, before the US.

---

## Part 2: how to build and publish it

### Tech stack
- **App:** Expo (React Native) with TypeScript and Expo Router. Android and iOS from one codebase.
- **Builds:** EAS Build. Widgets and MMKV need a development build, so the app can't be tested in Expo Go.

### Approved libraries — [Decision]
These are the libraries the build may use. Anything not on this list needs approval first.

| Purpose | Library |
|---|---|
| Navigation | expo-router |
| State and local storage | zustand, react-native-mmkv |
| Payments | react-native-purchases (RevenueCat) |
| Notifications | expo-notifications |
| Android widgets | react-native-android-widget |
| Animation | react-native-reanimated, react-native-gesture-handler |
| Clay drawing, sky gradient, buddy (v1.0) | @shopify/react-native-skia |
| Glass blur | expo-blur (with the fallback described above) |
| Tilt light | react-native-reanimated (useAnimatedSensor), no extra library |
| Haptics | expo-haptics |
| Share cards | react-native-view-shot, expo-sharing |
| Fonts | expo-font with @expo-google-fonts/nunito |
| Analytics | posthog-react-native (or Firebase; pick one) |
| Crash reporting | @sentry/react-native |
| Tests | jest with jest-expo |
| Web preview only (screenshots and demos) | react-native-web, react-dom |
| Later (v1.2+) | rive-react-native; an iOS widget solution when iOS ships |

Check RevenueCat's current pricing before launch.

### Privacy rule for analytics — [Decision]
Analytics events may contain screen names, onboarding step reached, paywall views, trial starts and purchases, plus country and app version. They must **never** contain craving logs, slip logs, mood, amounts used, reasons, quit dates or any other health or usage data. Those stay on the phone. The Data safety form and the privacy policy must match this exactly.

### Build order with Claude Code (about 4 weeks part-time)
1. **Week 1:** project setup, the design system from Part 1b (glass and clay components, colours, type, motion, animated sky, blur fallback), the onboarding quiz, the plan summary, local storage.
2. **Week 2:** home screen, timer and savings maths (with tests), health timeline, craving button and its tools, cut-down mode.
3. **Week 3:** check-ins and slips, basic insights and badges, notifications, widgets, share cards, the Skia buddy, breath coins, money jar and craving boss fight. If this runs long, start the 14-day closed test with the core app and finish the game pieces during the test.
4. **Week 4:** RevenueCat paywall and purchase flow, the free craving SOS mode, analytics events, settings, privacy policy page, store screenshots, then upload to closed testing.

After launch: v1.1 (shields, quests, levels, full insights) about 3–4 weeks after launch, then v1.2 and v1.3 roughly monthly.

Give Claude Code one milestone at a time, test it on a real Android phone, then move on. Write tests for the money, timer and slip maths, since that's what users check first.

### Play Console checklist
1. Developer account ($25 one-time), identity verification and a payments profile so you can sell subscriptions.
2. Create the two subscription products (yearly with a 3-day trial, monthly) and link them in RevenueCat.
3. App content forms: privacy policy link (a one-page site is enough), Data safety (no data leaves the phone except the analytics and purchase data listed above), target audience 18+, content rating, no ads, and the Health apps declaration ("addiction recovery" sits under Mental and Behavioral Health).
4. Store rules: Google's policy bans apps that sell or promote nicotine. A quit app that does neither should be fine, but never show vapes or pouches in a way that looks like promotion.
5. Closed test with at least 12 testers opted in for 14 days in a row, then apply for production. Ask testers to actually use the app, because Google checks.
6. Store listing: the title "Niksy: Quit Vaping & Nicotine" (keep "Zyn" out of the title, since it is a registered trademark, and use "quit Zyn" in the description instead), a short description with the main keywords, 8 screenshots showing the plan screen, money saved, craving button, buddy and widget, and a feature graphic.

### iOS — [Decision: moved earlier]
Many 18–35 viewers in the US and UK use iPhones. If the videos only point to Google Play, much of the traffic you pay creators for can't install the app. So:
- Keep the code iOS-ready from day one: no Android-only APIs without an iOS path, except the widget.
- Submit to the App Store in **month 2–3**, right after the Android launch is stable. That means the Apple developer account ($99 a year), App Store subscription products linked in RevenueCat, and an iOS widget (can follow in an update).
- Until iOS is live, aim launch videos at the UK and Canada, where Android's share is higher, and say "on Google Play" honestly.

### Money and tax
Google (and later Apple) pays into your Indian bank account. Talk to a chartered accountant about GST and income tax on foreign earnings before money starts coming in.

---

## Part 3: the plan to $10k a month

The app is the easy part. Getting about 12,000 to 14,000 installs a month from rich countries is the work, and it mostly comes from short videos.

### Why not just buy ads
The Social Outline (July 2026) puts installs in rich countries like the US at roughly £2 to £7 each (about $2.50 to $9). At 2.9% install-to-paid, that's about $86 to $300 per paying user. A yearly payer brings in about $25 in the first year after fees. Paid ads lose money until conversion is much higher, so use them only to boost videos that are already doing well.

### Content plan (start in week 1, before the app is ready)
- One faceless account on TikTok, Instagram Reels and YouTube Shorts, with the same videos on all three.
- One or two short videos a day. Five themes to rotate:
  1. **Money:** "A $20 vape every 4 days is $1,825 a year. Here's what that buys."
  2. **Body timeline:** what changes after 3 days, 2 weeks, 1 month without nicotine.
  3. **Quit diary:** day-by-day honest posts, including bad days.
  4. **Craving tricks:** 30-second things to do instead.
  5. **The app itself:** the buddy, the widget, the money jar, a milestone card.
- **Keep vapes and pouches off camera.** Platforms tend to limit videos that show nicotine products. Lead with money, the body timeline and the buddy.
- Every video ends with the app name and **"free 3-day trial"**. Never say just "free", because people who meet a paywall after hearing "free" leave 1-star reviews.
- Track which themes get views and saves, and make more of those.

### Creators (from month 3)
- Find 10 to 20 small creators who post about quitting, fitness, self-improvement or money for people in their twenties.
- Influencer Marketing Hub (December 2026) puts TikTok rates at about $50 to $200 a video for 1,000 to 10,000 followers, and $200 to $800 for 10,000 to 100,000.
- Start with 3 or 4 creators at the lower end, pay for 2 to 4 videos each, and keep only those whose videos bring installs. STOPPR's founder later swapped flat fees for revenue share or equity with one or two big creators per niche.
- Give each creator their own link or promo code so you can see what they bring.
- Before iOS is live, pick creators whose audience is mostly in the UK or Canada, or wait for iOS for US creators.

### Store search
- Main keywords: quit vaping, quit vape, quit Zyn, nicotine pouches, quit nicotine, quit smoking tracker.
- Ask for a rating at happy moments only (a 7-day streak, a milestone, a level-up).
- Reply to every review in the first months.
- Later, make custom store listings for the US and UK.

### Timeline and targets
These are targets to steer by, not predictions.

| When | What you do | Target |
|---|---|---|
| Weeks 1 to 4 | Build v1.0, post videos daily, gather 15+ testers | 1,000 followers, app in closed test |
| Weeks 5 to 6 | 14-day closed test, fix bugs, polish store listing | Production access |
| Month 2 | Android launch, keep posting daily, reply to reviews, ship v1.1 | First 50 paying users |
| Month 3 | iOS submission, fix the weakest funnel step, start 3 or 4 creators | $500 a month |
| Months 4 to 6 | Scale creators that work, v1.2 and v1.3 updates | $1,500 to $3,000 a month |
| Months 7 to 9 | AI coach for paying users, lifetime plan test | $5,000 a month |
| Months 10 to 12 | Double down on the best channels | $10,000 a month |

### Weekly numbers to watch
- Installs from rich countries, split by Android and iOS.
- Onboarding completion rate, screen by screen.
- Install-to-trial, trial-to-paid, and install-to-paid (35-day definition).
- How many people use the free craving SOS mode, and how many of them later pay.
- Monthly revenue and cancellations, in RevenueCat.
- Store rating, and the share of reviews that mention price or the paywall.
- Views and installs per video and per creator.

### When to change course
- **After about 5,000 rich-country installs:** if install-to-paid is under 1.5%, rework onboarding and the paywall before spending anything on growth.
- **If the rating drops below 4.3 and reviews complain about the paywall:** test the free-core-plus-paid-extras model.
- **If videos don't take off after 60 days of daily posting:** change the hook and format, not the app.
- **If you're under $1,000 a month at month 6:** reuse the same app for another habit (sugar, gambling, doomscrolling). STOPPR's founder took this portfolio route, and most of your code carries over.
- **If iOS earns clearly more per install than Android** (Appsupa, November 2026, estimates several times more): point more videos and creators at iOS.

### Budget for the first 6 months
- Play Console: $25 once.
- Apple developer account: $99 a year, from month 2–3.
- Domain and a simple site for the privacy policy: about $10 to $20 a year.
- Creators: about $500 to $1,500 a month from month 3, only once the funnel converts.
- Optional later: an illustrator or 3D artist for the clay art (v1.2), once the app earns.

### Your weekly time
- Weeks 1 to 4: about 15 to 20 hours a week building, plus 1 hour a day on videos.
- After launch: about 1 to 2 hours a day on content and creators, and a few hours a week on app updates.

---

## Prompt to give Claude Code

With this file in the project as SPEC.md, start with:

```
Read SPEC.md fully. We are building this app in Expo with TypeScript, one
milestone at a time. Start with milestone 1: project setup and the design
system from Part 1b (glass and clay components, colours, type, motion, the
animated sky background, and the blur fallback for older Android phones).
Show me each component on a demo screen before moving on. Use only the
approved libraries in Part 2; ask me before adding any other.
```

## Sources (read 2026-12-20 and 2026-12-21)
- RevenueCat, State of Subscription Apps 2026 (March 2026)
- RevenueCat engineering blog, Android paywall conversion gap (March 25, 2026)
- Appsupa, iOS vs Android app revenue (November 29, 2026), estimates
- Indie Hackers, STOPPR founder interview (May 22, 2026)
- The Social Outline, CPI benchmarks for health and fitness apps (July 22, 2026)
- Influencer Marketing Hub, TikTok influencer rates (updated December 8, 2026)
- Google Play Console help: Health apps declaration, tobacco and nicotine policy, testing rules for new personal accounts, service fees
