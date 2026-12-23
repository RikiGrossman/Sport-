package com.baktana.shortworkout;

import android.content.Intent;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

/**
 * Sound and vibration of the workout timer, also with the screen off.
 * The page sends the whole cue schedule: start({ cues: [{ at: ms from now, type: 'tick'|'work'|'rest'|'done' }] }).
 * Every start() replaces the previous schedule; stop() cancels it (pause, stop).
 */
@CapacitorPlugin(name = "WorkoutTimer")
public class WorkoutTimerPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        try {
            JSArray cues = call.getArray("cues");
            if (cues == null || cues.length() == 0) { call.reject("no cues"); return; }
            long[] at = new long[cues.length()];
            String[] type = new String[cues.length()];
            for (int i = 0; i < at.length; i++) {
                JSONObject c = cues.getJSONObject(i);
                at[i] = c.getLong("at");
                type[i] = c.getString("type");
            }
            Intent intent = new Intent(getContext(), WorkoutTimerService.class)
                    .putExtra("at", at).putExtra("type", type);
            ContextCompat.startForegroundService(getContext(), intent);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), WorkoutTimerService.class));
        call.resolve();
    }
}
