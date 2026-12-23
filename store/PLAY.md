# העלאה ל-Google Play

חבילה: `com.baktana.shortworkout.play`. ה-APK ב-GitHub נשאר `com.baktana.shortworkout`, ושתי הגרסאות יכולות להיות מותקנות יחד (הנתונים לא עוברים ביניהן בלי חשבון).
לשינוי השם (אפשרי רק לפני ההעלאה הראשונה): `PLAY_APP_ID` ב-`.github/workflows/play-bundle.yml`, והשם בדף `privacy.html`.

## 1. מפתח העלאה (פעם אחת, במחשב שלך)
**לא** להשתמש ב-`debug.keystore`, כי הוא ציבורי.
```
keytool -genkeypair -v -keystore upload.keystore -alias upload -keyalg RSA -keysize 4096 -validity 10000
```
שומרים את הקובץ והסיסמאות במקום בטוח, מחוץ למאגר.

כדי ש-GitHub יחתום לבד: Settings ← Secrets and variables ← Actions, ארבעה secrets:
`PLAY_UPLOAD_KEYSTORE_BASE64` (הפלט של `base64 -w0 upload.keystore`), `PLAY_UPLOAD_STORE_PASSWORD`, `PLAY_UPLOAD_KEY_ALIAS` (‏`upload`), `PLAY_UPLOAD_KEY_PASSWORD`.
בלי secrets מתקבל AAB לא חתום, וחותמים עליו ידנית:
```
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore upload.keystore short-workout-play-unsigned.aab upload
```

## 2. הורדת ה-AAB
Actions ← Play bundle ← ההרצה האחרונה ← Artifacts ← `short-workout-play-aab`.

## 3. Play Console
1. Create app (עברית, App, Free).
2. Testing ← Internal testing ← מעלים את ה-AAB, ומאשרים Play App Signing.
3. Store listing לפי `listing.md`, ו-App content לפי `data-safety.md`.
4. חשבון מפתח **אישי** שנפתח אחרי נובמבר 2023: לפני פרסום ציבורי Google דורשת בדיקה סגורה עם 12 בודקים לפחות, 14 יום ברצף. אחר כך מבקשים Production access.

## 4. Firebase (אחרת "המשך עם Google" לא יעבוד)
1. Project settings ← Add app ← Android, חבילה `com.baktana.shortworkout.play`.
2. מוסיפים שם את ה-SHA-1 של **App signing key** (מ-Play Console ← Test and release ← App integrity) וגם של **Upload key**.
3. Authentication ← Settings ← Authorized domains: ‏`rikigrossman.github.io` (לכניסת Google בדף המחיקה).

## 5. דפים ציבוריים
`privacy.html` ו-`delete-account.html` עולים לאוויר ב-GitHub Pages רק אחרי מיזוג ל-`main`.

## 6. בדיקה על טלפון אמיתי לפני פרסום
- [ ] אימון עם מסך כבוי (5 דקות לפחות): צלילים ורטט בזמן, התראה עם ספירה לאחור
- [ ] הפסקה, המשך, דילוג, "סיימתי כאן"
- [ ] תזכורת לעוד כמה דקות, וגם אחרי הפעלה מחדש של הטלפון
- [ ] שורת המצב והניווט התחתון לא מסתירים תוכן (Android 15 ומעלה)
- [ ] כניסה עם מייל ועם Google
- [ ] מחיקת חשבון **בחשבון בדיקה**
