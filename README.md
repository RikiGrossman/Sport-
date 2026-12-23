# אימון קצר

אפליקציית אנדרואיד (Capacitor) בעברית. עובדת בלי אינטרנט, הנתונים נשמרים במכשיר.

## התקנה על הטלפון
1. ב-GitHub: לשונית Releases ← הגרסה `latest` ← הורדת `short-workout.apk`.
2. פתחו את הקובץ בטלפון ואשרו "התקנה ממקורות לא ידועים".

ה-APK נבנה אוטומטית (Actions) בכל שינוי ב-`main`.

## הגדרות והתמקדות
לשונית "הגדרות": בוחרים התמקדות (בטן, רגליים, גוף עליון, קרדיו ועוד, אפשר כמה) וכל האימונים יהיו מהסוגים האלה. בלי סימון מוצגים כולם. במסך האימונים אפשר לסנן לפי סוג, ואפשר לבחור לשון פנייה (נקבה או זכר).

## סנכרון לענן (Firebase)
1. ב-console.firebase.google.com: Add project. אחר כך Build ← Authentication ← Get started ← Email/Password ← Enable.
2. Build ← Firestore Database ← Create database (production mode). בלשונית Rules מדביקים:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
  }
}
```
3. Project settings ← Your apps ← Web (`</>`) ← רושמים אפליקציה ומעתיקים את `firebaseConfig`.
4. מדביקים אותו ב-`firebase-config.js` במקום `null`.

## כניסה עם Google
בנוסף למייל וסיסמה יש כפתור "המשך עם Google" (לשונית תכניות ← חשבון וגיבוי). באפליקציה זה עובד דרך בורר החשבונות של אנדרואיד (`native/GoogleSignInPlugin.java`, Credential Manager), כי Google לא מאפשרת כניסה בתוך ה-WebView. באתר נפתח חלון של Google.

הגדרות חד-פעמיות ב-Firebase (לא בקוד):
1. Build ← Authentication ← Sign-in method ← Add new provider ← **Google** ← Enable, בוחרים מייל תמיכה ← Save.
2. באותו מסך של Google, תחת **Web SDK configuration**, מעתיקים את **Web client ID** ומדביקים אותו ב-`firebase-config.js` בשורה `window.GOOGLE_WEB_CLIENT_ID`. (בלי זה הכפתור מוסתר באפליקציה.)
3. Project settings ← Your apps ← **Add app** ← Android: Package name `com.baktana.shortworkout`, ו-**SHA-1** `E6:33:23:29:16:8B:92:42:72:FE:F5:3D:A1:9E:F9:D4:5B:92:17:FC` (המפתח הקבוע שנמצא ב-`debug.keystore`). אפשר לדלג על הורדת `google-services.json`. השלב הזה יוצר ב-Google Cloud את לקוח ה-OAuth של אנדרואיד, שבלעדיו הבורר מחזיר שגיאה.
4. אם משתמשים בגרסת האתר: Authentication ← Settings ← **Authorized domains** ← מוסיפים את הדומיין של האתר (למשל `rikigrossman.github.io`).

מי שכבר נרשם עם מייל וסיסמה וייכנס עם Google באותו מייל יקבל את אותו חשבון (Firebase מחבר ביניהם).

## רישום אימון באפליקציית היעדים ("היום שלי")
בסוף כל אימון נשלחת משימה ל"תיבת דואר ל־Claude" של אפליקציית היעדים (אותו פרויקט Firebase): "עשיתי אימון ... · X דקות ✓".
1. באפליקציית היעדים, לשונית יעדים: הפעלת תיבת דואר, הדבקת החוקים ב־Firestore ← Publish, והעתקת הקוד.
2. כאן, בלשונית תכניות ← "חיבור לאפליקציית היעדים": מדביקים את הקוד ושומרים.
בלי אינטרנט האימון נשמר בתור ונשלח כשיש חיבור.

## מבנה הקוד
אין כלי בנייה: `index.html` טוען קבצים רגילים, והסדר בין תגי ה-`script` חשוב (כולם חולקים את אותו מרחב שמות).

| קובץ | תוכן |
|---|---|
| `index.html` | המסכים (HTML) |
| `css/app.css` | העיצוב |
| `js/data-exercises.js`, `js/figures.js`, `js/levels.js`, `js/data-food.js` | תרגילים, איורים, רמות ומתכונים |
| `js/state.js`, `js/choices.js` | הנתונים השמורים והבחירות של המשתמש/ת |
| `js/home.js`, `js/food.js`, `js/settings.js` | המסכים |
| `js/run.js` | מסך האימון והטיימר |
| `js/cloud.js`, `js/goals-inbox.js` | חשבון, סנכרון וחיבור ל"היום שלי" |
| `js/native-timer.js`, `native/WorkoutTimer*.java` | צליל ורטט כשהמסך כבוי (באפליקציה) |
| `js/reminder.js` | תזכורת אימון (באפליקציה בלבד) |
| `js/account-delete.js`, `js/delete-page.js` | מחיקת חשבון (באפליקציה ובדף `delete-account.html`) |
| `js/play-update.js` | עדכון דרך Google Play |
| `js/main.js` | ההפעלה (אחרון) |
| `js/update-check.js` | בדיקת עדכון ב-APK (לא נכנס לגרסת גוגל פליי) |

קובץ חדש: מוסיפים אותו ל-`index.html` ולרשימה ב-`sw.js`.
