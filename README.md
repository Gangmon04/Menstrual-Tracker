# Menstrual Tracker (Expo)

React Native app built from the "Menstrual Tracker" design canvas.

## Run it

```bash
npm install
npx expo install --fix     # aligns package versions with your Expo SDK
npx expo start             # scan the QR code with Expo Go, or press i / a
```

## What's in it

- Next-period countdown with cycle-day strip, phase, ovulation, regularity
- Start/end date picker, Save, delete saved periods
- Month and year calendar, cycle-length chart
- Settings: reminder toggle, Auto/28/30 chips, manual cycle length (21-45)
- Data saved on-device (AsyncStorage). Starts empty: first save creates your history.
- One local notification, 9:00 two days before the predicted period; rescheduled whenever dates or settings change.

## Layout

- `src/dates.js`: all date maths and the prediction logic (`analyze`)
- `src/components/`: one file per card/screen
- `src/notifications.js`, `src/storage.js`

## Notes

- Predictions are estimates from your logged cycles, not medical advice or contraception guidance.
- Before publishing, set real `bundleIdentifier` / `package` in `app.json` and add an icon and splash.
