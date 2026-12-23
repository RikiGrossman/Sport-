package com.baktana.shortworkout;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

/** Foreground service that plays the workout cues while a workout is running. Stops by itself after the last cue. */
public class WorkoutTimerService extends Service {
    private static final String CHANNEL = "workout_timer";
    private static final int NOTIFICATION_ID = 42;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private PowerManager.WakeLock wakeLock;

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        handler.removeCallbacksAndMessages(null);
        long[] at = intent == null ? null : intent.getLongArrayExtra("at");
        String[] type = intent == null ? null : intent.getStringArrayExtra("type");
        if (at == null || type == null || at.length == 0) { stopSelf(); return START_NOT_STICKY; }
        long total = at[at.length - 1];
        ServiceCompat.startForeground(this, NOTIFICATION_ID, notification(total),
                Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK : 0);

        // Keeps the CPU awake with the screen off, so the handler fires on time
        if (wakeLock == null) {
            wakeLock = ((PowerManager) getSystemService(POWER_SERVICE))
                    .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "shortworkout:timer");
            wakeLock.setReferenceCounted(false);
        }
        wakeLock.acquire(total + 10000);

        long now = SystemClock.uptimeMillis();
        for (int i = 0; i < at.length; i++) {
            final String t = type[i];
            handler.postAtTime(() -> cue(t), now + at[i]);
        }
        handler.postAtTime(this::stopSelf, now + total + 1500);
        return START_NOT_STICKY;
    }

    private Notification notification(long msLeft) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CHANNEL, "טיימר אימון", NotificationManager.IMPORTANCE_LOW);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
        }
        PendingIntent open = PendingIntent.getActivity(this, 0,
                getPackageManager().getLaunchIntentForPackage(getPackageName()), PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_workout)
                .setContentTitle("אימון בעיצומו")
                .setContentText("הזמן שנשאר לאימון")
                .setWhen(System.currentTimeMillis() + msLeft)
                .setUsesChronometer(true)
                .setChronometerCountDown(true)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
                .setContentIntent(open)
                .build();
    }

    // Same tones and vibration patterns as the web page
    private void cue(String type) {
        switch (type) {
            case "tick": beep(660, 80); break;
            case "work": beep(880, 250); buzz(new long[]{0, 120, 60, 120}); break;
            case "rest": beep(520, 250); buzz(new long[]{0, 80}); break;
            case "done":
                beep(660, 120);
                handler.postDelayed(() -> beep(880, 120), 130);
                handler.postDelayed(() -> beep(1175, 250), 260);
                buzz(new long[]{0, 200, 100, 200});
                break;
            default: break;
        }
    }

    private void beep(int freq, int ms) {
        try {
            int rate = 44100, n = rate * ms / 1000, fade = rate / 200;
            short[] pcm = new short[n];
            for (int i = 0; i < n; i++) {
                double env = Math.min(1.0, Math.min(i, n - i) / (double) fade);
                pcm[i] = (short) (Math.sin(2 * Math.PI * freq * i / rate) * env * 0.4 * Short.MAX_VALUE);
            }
            AudioTrack track = new AudioTrack(
                    new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build(),
                    new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(rate).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build(),
                    n * 2, AudioTrack.MODE_STATIC, android.media.AudioManager.AUDIO_SESSION_ID_GENERATE);
            track.write(pcm, 0, n);
            track.play();
            // not on the service's handler: a new schedule clears it, and the track must still be released
            new Handler(Looper.getMainLooper()).postDelayed(track::release, ms + 400);
        } catch (Exception ignored) { }
    }

    @SuppressWarnings("deprecation")
    private void buzz(long[] pattern) {
        try {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            // USAGE_ALARM: Android ignores ordinary vibrations from the background
            AudioAttributes alarm = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build();
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(pattern, -1), alarm);
            else v.vibrate(pattern, -1, alarm);
        } catch (Exception ignored) { }
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) { stopSelf(); }

    @Override
    public void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        super.onDestroy();
    }
}
