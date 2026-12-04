export const COACHES = [
  { id: 1, slug: "aarav-mehta", name: "Aarav Mehta", title: "Head of HIIT", specialty: "HIIT & Fat Loss", bio: "Ex-national-level sprinter who turns 30 minutes into the hardest, most fun part of your day. Known for the countdown that makes you dig deeper.", years: 9, rating: 4.9, hue: 72, certs: "ACE-CPT, Precision Nutrition L1" },
  { id: 2, slug: "naina-kapoor", name: "Naina Kapoor", title: "Lead Yoga Teacher", specialty: "Yoga, Flexibility & PCOS", bio: "500-hour certified yoga therapist. Designs gentle, hormone-friendly flows for PCOS, back pain and stiff desk shoulders.", years: 12, rating: 4.9, hue: 280, certs: "RYT-500, Yoga Therapy Diploma" },
  { id: 3, slug: "rohan-dsouza", name: "Rohan D'Souza", title: "Zumba Captain", specialty: "Zumba & Dance Cardio", bio: "Bollywood beats, zero judgement. Rohan makes burning 500 calories feel like a party in your living room.", years: 8, rating: 4.8, hue: 14, certs: "ZIN Licensed, AFAA Group Ex" },
  { id: 4, slug: "isha-rao", name: "Isha Rao", title: "Dance Fitness Lead", specialty: "Bollywood & Hip-Hop Fusion", bio: "Trained classical dancer turned fitness choreographer. Every routine is built from scratch, easy to follow, impossible to forget.", years: 7, rating: 4.8, hue: 330, certs: "Kathak Visharad, NASM-CPT" },
  { id: 5, slug: "kabir-singh", name: "Kabir Singh", title: "Strength & Mobility Coach", specialty: "Bodyweight Strength", bio: "No equipment, no excuses. Builds real strength with bodyweight progressions and smart mobility work for beginners to advanced.", years: 10, rating: 4.9, hue: 200, certs: "NSCA-CSCS, FMS Level 2" },
  { id: 6, slug: "meera-iyer", name: "Meera Iyer", title: "Mindfulness Guide", specialty: "Meditation & Breathwork", bio: "Helps you switch off the noise. Short, practical sessions on breathwork, sleep and stress built for busy Indian schedules.", years: 11, rating: 5.0, hue: 160, certs: "MBSR Certified, Pranayama Instructor" },
];

// days: weekday digits, 0=Sunday
export const TEMPLATES = [
  { id: 1, slug: "sunrise-flow", title: "Sunrise Flow", style: "Yoga", coach_id: 2, time: "07:00", duration: 45, level: "All levels", goal: "flexibility", capacity: 120, days: "0123456", blurb: "Wake the spine up. Sun salutations, hip openers and a calm finish.", calories: 180 },
  { id: 2, slug: "fat-burn-hiit", title: "Fat Burn HIIT", style: "HIIT", coach_id: 1, time: "07:30", duration: 30, level: "Intermediate", goal: "belly-fat", capacity: 150, days: "1234560", blurb: "Intervals that torch the core. 40s on, 20s off, no equipment.", calories: 380 },
  { id: 3, slug: "zumba-morning-party", title: "Zumba Morning Party", style: "Zumba", coach_id: 3, time: "08:00", duration: 45, level: "All levels", goal: "weight-loss", capacity: 200, days: "0123456", blurb: "Latin and Bollywood beats. Dance off the calories without noticing.", calories: 450 },
  { id: 4, slug: "desk-reset-mobility", title: "Desk Reset Mobility", style: "Strength", coach_id: 5, time: "09:00", duration: 25, level: "Beginner", goal: "flexibility", capacity: 100, days: "12345", blurb: "Undo hours of sitting. Neck, shoulders, hips and lower back.", calories: 120 },
  { id: 5, slug: "pcos-balance-yoga", title: "PCOS Balance Yoga", style: "Yoga", coach_id: 2, time: "10:00", duration: 40, level: "Beginner", goal: "flexibility", capacity: 100, days: "13560", blurb: "Gentle, hormone-friendly flow with pelvic-focused poses and breathwork.", calories: 160 },
  { id: 6, slug: "bollywood-burn", title: "Bollywood Burn", style: "Dance", coach_id: 4, time: "11:00", duration: 40, level: "All levels", goal: "cardio", capacity: 180, days: "0123456", blurb: "Learn a full filmi routine in 40 minutes. Sweat guaranteed.", calories: 400 },
  { id: 7, slug: "core-crusher", title: "Core Crusher", style: "Strength", coach_id: 5, time: "12:30", duration: 20, level: "Intermediate", goal: "belly-fat", capacity: 100, days: "12345", blurb: "A lunch-break burner. Planks, crunches and anti-rotation work.", calories: 200 },
  { id: 8, slug: "lunch-break-hiit", title: "Lunch Break HIIT", style: "HIIT", coach_id: 1, time: "13:00", duration: 25, level: "Beginner", goal: "weight-loss", capacity: 120, days: "12345", blurb: "A beginner-friendly 25-minute sweat. Low impact options included.", calories: 280 },
  { id: 9, slug: "afternoon-stretch", title: "Afternoon Stretch", style: "Yoga", coach_id: 2, time: "15:00", duration: 30, level: "Beginner", goal: "flexibility", capacity: 100, days: "0123456", blurb: "Slow, deep stretches to beat the 3 PM slump.", calories: 110 },
  { id: 10, slug: "zumba-gold", title: "Zumba Gold", style: "Zumba", coach_id: 3, time: "16:00", duration: 40, level: "Beginner", goal: "weight-loss", capacity: 160, days: "12345", blurb: "Lower impact, same energy. Perfect for first-timers and seniors.", calories: 300 },
  { id: 11, slug: "strength-basics", title: "Bodyweight Strength", style: "Strength", coach_id: 5, time: "17:30", duration: 40, level: "Intermediate", goal: "strength", capacity: 120, days: "135", blurb: "Squat, push, pull and hinge. Build strength with just your body.", calories: 320 },
  { id: 12, slug: "power-hiit", title: "Power HIIT", style: "HIIT", coach_id: 1, time: "18:00", duration: 35, level: "Advanced", goal: "cardio", capacity: 140, days: "12345", blurb: "The big one. Plyometrics, sprints and finishers.", calories: 480 },
  { id: 13, slug: "hip-hop-groove", title: "Hip-Hop Groove", style: "Dance", coach_id: 4, time: "18:30", duration: 45, level: "Intermediate", goal: "cardio", capacity: 150, days: "2460", blurb: "Grooves, isolations and a killer finale routine.", calories: 420 },
  { id: 14, slug: "evening-zumba", title: "Evening Zumba", style: "Zumba", coach_id: 3, time: "19:00", duration: 45, level: "All levels", goal: "weight-loss", capacity: 200, days: "0123456", blurb: "End your day on a high. The community favourite.", calories: 450 },
  { id: 15, slug: "wind-down-meditation", title: "Wind-Down Meditation", style: "Mindful", coach_id: 6, time: "19:30", duration: 20, level: "All levels", goal: "calm", capacity: 150, days: "0123456", blurb: "Breathwork and body scan to melt the day away and sleep deeper.", calories: 40 },
];

export const PLANS = [
  { id: "spark", name: "Spark", tagline: "Try everything for a month", price: 19, period: "first month", days: 30, features: ["All live classes", "Book up to 3 classes/day", "Class recordings for 24h", "Basic progress tracking", "Continue at ₹299/month, only if you choose to"], highlight: false, sort: 1 },
  { id: "burn", name: "Burn", tagline: "Our most popular plan", price: 299, period: "month", days: 30, features: ["Everything in Spark", "Unlimited class bookings", "Personalised workout & diet plan", "Full on-demand library", "Priority coach Q&A"], highlight: true, sort: 2 },
  { id: "elite", name: "Elite", tagline: "Commit to the whole year", price: 1999, period: "year", days: 365, features: ["Everything in Burn", "Save 44% vs monthly", "Monthly 1:1 coach check-in", "Early access to new programs", "Family add-on pricing"], highlight: false, sort: 3 },
];

export const GOALS = [
  { id: "weight-loss", label: "Lose weight", emoji: "🔥", style: "Zumba" },
  { id: "belly-fat", label: "Cut belly fat", emoji: "⚡", style: "HIIT" },
  { id: "flexibility", label: "Flexibility & PCOS", emoji: "🧘", style: "Yoga" },
  { id: "cardio", label: "Fun cardio", emoji: "💃", style: "Dance" },
  { id: "strength", label: "Build strength", emoji: "💪", style: "Strength" },
  { id: "calm", label: "Calm & sleep", emoji: "🌙", style: "Mindful" },
];
