package studio.dania.perico;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Process;

/** Cierra el juego y lo vuelve a abrir. Va en un proceso aparte para poder cerrar del todo el suyo. */
public class Reabre extends Activity {
    static final String PROCESO = "proceso";

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        int juego = getIntent().getIntExtra(PROCESO, -1);
        if (juego > 0) Process.killProcess(juego);
        startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
        finish();
        Runtime.getRuntime().exit(0);
    }
}
