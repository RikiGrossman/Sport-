package com.baktana.shortworkout;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ApkInstallerPlugin.class);
        registerPlugin(GoogleSignInPlugin.class);
        registerPlugin(WorkoutTimerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
