/* נתונים לעדכון קל: מה בשבוע הזה, המקצועות והקישורים.
   לא לשנות כאן מפתחות שמירה של אפליקציות התרגול. */
window.LIMUDIM = {
  title: "הלימודים של אמיליה",
  subtitle: "כיתה ה1 · מגד",
  weekLabel: "29.11–4.12.2026",
  weekNote: "לפי התוכנית השבועית שאורלי שלחה",

  thisWeek: [
    {
      date: "2026-11-29",
      dateLabel: "29.11",
      weekday: "יום ראשון",
      title: "להביא ספר קריאה",
      detail: "חובה · וגם נעלי ספורט",
      subject: "other",
      highlight: false
    },
    {
      date: "2026-11-30",
      dateLabel: "30.11",
      weekday: "יום שני",
      title: "טקס כ״ט בנובמבר · חולצה לבנה",
      detail: "בשיעור הראשון · אחר כך תרגול גיאומטריה לקראת המבדק, והמשך השוואת שברים",
      subject: "other",
      highlight: true
    },
    {
      date: "2026-12-02",
      dateLabel: "2.12",
      weekday: "יום רביעי",
      title: "מבחן באנגלית",
      detail: "Unit 1 Hey! Friends · שיעורים 5–6 · יש תרגול באפליקציה",
      subject: "english",
      highlight: true,
      countdown: true
    },
    {
      date: "2026-12-04",
      dateLabel: "4.12",
      weekday: "יום שישי",
      title: "מבדק בגיאומטריה",
      detail: "צלעות וזוויות במרובעים, מקבילית, מלבן, מעוין וריבוע · יש תרגול באפליקציה",
      subject: "geometry",
      highlight: true,
      countdown: true
    },
    {
      date: "2026-12-04",
      dateLabel: "4.12",
      weekday: "יום שישי",
      title: "חלוקת סופגניות ותערוכה",
      detail: "סופגניות ב־10:00 במגרש · תערוכה ב־11:45",
      subject: "other",
      highlight: false
    },
    {
      date: "2026-12-23",
      dateLabel: "23.12",
      weekday: "יום רביעי",
      title: "מבחן מחצית במתמטיקה",
      detail: "אורלי תשלח פירוט נושאים ותרגילים לדוגמה",
      subject: "math",
      highlight: true,
      countdown: true
    }
  ],

  standing: [
    {
      when: "כל יום שישי",
      title: "להביא מד זווית",
      detail: "חובה לשיעור גיאומטריה"
    }
  ],

  groups: [
    {
      id: "math",
      title: "מתמטיקה",
      emoji: "🔢",
      items: [
        {
          id: "midrev",
          title: "⭐ חזרה לקראת המחצית",
          subtitle: "מדפי החזרה מ־3.12: חשבון במאונך, בעיות מילוליות ושברים",
          badge: "חשבון",
          url: "hisur/mivhan/?section=midrev",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "mixsub",
          title: "חיסור מספרים מעורבים",
          subtitle: "חדש מ־2.12 · חיסור שברים עם פריטה, התרגילים מהלוח של אורלי",
          badge: "חשבון",
          url: "hisur/mivhan/?section=mixsub",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "mivhan",
          title: "תרגול למבחן",
          subtitle: "שברים, ישר המספרים ועוד",
          badge: "חשבון",
          url: "hisur/mivhan/",
          status: "ready",
          teacher: "אורלי"
        },
        {
          id: "fcmp",
          title: "השוואת שברים",
          subtitle: "מכנה משותף, מונים זהים והשוואה לחצי · לומדים עכשיו בכיתה",
          badge: "חשבון",
          url: "hisur/mivhan/?section=fcmp",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "fracqty",
          title: "חלק מכמות",
          subtitle: "כמה זה רבע מ־36? · לומדים עכשיו בכיתה",
          badge: "חשבון",
          url: "hisur/mivhan/?section=fracqty",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "fracword",
          title: "שאלות סיפור עם שברים",
          subtitle: "שאלות מילוליות בשברים · לומדים עכשיו בכיתה",
          badge: "חשבון",
          url: "hisur/mivhan/?section=fracword",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "fdiv",
          title: "שבר כמנת חילוק",
          subtitle: "מחוברת החנוכה",
          badge: "חשבון",
          url: "hisur/mivhan/?section=fdiv",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "fracsub",
          title: "חיסור שברים",
          subtitle: "נושא חדש בכיתה · חיסור שברים",
          badge: "חשבון",
          url: "hisur/mivhan/?section=fracsub",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "mixf",
          title: "מספרים מעורבים",
          subtitle: "ממספר מעורב לשבר גדול מ־1, ולהפך",
          badge: "חשבון",
          url: "hisur/mivhan/?section=mixf",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "mixadd",
          title: "חיבור מספרים מעורבים",
          subtitle: "מחברים מספרים מעורבים",
          badge: "חשבון",
          url: "hisur/mivhan/?section=mixadd",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "kefel",
          title: "לוח הכפל",
          subtitle: "תרגול כפל",
          badge: "חשבון",
          url: "kefel/",
          status: "ready",
          teacher: "אורלי"
        },
        {
          id: "hiluk",
          title: "חילוק ארוך",
          subtitle: "תרגול חילוק עם שארית",
          badge: "חשבון",
          url: "hiluk/",
          status: "ready",
          teacher: "אורלי"
        },
        {
          id: "hisur",
          title: "חיסור במאונך",
          subtitle: "תרגול חיסור עם הלוואה",
          badge: "חשבון",
          url: "hisur/",
          status: "ready",
          teacher: "אורלי"
        },
        {
          id: "seder",
          title: "סדר פעולות",
          subtitle: "סוגריים, כפל וחילוק, חיבור וחיסור",
          badge: "חשבון",
          url: "hisur/seder/",
          status: "ready",
          teacher: "אורלי"
        }
      ]
    },
    {
      id: "geometry",
      title: "גיאומטריה",
      emoji: "🔷",
      items: [
        {
          id: "geo-exam",
          title: "תרגול למבדק בגיאומטריה",
          subtitle: "כל הנושאים למבדק ביום שישי 4.12",
          badge: "גיאומטריה",
          url: "geometry/?show=exam",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "geo-midyear",
          title: "⭐ חזרה לקראת המחצית: מרובעים",
          subtitle: "מדפי החזרה מ־3.12: סמוכות ונגדיות, אלכסונים, טרפז ומעוין, היקף על רשת",
          badge: "גיאומטריה",
          url: "geometry/?topic=midyear",
          status: "ready",
          teacher: "אורלי",
          new: true
        },
        {
          id: "geo-exam-full",
          title: "תרגול מלא למבדק",
          subtitle: "15 שאלות מכל הנושאים יחד",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-sheet",
          title: "📝 דף העבודה מ־1.12",
          subtitle: "התרגול שאורלי שלחה למבדק: צלעות וזוויות במרובעים",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-sheet",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-sides",
          title: "צלעות במרובעים",
          subtitle: "נגדיות, סמוכות, מקבילות ומאונכות",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-sides",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-angles",
          title: "זוויות",
          subtitle: "חדה, ישרה, קהה ושטוחה: שיום, זיהוי וסידור לפי גודל",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-angles",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-par",
          title: "מקבילית",
          subtitle: "זיהוי, השלמת נתונים וסרטוט",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-par",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-special",
          title: "מלבן, מעוין וריבוע",
          subtitle: "השלמת נתונים לפי התכונות",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-special",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-tri",
          title: "משולשים",
          subtitle: "שם המשולש לפי זוויות ולפי צלעות",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-tri",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "exam-family",
          title: "משפחת המרובעים",
          subtitle: "מי הוא גם מי: ריבוע, מלבן, מעוין, מקבילית",
          badge: "גיאומטריה",
          url: "geometry/?topic=exam-family",
          status: "ready",
          teacher: "אלכסנדרה",
          new: true
        },
        {
          id: "geometry",
          title: "משולשים ומרובעים",
          subtitle: "מיון משולשים ומרובעים, מקבילית",
          badge: "גיאומטריה",
          url: "geometry/",
          status: "ready",
          teacher: "אלכסנדרה"
        },
        {
          id: "mivhan-geo",
          title: "צלעות ומצולעים",
          subtitle: "צלעות מקבילות וסמוכות, מצולעים ואלכסונים",
          badge: "גיאומטריה",
          url: "hisur/mivhan/?section=geo",
          status: "ready",
          teacher: "אלכסנדרה"
        }
      ]
    },
    {
      id: "languages",
      title: "שפות",
      emoji: "💬",
      items: [
        {
          id: "arabic",
          title: "ערבית",
          subtitle: "אותיות, מילים, מספרים וצבעים",
          badge: "ערבית",
          url: "arabic/",
          status: "ready",
          teacher: "מאר"
        },
        {
          id: "english",
          title: "אנגלית",
          subtitle: "Unit 1 Hey! Friends · הכנה למבחן 2.12",
          badge: "אנגלית",
          url: "english/",
          status: "ready",
          teacher: "סנדי",
          new: true
        },
        {
          id: "hebrew",
          title: "שפה",
          subtitle: "עברית — קריאה וכתיבה",
          badge: "שפה",
          url: "",
          status: "soon",
          teacher: "ענת"
        }
      ]
    },
    {
      id: "other",
      title: "עוד מקצועות",
      emoji: "📚",
      items: [
        {
          id: "science",
          title: "מדעים",
          subtitle: "מתכות, תכונות ושימושים",
          badge: "מדעים",
          url: "",
          status: "soon",
          teacher: "מאר"
        },
        {
          id: "geography",
          title: "גיאוגרפיה",
          subtitle: "מגלי עולם והמפות בימינו",
          badge: "גיאוגרפיה",
          url: "",
          status: "soon",
          teacher: "דפנה"
        },
        {
          id: "bible",
          title: "תנ״ך",
          subtitle: "סיפורים מהתנ״ך",
          badge: "תנ״ך",
          url: "",
          status: "soon",
          teacher: "ענת"
        }
      ]
    }
  ]
};
