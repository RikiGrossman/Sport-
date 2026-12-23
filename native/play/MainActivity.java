package com.baktana.shortworkout.play;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

/** גרסת גוגל פליי: בלי התוסף ApkInstaller (Play מתקינה את העדכונים). */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GoogleSignInPlugin.class);
        registerPlugin(WorkoutTimerPlugin.class);
        registerPlugin(PlayUpdatePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
