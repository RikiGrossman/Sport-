# Play Console ← App content ← Data safety

## שאלות כלליות
| שאלה | תשובה |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** (רק כשנוצר חשבון) |
| Is all of the user data encrypted in transit? | **Yes** |
| Account creation methods | Username and password; OAuth (Google) |
| Delete account URL | https://rikigrossman.github.io/Sport-/delete-account.html |
| Do you provide a way to request that some data is deleted, without deleting the account? | **Yes** (אותו קישור. "למחוק רק את נתוני האימונים" מוצע כשיש בחשבון גם נתוני "היום שלי") |

## סוגי נתונים
לכולם: **Collected: Yes · Shared: No · Processed ephemerally: No · Optional** (המשתמש/ת בוחר/ת אם ליצור חשבון).

| קטגוריה ← סוג | מה זה | מטרות |
|---|---|---|
| Personal info ← Email address | כתובת החשבון | App functionality, Account management |
| Personal info ← Name | רק בכניסה עם Google | App functionality, Account management |
| Personal info ← User IDs | מזהה Firebase | App functionality, Account management |
| Health and fitness ← Fitness info | היסטוריית אימונים, רמה, ציוד | App functionality |
| App activity ← Other user-generated content | העדפות אוכל, רשימת הכנה, הגדרות | App functionality |

לא נאספים: מיקום, אנשי קשר, תמונות, קבצים, מיקרופון, מזהה מכשיר לפרסום, מידע פיננסי, נתוני קריסה או אנליטיקה.
"מה אכלתי" נשמר במכשיר בלבד ולא נשלח, ולכן לא נספר. אם יחובר בעתיד שרת, צריך לעדכן.

**Shared = No:** Google (Firebase) היא ספקית שירות. השליחה ל"היום שלי" נעשית לחשבון של המשתמש/ת, לפי בחירה.

לפני ההגשה כדאי להשוות לעמוד של Google על Data safety ב-Firebase Authentication, כי Google עשויה לדרוש להצהיר גם על נתונים טכניים של ה-SDK.

## שאר App content
| סעיף | תשובה |
|---|---|
| Ads | No |
| App access | All functionality is available without special access (אפשר להוסיף חשבון בדיקה לבודקים) |
| Target audience | 18+ (הכי פשוט. המדיניות אוסרת מתחת לגיל 13) |
| Content rating | ממלאים את השאלון: אפליקציית כושר, בלי אלימות, מין, הימורים או תוכן משתמשים |
| Health apps | Activity and fitness; Nutrition and weight management |
| Government / Financial / News | No |

## Foreground service (`FOREGROUND_SERVICE_MEDIA_PLAYBACK`)
Play Console תבקש הסבר וסרטון קצר. טקסט מוצע:

> Interval workout timer. When the user starts a workout, a foreground service plays the audio cues (countdown beeps and exercise/rest signals) and vibrates at each interval, including while the screen is off. It shows an ongoing notification with the remaining time, and stops when the workout ends, is paused or is stopped.

בסרטון: מתחילים אימון ← מכבים את המסך ← שומעים את הצפצופים ← מדליקים ורואים את ההתראה ← לוחצים "הפסקה" וההתראה נעלמת.

אם Google לא תאשר את הסוג `mediaPlayback` לטיימר, החלופה היא `specialUse` עם אותו הסבר (שינוי קטן ב-`native/setup-common.sh` וב-`WorkoutTimerService.java`).
