import { localized } from './locale.js'

const charactersAr = {
  salma: { name: 'سلمى', role: 'قائدة الفريق', avatar: '☕' },
  yassine: { name: 'ياسين', role: 'دعم العملاء', avatar: '🎧' },
}

// `base` is the normal pool. `afterExplosion` replaces it once something blew up
// today; `afterUnfinished` wins over both when the day ended with work left.
const linesAr = {
  salma: {
    greet: {
      base: [
        'أهلًا بك في كنغر إكسبرس. نوصّل كل شيء، وأحيانًا في اليوم نفسه. مكتبك جاهز والقهوة ليست كذلك.',
        'صباح الخير. يومك الأول؟ ممتاز. القاعدة الوحيدة هنا: لا نعمل deploy يوم الجمعة. اليوم ليس الجمعة، للأسف.',
        'أهلًا. الكود الذي ستراه كتبه أشخاص أذكياء ومتعبون. عامله بلطف.',
      ],
      laterDay: [
        'صباح الخير. القهوة جاهزة هذه المرة، والـ tickets أيضًا.',
        'يوم جديد. ياسين وصل قبلي، وهذه علامة سيئة.',
        'أهلًا من جديد. أمس صار أمس، واليوم عندنا ما يكفي.',
      ],
      friday: [
        'الجمعة. تنبيه ودّي: لا نعمل deploy يوم الجمعة. تنبيه أقل ودًّا: الزبائن لا يعرفون هذه القاعدة.',
        'آخر يوم في الأسبوع. لنجعله مملًّا، بأجمل معنى للكلمة.',
        'الجمعة! ما ينكسر اليوم يبقى مكسورًا حتى الإثنين. لا ضغط.',
      ],
    },
    'new-ticket': {
      base: [
        'هذه لك. خذ وقتك، لكن ليس كله.',
        'عندي شيء صغير. «صغير» كلمة نسبية طبعًا.',
        'هل لديك دقيقة؟ السؤال شكلي.',
      ],
      afterExplosion: [
        'هذه لك. وهذه المرة لنجرّب قبل الـ deploy، ما رأيك؟',
        'مهمة جديدة. لا أحد غاضب مما حدث، لكن ياسين يتنفس بصوت عالٍ.',
        'خذ هذه. أثق بك، وأثق بالـ tests أيضًا. ربما أكثر قليلًا.',
      ],
    },
    explain: {
      base: ['هذه أعرفها جيدًا:', 'كتبتها قبل سنتين، ولم أنسَها بعد:', 'باختصار، ودون أن أحل عنك:'],
    },
    hint: {
      base: ['سؤال جيد. دعني أجيب بسؤال أجود:', 'لن أعطيك الحل، لكن سأعطيك العدسة:', 'كنت أنتظر أن تسأل. فكّر في هذا:'],
    },
    'good-outcome': {
      base: [
        'مراجعة في مكانها. أنقذت المتدرب من ليلة طويلة.',
        'لمحت ما لم تلمحه الـ tests. هذا هو العمل.',
        'عين ممتازة. سأدّعي أنني كنت سألاحظها أيضًا.',
      ],
    },
    bounced: {
      base: [
        'المتدرب يسأل: «أين المشكلة بالضبط؟» وأنا أسأل معه. راجعه مرة أخرى.',
        'رفضت الـ PR، لكن السطور التي علّمتها سليمة. المشكلة في مكان آخر.',
        'قلبك يقول إن هناك خطأ، وقلبك على حق. لكن أشِر إلى السطر الصحيح.',
      ],
    },
    'bounced-noisy': {
      base: [
        'المشكلة بين السطور التي علّمتها فعلًا، لكن المتدرب تاه وسط العلامات الأخرى. أشِر إليها وحدها.',
        'أصبت، ثم أكثرت. أبقِ العلامة المهمة وأزل الباقي.',
        'رأيت الخطأ، وأنا أراه معك. لكن المراجعة المزدحمة لا يقرؤها أحد. اختصر.',
      ],
    },
    rollback: {
      base: [
        'Rollback نظيف. خسرنا ميزة الصباح وربحنا الظهيرة.',
        'قرار هادئ وسط الحريق. أحيانًا أفضل كود هو كود الأمس.',
        'رجعنا نسخة إلى الوراء. لا بطولة، ولا كوارث. أحب هذا.',
      ],
    },
    'review-false-marks': {
      base: [
        'علّمت سطرًا سليمًا أيضًا. المتدرب قضى ربع ساعة يحدّق فيه.',
        'ملاحظة صغيرة: ليس كل سطر غريب سطرًا خاطئًا.',
        'تعليق زائد في المراجعة. لا بأس، لكن الدقة توفر وقت الجميع.',
      ],
    },
    'day-end': {
      base: [
        'انتهى اليوم ولم يحترق شيء. هذا أعلى تقييم أعطيه.',
        'يوم أول جيد. غدًا سنعطيك كرسيًا حقيقيًا.',
        'شكرًا على اليوم. اذهب قبل أن يجد ياسين ticket جديدًا.',
      ],
      afterExplosion: [
        'انفجر شيء اليوم، وأصلحت ما استطعت. أهلًا بك في المهنة.',
        'كل من في هذه الغرفة كسر production مرة. أنت فعلتها باكرًا، هذا كل ما في الأمر.',
        'يوم صعب. اكتب ما تعلمته الآن قبل أن تنساه، ثم اذهب ونم.',
      ],
      afterUnfinished: [
        'غادرنا وعلى المكتب عمل لم يكتمل. لا بأس مرة، لكن المشاكل لا تنام معنا.',
        'بقيت أشياء معلّقة اليوم. سأكمل ما أستطيع الليلة، ونتكلم غدًا.',
        'اليوم انتهى قبل أن ننتهي نحن. في المرة القادمة اطلب المساعدة أبكر.',
      ],
      friday: [
        'انتهى أسبوعك الأول. لم تهرب، وهذا وحده إنجاز.',
        'أسبوع كامل! أطفئ الحاسوب، ولا تفتح الـ log في عطلتك.',
        'أحسنت. الإثنين القادم ستكون أنت من يشرح للمتدرب الجديد.',
      ],
    },
  },
  yassine: {
    'new-ticket': {
      base: [
        'أنقذني! الهاتف لا يتوقف.',
        'عندي زبون على الخط، وعندي صداع، وأظنهما مرتبطين.',
        'مصيبة! حسنًا، نصف مصيبة. لكن بصوت عالٍ.',
      ],
      afterExplosion: [
        'Ticket جديد. أنا هادئ. أنا هادئ جدًا. هل يبدو أنني هادئ؟',
        'الهاتف مرة أخرى! بعد ما حدث اليوم صرت أخاف من رنّته.',
        'آسف، واحدة أخرى. الزبائن ما زالوا يتكلمون عن السابقة.',
      ],
    },
    'good-outcome': {
      base: [
        'الزبون شكرنا! احتفظت بالتسجيل وسأسمعه قبل النوم.',
        'سكت الهاتف! لم أعرف أن المكتب فيه صوت مكيّف.',
        'اختفت الشكاوى! سأبكي، لكن بكاءً مهنيًا.',
      ],
    },
    explosion: {
      base: [
        'الـ deploy انفجر! عندي سبعة اتصالات وثلاثة منها من أمي، هي زبونة أيضًا.',
        'المشكلة ما زالت هنا، وأحضرت معها أصدقاءها!',
        'تذكر الـ deploy الأخير؟ الزبائن يتذكرونه جيدًا. ليس بخير.',
      ],
    },
    regression: {
      base: [
        'الشكوى الأولى اختفت، لكن ظهرت واحدة لم نرها من قبل!',
        'أصلحنا نافذة وانكسر باب. زبائن آخرون على الخط الآن.',
        'عندي شكوى جديدة تمامًا، وبدأت بعد تحديثك مباشرة.',
      ],
    },
    'pr-explosion': {
      base: [
        'الـ PR الذي اعتمدناه وصل إلى الزبائن. الزبائن لم يعتمدوه.',
        'تحديث المتدرب صار على كل الهواتف، والشكاوى معه!',
        'من وافق على تحديث المتدرب؟ أسأل لأن سبعة زبائن يسألون.',
      ],
    },
    'day-end': {
      base: [
        'سأغادر في الوقت المحدد! أول مرة منذ رمضان الماضي.',
        'يوم هادئ. مريب، لكن هادئ.',
        'كتبتُ اسمك على كوب. هذا أرفع وسام هنا.',
      ],
      afterExplosion: [
        'نجونا. أمي تقول إنها سامحتك.',
        'سأحلم بالهاتف الليلة، لكن شكرًا لأنك بقيت حتى النهاية.',
        'يوم طويل. غدًا أحضر الكعك، وأنت أحضر الـ tests.',
      ],
      afterUnfinished: [
        'الهاتف ما زال يرن وأنتم تطفئون الأضواء؟ حسنًا. سأرد بالشمعة.',
        'سأخبر الزبائن أننا «نعمل على الأمر». للمرة العاشرة اليوم.',
        'بقيت tickets مفتوحة. سأنام وسماعة الأذن في أذني.',
      ],
      friday: [
        'الهاتف صامت أخيرًا. سأذهب إلى البحر وأنسى كلمة «طلب».',
        'عطلة سعيدة! إن رنّ الهاتف فأنا في بلد آخر.',
        'أسبوع طويل. شكرًا لأنك بقيت، حتى حين انفجر كل شيء.',
      ],
    },
  },
}

const charactersEn = {
  salma: { name: 'Salma', role: 'Team lead', avatar: '☕' },
  yassine: { name: 'Yassine', role: 'Customer support', avatar: '🎧' },
}

const linesEn = {
  salma: {
    greet: {
      base: [
        "Welcome to Kangaroo Express. We deliver everything, sometimes even the same day. Your desk is ready; the coffee isn't.",
        "Good morning. First day? Great. Only one rule here: we don't deploy on Fridays. Today isn't Friday, sadly.",
        'Hi. The code you are about to see was written by smart, tired people. Be kind to it.',
      ],
      laterDay: [
        'Good morning. The coffee is ready this time, and so are the tickets.',
        'New day. Yassine got here before me, which is a bad sign.',
        "Welcome back. Yesterday is yesterday; today has enough on its own.",
      ],
      friday: [
        "Friday. Friendly reminder: we don't deploy on Fridays. Less friendly reminder: customers don't know that rule.",
        "Last day of the week. Let's keep it boring, in the best sense of the word.",
        'Friday! Whatever breaks today stays broken until Monday. No pressure.',
      ],
    },
    'new-ticket': {
      base: [
        'This one is yours. Take your time, but not all of it.',
        'I have a small thing. "Small" is relative, of course.',
        'Got a minute? The question is a formality.',
      ],
      afterExplosion: [
        "This one is yours. And this time, let's try it before the deploy, shall we?",
        "New task. Nobody is angry about what happened, but Yassine is breathing loudly.",
        'Take this one. I trust you, and I trust the tests too. Maybe slightly more.',
      ],
    },
    explain: {
      base: ['I know this one well:', "I wrote it two years ago and haven't forgotten yet:", 'In short, without solving it for you:'],
    },
    hint: {
      base: ['Good question. Let me answer with a better one:', "I won't give you the fix, but I'll give you the lens:", 'I was waiting for you to ask. Think about this:'],
    },
    'good-outcome': {
      base: [
        'A review right on target. You saved the intern a long night.',
        "You spotted what the tests didn't. That's the job.",
        "Excellent eye. I'll pretend I would have noticed it too.",
      ],
    },
    bounced: {
      base: [
        'The intern asks: "Where exactly is the problem?" So do I. Review it again.',
        'You rejected the PR, but the lines you marked are fine. The problem is elsewhere.',
        'Your gut says something is wrong, and your gut is right. But point at the right line.',
      ],
    },
    'bounced-noisy': {
      base: [
        'The problem is among the lines you marked, but the intern got lost in the other marks. Point at it alone.',
        'You found it, then kept going. Keep the mark that matters and drop the rest.',
        "You saw the bug, and I see it with you. But nobody reads a crowded review. Trim it.",
      ],
    },
    rollback: {
      base: [
        'Clean rollback. We lost the morning feature and won the afternoon.',
        "A calm call in the middle of a fire. Sometimes the best code is yesterday's.",
        'One version back. No heroics, no disasters. I like that.',
      ],
    },
    'review-false-marks': {
      base: [
        'You also marked a line that was fine. The intern stared at it for fifteen minutes.',
        'Small note: not every strange line is a wrong line.',
        'One comment too many in the review. Fine, but precision saves everyone time.',
      ],
    },
    'day-end': {
      base: [
        "The day is over and nothing caught fire. That's the highest rating I give.",
        "Good first day. Tomorrow we'll get you a real chair.",
        'Thanks for today. Go before Yassine finds a new ticket.',
      ],
      afterExplosion: [
        'Something blew up today, and you fixed what you could. Welcome to the profession.',
        "Everyone in this room has broken production once. You just did it early, that's all.",
        'Tough day. Write down what you learned now before you forget, then go sleep.',
      ],
      afterUnfinished: [
        "We're leaving with unfinished work on the desk. Fine once, but problems don't sleep when we do.",
        "Things were left hanging today. I'll finish what I can tonight, and we'll talk tomorrow.",
        'The day ended before we did. Next time, ask for help sooner.',
      ],
      friday: [
        "Your first week is over. You didn't run away, and that alone is an achievement.",
        "A whole week! Shut down the laptop, and don't open the logs on your weekend.",
        "Well done. Next Monday you'll be the one explaining things to the new intern.",
      ],
    },
  },
  yassine: {
    'new-ticket': {
      base: [
        "Help! The phone won't stop.",
        "I have a customer on the line and a headache, and I think they're related.",
        'Disaster! Okay, half a disaster. But a loud one.',
      ],
      afterExplosion: [
        "New ticket. I'm calm. I'm very calm. Do I look calm?",
        "The phone again! After today I'm scared of its ring.",
        'Sorry, one more. Customers are still talking about the last one.',
      ],
    },
    'good-outcome': {
      base: [
        "The customer thanked us! I kept the recording and I'll listen to it before bed.",
        "The phone went quiet! I didn't know the office had an air-conditioner sound.",
        "The complaints are gone! I'll cry, but professionally.",
      ],
    },
    explosion: {
      base: [
        "The deploy blew up! I have seven calls and three are from my mum. She's a customer too.",
        'The problem is still here, and it brought friends!',
        "Remember the last deploy? Customers remember it well. Not fondly.",
      ],
    },
    regression: {
      base: [
        "The first complaint is gone, but one we've never seen showed up!",
        'We fixed a window and broke a door. Other customers are on the line now.',
        'I have a brand-new complaint, and it started right after your update.',
      ],
    },
    'pr-explosion': {
      base: [
        "The PR we approved reached customers. Customers didn't approve it.",
        "The intern's update is on every phone now, and so are the complaints!",
        "Who approved the intern's update? Asking because seven customers are asking.",
      ],
    },
    'day-end': {
      base: [
        "I'm leaving on time! First time since last Ramadan.",
        'A quiet day. Suspicious, but quiet.',
        "I wrote your name on a mug. That's the highest honour here.",
      ],
      afterExplosion: [
        'We survived. My mum says she forgives you.',
        "I'll dream about the phone tonight, but thanks for staying till the end.",
        'Long day. Tomorrow I bring the cake, you bring the tests.',
      ],
      afterUnfinished: [
        "The phone is still ringing and you're turning off the lights? Fine. I'll answer by candlelight.",
        "I'll tell customers we're \"working on it\". For the tenth time today.",
        "Tickets are still open. I'll sleep with my headset on.",
      ],
      friday: [
        'The phone is finally silent. I\'m going to the beach to forget the word "order".',
        "Happy weekend! If the phone rings, I'm in another country.",
        'Long week. Thanks for staying, even when everything blew up.',
      ],
    },
  },
}

export const characters = localized({ ar: charactersAr, en: charactersEn })
export const lines = localized({ ar: linesAr, en: linesEn })

export function lineFor({ characterId, situation, world, rng }) {
  const pools = lines[characterId][situation]
  const day = world.week?.day ?? 1
  const unfinished = world.events.at(-1)?.unfinished > 0
  const exploded = world.events.some((event) => event.type === 'explosion')
  return rng.pick(
    (day === 5 && pools.friday) ||
      (unfinished && pools.afterUnfinished) ||
      (exploded && pools.afterExplosion) ||
      (day > 1 && pools.laterDay) ||
      pools.base,
  )
}
