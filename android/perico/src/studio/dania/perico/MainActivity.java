package studio.dania.perico;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Process;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Display;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * El juego entero va dentro de la app (assets/juego.html) y se ve en un WebView a pantalla completa.
 * Sin lambdas: el APK se convierte con dx, que solo entiende Java 7.
 */
public class MainActivity extends Activity {
    private static final String JUEGO = "file:///android_asset/juego.html";
    private static final int SELVA = Color.rgb(13, 58, 43);

    private FrameLayout raiz;
    private WebView web;
    private SharedPreferences guardado;
    private int caidas;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        guardado = getSharedPreferences("perico", MODE_PRIVATE);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(SELVA);
        // En pantallas con muesca el juego se queda fuera de ella.
        raiz.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                if (Build.VERSION.SDK_INT < 28) return in;
                DisplayCutout m = in.getDisplayCutout();
                if (m == null) {
                    v.setPadding(0, 0, 0, 0);
                    return in;
                }
                v.setPadding(m.getSafeInsetLeft(), m.getSafeInsetTop(), m.getSafeInsetRight(), m.getSafeInsetBottom());
                return in.consumeDisplayCutout();
            }
        });
        setContentView(raiz);
        abreJuego();
    }

    private void abreJuego() {
        try {
            web = new WebView(this);
        } catch (Throwable t) {   // no hay WebView, o está a medio actualizar
            avisa("Actualiza «Android System WebView» y Chrome en Google Play y vuelve a abrir el juego.", true);
            return;
        }
        web.setBackgroundColor(SELVA);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);   // la partida guardada
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);   // los assets se siguen leyendo
        s.setUserAgentString(s.getUserAgentString() + " PericoApp/" + version());
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override
            public boolean onLongClick(View v) {
                return true;
            }
        });
        web.addJavascriptInterface(new Puente(), "PericoApp");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return !url.startsWith("file:///android_asset/");   // de la app no se sale
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // Falta de memoria o un cierre inesperado. Se abre otra vez: el juego ya sabe bajar los gráficos.
                boolean memoria = !d.didCrash();
                raiz.removeView(v);
                v.destroy();
                web = null;
                if (++caidas <= 2) abreJuego();
                else avisa(memoria ? "No queda memoria para el juego. Cierra las demás aplicaciones y vuelve a abrirlo."
                        : "El juego se ha cerrado solo varias veces. Apaga el aparato, enciéndelo y vuelve a abrirlo.", false);
                return true;
            }
        });
        raiz.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(JUEGO);
        web.requestFocus();
    }

    private String version() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    private void avisa(String texto, boolean conTienda) {
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setGravity(Gravity.CENTER);
        int m = Math.round(32 * getResources().getDisplayMetrics().density);
        c.setPadding(m, m, m, m);
        TextView t = new TextView(this);
        t.setText(texto);
        t.setTextColor(Color.WHITE);
        t.setTextSize(20);
        t.setGravity(Gravity.CENTER);
        c.addView(t);
        if (conTienda) {
            Button b = new Button(this);
            b.setText("Abrir Google Play");
            b.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    abreTienda();
                }
            });
            c.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        }
        raiz.removeAllViews();
        raiz.addView(c, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void abreTienda() {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.webview")));
        } catch (Exception sinTienda) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview")));
            } catch (Exception sinNavegador) {
                // no hay dónde abrirla
            }
        }
    }

    /** Modos de la pantalla con el tamaño que tiene ahora: solo cambian en cuántas veces se refresca por segundo. */
    @SuppressWarnings("deprecation")
    private List<Display.Mode> modos() {
        List<Display.Mode> l = new ArrayList<Display.Mode>();
        Display d = getWindowManager().getDefaultDisplay();
        Display.Mode ahora = d.getMode();
        for (Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() == ahora.getPhysicalWidth() && m.getPhysicalHeight() == ahora.getPhysicalHeight()) l.add(m);
        }
        return l;
    }

    /** Lo que el juego puede pedirle a la app (window.PericoApp). */
    public final class Puente {
        /** La pantalla no se apaga mientras se juega. */
        @JavascriptInterface
        public void despierta(final boolean si) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        /** Refrescos por segundo que admite la pantalla, por ejemplo "60,90". */
        @JavascriptInterface
        public String hercios() {
            StringBuilder s = new StringBuilder();
            for (Display.Mode m : modos()) {
                if (s.length() > 0) s.append(',');
                s.append(Math.round(m.getRefreshRate()));
            }
            return s.toString();
        }

        /**
         * Pide a la pantalla un refresco que el juego pueda llenar siempre. A 90 veces por segundo, un aparato que da 60 imágenes
         * enseña unas el doble de tiempo que otras y se ve a tirones; a 60 van todas iguales. Con 0 decide el sistema.
         */
        @JavascriptInterface
        public void pantalla(final int hercios) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int modo = 0;
                    for (Display.Mode m : modos()) {
                        if (Math.round(m.getRefreshRate()) == hercios) modo = m.getModeId();
                    }
                    WindowManager.LayoutParams p = getWindow().getAttributes();
                    if (p.preferredDisplayModeId == modo) return;
                    p.preferredDisplayModeId = modo;
                    getWindow().setAttributes(p);
                }
            });
        }

        @JavascriptInterface
        public void tienda() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    abreTienda();
                }
            });
        }

        /**
         * La partida y los ajustes. El WebView tarda en escribir los suyos en el disco y, si el sistema cierra la app
         * antes, se perderían; por eso los guarda también la app.
         */
        @JavascriptInterface
        public void guarda(String clave, String valor) {
            guardado.edit().putString(clave, valor).apply();
        }

        @JavascriptInterface
        public String lee(String clave) {
            return guardado.getString(clave, null);
        }

        /** Cierra la app del todo y la abre otra vez: es la forma más rápida de recuperar una gráfica bloqueada. */
        @JavascriptInterface
        public void reinicia() {
            guardado.edit().commit();   // espera a que lo pendiente llegue al disco
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    startActivity(new Intent(MainActivity.this, Reabre.class).putExtra(Reabre.PROCESO, Process.myPid()));
                }
            });
        }

        /** Guarda una foto del juego en la galería. Devuelve "si", "no" o "permiso". */
        @JavascriptInterface
        public String guardaFoto(String nombre, String datos) {
            try {
                byte[] d = Base64.decode(datos, Base64.DEFAULT);
                String n = nombre.replaceAll("[^a-z0-9.-]", "-");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Images.Media.DISPLAY_NAME, n);
                    v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Perico");
                    Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return "no";
                    OutputStream o = getContentResolver().openOutputStream(u);
                    try {
                        o.write(d);
                    } finally {
                        o.close();
                    }
                } else {
                    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                requestPermissions(new String[] {Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
                            }
                        });
                        return "permiso";
                    }
                    File c = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "Perico");
                    c.mkdirs();
                    File f = new File(c, n);
                    FileOutputStream o = new FileOutputStream(f);
                    try {
                        o.write(d);
                    } finally {
                        o.close();
                    }
                    MediaScannerConnection.scanFile(MainActivity.this, new String[] {f.getAbsolutePath()}, new String[] {"image/jpeg"}, null);
                }
                return "si";
            } catch (Exception e) {
                return "no";
            }
        }
    }

    /** El botón «atrás» cierra lo que esté abierto o pone pausa; si no queda nada, sale al escritorio. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("window.pericoAtras ? window.pericoAtras() : 'sal'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || !v.contains("sigue")) moveTaskToBack(true);
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void pantallaCompleta() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean conFoco) {
        super.onWindowFocusChanged(conFoco);
        if (conFoco) pantallaCompleta();
    }

    // En pantalla partida la actividad está en pausa pero se sigue viendo: el juego solo se detiene al dejar de verse.
    @Override
    protected void onStart() {
        super.onStart();
        if (web != null) web.onResume();
    }

    @Override
    protected void onResume() {
        super.onResume();
        pantallaCompleta();
    }

    @Override
    protected void onStop() {
        if (web != null) web.onPause();
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            raiz.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
